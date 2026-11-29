import fs from "fs";
import path from "path";
import { PDFDocument } from "pdf-lib";
import { PdfProcessor } from "../services/pdfProcessor.js";
import { JobsRepository } from "../database/repositories/jobsRepo.js";
import { WebSocketService } from "../services/websocket.js";
export const editorRoutes = async (app) => {
    // POST /api/editor/process - Slices PDF pages or crops/rotates images into print-ready PDF
    app.post("/api/editor/process", async (request, reply) => {
        try {
            const body = request.body;
            let { fileId, batchId, filename, pageRange, crop, rotate, paperSize = "A4" } = body;
            const db = (await import("../database/connection.js")).getDatabase();
            let jobFile = null;
            if (fileId) {
                jobFile = db.prepare("SELECT * FROM job_files WHERE id = ?").get(Number(fileId));
            }
            let inputPath = "";
            let sourceForSlice = "";
            let batchDir = "";
            let baseFilename = "";
            if (jobFile) {
                // ALWAYS slice from the original stored_path so successive slices don't get truncated!
                sourceForSlice = jobFile.stored_path;
                inputPath = jobFile.processed_path || jobFile.stored_path;
                batchDir = path.dirname(inputPath);
                baseFilename = path.basename(inputPath);
            }
            else if (batchId && filename) {
                batchDir = path.resolve(process.cwd(), "storage/jobs", path.basename(batchId));
                inputPath = path.join(batchDir, path.basename(filename));
                sourceForSlice = inputPath;
                baseFilename = path.basename(filename);
            }
            else {
                reply.status(400);
                return { success: false, error: "fileId or (batchId and filename) required" };
            }
            if (!fs.existsSync(inputPath)) {
                reply.status(404);
                return { success: false, error: "Source file not found" };
            }
            const ext = path.extname(baseFilename).toLowerCase();
            const outputFilename = `edited_${Date.now()}_${path.basename(baseFilename, ext)}${ext === ".pdf" ? ".pdf" : ".png"}`;
            const outputPath = path.join(batchDir, outputFilename);
            let resultingPages = 1;
            if (ext === ".pdf") {
                if (pageRange) {
                    if (pageRange.trim().toLowerCase() === "all" || pageRange.trim() === "*") {
                        // Restore original full file!
                        fs.copyFileSync(sourceForSlice, outputPath);
                        const inputBytes = fs.readFileSync(outputPath);
                        const pdfDoc = await PDFDocument.load(inputBytes, { ignoreEncryption: true });
                        resultingPages = pdfDoc.getPageCount();
                    }
                    else {
                        // Slice directly from original full document
                        resultingPages = await PdfProcessor.slicePdf(sourceForSlice, pageRange, outputPath);
                    }
                }
                else if (rotate) {
                    // Rotate PDF pages
                    const inputBytes = fs.readFileSync(inputPath);
                    const pdfDoc = await PDFDocument.load(inputBytes, { ignoreEncryption: true });
                    const pages = pdfDoc.getPages();
                    for (const page of pages) {
                        const currentRotation = page.getRotation().angle;
                        page.setRotation({ angle: (currentRotation + rotate) % 360 });
                    }
                    const pdfBytes = await pdfDoc.save();
                    fs.writeFileSync(outputPath, pdfBytes);
                    resultingPages = pages.length;
                }
                else {
                    fs.copyFileSync(inputPath, outputPath);
                }
            }
            else {
                // High quality image Crop / Rotate with Sharp
                let pipeline = (await import("sharp")).default(inputPath);
                if (rotate && rotate % 90 === 0) {
                    pipeline = pipeline.rotate(rotate);
                }
                if (crop && crop.width > 0 && crop.height > 0) {
                    pipeline = pipeline.extract({
                        left: Math.max(0, Math.round(crop.x)),
                        top: Math.max(0, Math.round(crop.y)),
                        width: Math.round(crop.width),
                        height: Math.round(crop.height),
                    });
                }
                await pipeline.toFile(outputPath);
                resultingPages = 1;
            }
            const stat = fs.statSync(outputPath);
            if (jobFile) {
                JobsRepository.updateJobFile(jobFile.id, {
                    processed_path: outputPath,
                    page_count: resultingPages,
                    file_size_bytes: stat.size,
                });
                // Recalculate job's total pages and total amount in print_jobs table
                const files = db.prepare("SELECT * FROM job_files WHERE job_id = ?").all(jobFile.job_id);
                const totalPages = files.reduce((acc, f) => acc + (f.page_count || 1), 0);
                // Fetch current job to determine its base per-page rate
                const existingJob = db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(jobFile.job_id);
                const settings = db.prepare("SELECT * FROM shop_settings LIMIT 1").get();
                // If job already had an effective rate, keep it (e.g. if color was selected)
                let ratePerPage = (existingJob && existingJob.total_pages > 0)
                    ? (existingJob.total_amount / existingJob.total_pages)
                    : (settings ? (settings.rate_a4_bw || 6) : 6);
                // Round rate cleanly (e.g. 5, 6, 7, 20)
                ratePerPage = Math.max(1, Math.round(ratePerPage * 100) / 100);
                const totalAmount = Math.round(totalPages * ratePerPage * 100) / 100;
                db.prepare(`
          UPDATE print_jobs
          SET total_pages = ?, total_amount = ?
          WHERE id = ?
        `).run(totalPages, totalAmount, jobFile.job_id);
                // Broadcast websocket event
                WebSocketService.broadcast("job:updated", {
                    jobId: jobFile.job_id,
                    totalPages,
                    totalAmount,
                });
            }
            return {
                success: true,
                fileId: jobFile ? jobFile.id : undefined,
                originalFilename: baseFilename,
                processedFilename: outputFilename,
                processedPath: outputPath,
                pageCount: resultingPages,
                fileSizeBytes: stat.size,
            };
        }
        catch (err) {
            reply.status(500);
            return { success: false, error: err.message };
        }
    });
    // GET /api/editor/file/by-id/:fileId - Serve file directly by job_file id
    app.get("/api/editor/file/by-id/:fileId", async (request, reply) => {
        const { fileId } = request.params;
        const db = (await import("../database/connection.js")).getDatabase();
        const jobFile = db.prepare("SELECT * FROM job_files WHERE id = ?").get(Number(fileId));
        if (!jobFile) {
            reply.status(404);
            return { success: false, error: "File record not found" };
        }
        const targetPath = jobFile.processed_path || jobFile.stored_path;
        if (!fs.existsSync(targetPath)) {
            reply.status(404);
            return { success: false, error: "File not found on disk" };
        }
        const ext = path.extname(targetPath).toLowerCase();
        const mimeMap = {
            ".pdf": "application/pdf",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".webp": "image/webp",
        };
        reply.type(mimeMap[ext] || "application/octet-stream");
        return fs.createReadStream(targetPath);
    });
    // GET /api/editor/file/:batchId/:filename - Preview image or PDF
    app.get("/api/editor/file/:batchId/:filename", async (request, reply) => {
        const { batchId, filename } = request.params;
        const batchDir = path.resolve(process.cwd(), "storage/jobs", path.basename(batchId));
        if (!fs.existsSync(batchDir)) {
            reply.status(404);
            return { success: false, error: "Batch not found" };
        }
        // Try exact name, raw_ prefixed name, or find match in directory
        let targetPath = path.join(batchDir, path.basename(filename));
        if (!fs.existsSync(targetPath)) {
            const cleanName = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, "_");
            targetPath = path.join(batchDir, `raw_${cleanName}`);
        }
        if (!fs.existsSync(targetPath)) {
            // Find case-insensitive or partial match in batch directory
            const files = fs.readdirSync(batchDir);
            const match = files.find((f) => f.includes(path.basename(filename)) || path.basename(filename).includes(f.replace("raw_", "")));
            if (match) {
                targetPath = path.join(batchDir, match);
            }
        }
        if (!fs.existsSync(targetPath)) {
            reply.status(404);
            return { success: false, error: "File not found" };
        }
        const ext = path.extname(targetPath).toLowerCase();
        const mimeMap = {
            ".pdf": "application/pdf",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".webp": "image/webp",
        };
        reply.type(mimeMap[ext] || "application/octet-stream");
        return fs.createReadStream(targetPath);
    });
    // POST /api/editor/replace/:fileId - Operator replaces/pastes updated document for a job
    app.post("/api/editor/replace/:fileId", async (request, reply) => {
        try {
            const { fileId } = request.params;
            const data = await request.file();
            if (!data) {
                reply.status(400);
                return { success: false, error: "No replacement file provided" };
            }
            const buffer = await data.toBuffer();
            const ext = path.extname(data.filename).toLowerCase();
            // Find file in DB
            const db = (await import("../database/connection.js")).getDatabase();
            const jobFile = db.prepare("SELECT * FROM job_files WHERE id = ?").get(Number(fileId));
            if (!jobFile) {
                reply.status(404);
                return { success: false, error: "Job file record not found" };
            }
            const dir = path.dirname(jobFile.stored_path);
            const replacementName = `updated_${Date.now()}_${path.basename(data.filename)}`;
            const replacementPath = path.join(dir, replacementName);
            fs.writeFileSync(replacementPath, buffer);
            let pageCount = 1;
            if (ext === ".pdf") {
                try {
                    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
                    pageCount = doc.getPageCount();
                }
                catch {
                    pageCount = 1;
                }
            }
            // Update in DB
            JobsRepository.updateJobFile(Number(fileId), {
                processed_path: replacementPath,
                page_count: pageCount,
                file_size_bytes: buffer.length,
            });
            // Broadcast update
            WebSocketService.broadcast("job:updated", {
                id: jobFile.job_id,
                fileId: Number(fileId),
                replacementPath,
                pageCount,
            });
            return {
                success: true,
                message: "File updated and linked to order ticket successfully!",
                fileId: Number(fileId),
                replacementPath,
                pageCount,
            };
        }
        catch (err) {
            reply.status(500);
            return { success: false, error: err.message };
        }
    });
};
//# sourceMappingURL=editorRoutes.js.map