import fs from "fs";
import path from "path";
import { UploadService } from "../services/uploadService.js";
export const uploadRoutes = async (app) => {
    // POST /api/upload - Multipart file ingestion
    app.post("/api/upload", async (request, reply) => {
        try {
            const parts = request.files();
            const results = [];
            let batchId;
            for await (const part of parts) {
                // If batchId is passed in query or fields
                if (!batchId && request.query && request.query.batchId) {
                    batchId = request.query.batchId;
                }
                const buffer = await part.toBuffer();
                const saved = await UploadService.saveUpload(part.filename, buffer, batchId);
                batchId = saved.batchId; // Retain batchId for subsequent files
                results.push(saved);
            }
            if (results.length === 0) {
                reply.status(400);
                return { success: false, error: "No files received in request." };
            }
            return {
                success: true,
                batchId,
                count: results.length,
                files: results,
            };
        }
        catch (err) {
            reply.status(400);
            return { success: false, error: err.message };
        }
    });
    // DELETE /api/upload/:batchId - Remove uploaded draft files if customer cancels
    app.delete("/api/upload/:batchId", async (request, reply) => {
        const { batchId } = request.params;
        const batchDir = path.resolve(process.cwd(), "storage/jobs", path.basename(batchId));
        if (fs.existsSync(batchDir)) {
            fs.rmSync(batchDir, { recursive: true, force: true });
            return { success: true, message: `Batch ${batchId} deleted` };
        }
        reply.status(404);
        return { success: false, error: "Batch not found" };
    });
};
//# sourceMappingURL=uploadRoutes.js.map