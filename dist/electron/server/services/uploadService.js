import fs from "fs";
import path from "path";
import crypto from "crypto";
import { PDFDocument } from "pdf-lib";
export class UploadService {
    static ALLOWED_EXTS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);
    /**
     * Validates and saves an uploaded file stream to storage/jobs/{batchId}/
     */
    static async saveUpload(filename, buffer, existingBatchId) {
        const ext = path.extname(filename).toLowerCase();
        if (!this.ALLOWED_EXTS.has(ext)) {
            throw new Error(`File type ${ext} is not allowed. Only PDF, JPG, PNG, and WebP are supported.`);
        }
        const batchId = existingBatchId || `job_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
        const batchDir = path.resolve(process.cwd(), "storage/jobs", batchId);
        if (!fs.existsSync(batchDir)) {
            fs.mkdirSync(batchDir, { recursive: true });
        }
        // Sanitize filename to avoid directory traversal
        const safeBaseName = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, "_");
        const storedPath = path.join(batchDir, `raw_${safeBaseName}`);
        fs.writeFileSync(storedPath, buffer);
        const fileSizeBytes = buffer.length;
        let fileType = "image";
        let pageCount = 1;
        if (ext === ".pdf") {
            fileType = "pdf";
            try {
                const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
                pageCount = pdfDoc.getPageCount();
            }
            catch (err) {
                console.warn(`Could not parse PDF page count for ${filename}:`, err);
                pageCount = 1;
            }
        }
        return {
            batchId,
            originalFilename: filename,
            storedPath,
            fileType,
            fileSizeBytes,
            pageCount,
        };
    }
}
//# sourceMappingURL=uploadService.js.map