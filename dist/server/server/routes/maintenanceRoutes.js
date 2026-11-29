import { AutoPurgeService } from "../services/autoPurge.js";
import { LicensingService } from "../services/licensing.js";
import { getDatabase } from "../database/connection.js";
import fs from "fs";
import path from "path";
export const maintenanceRoutes = async (app) => {
    // POST /api/maintenance/purge — manually trigger auto-purge
    app.post("/api/maintenance/purge", async () => {
        const result = AutoPurgeService.purgeExpiredJobs();
        return {
            success: true,
            result,
            message: `Cleaned ${result.purgedFolders} expired folders, freeing ${Math.round(result.freedBytes / 1024)} KB.`,
        };
    });
    app.get("/api/maintenance/purge", async () => {
        const result = AutoPurgeService.purgeExpiredJobs();
        return {
            success: true,
            result,
            message: `Cleaned ${result.purgedFolders} expired folders, freeing ${Math.round(result.freedBytes / 1024)} KB.`,
        };
    });
    // ─────────────────────────────────────────────────────────────────────────
    // POST /api/maintenance/reset-database
    // Wipes ALL job data, files, and daily records. Keeps settings + license.
    // ─────────────────────────────────────────────────────────────────────────
    app.post("/api/maintenance/reset-database", async (request, reply) => {
        const body = (request.body || {});
        // Safety: require the word RESET in the request body
        if (body.confirm !== "RESET") {
            reply.status(400);
            return { success: false, error: "Confirmation required. Send { confirm: 'RESET' }." };
        }
        try {
            const db = getDatabase();
            // 1. Delete all job-related data (CASCADE will remove child rows too)
            db.prepare("DELETE FROM job_page_settings").run();
            db.prepare("DELETE FROM job_files").run();
            db.prepare("DELETE FROM print_jobs").run();
            db.prepare("DELETE FROM daily_closing").run();
            db.prepare("DELETE FROM printers").run();
            // Reset auto-increment counters
            db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('print_jobs','job_files','job_page_settings','daily_closing','printers')").run();
            // 2. Delete all uploaded files from storage/jobs/
            const jobsDir = path.resolve(process.cwd(), "storage/jobs");
            let freedBytes = 0;
            let deletedFolders = 0;
            if (fs.existsSync(jobsDir)) {
                const entries = fs.readdirSync(jobsDir, { withFileTypes: true });
                for (const entry of entries) {
                    const fullPath = path.join(jobsDir, entry.name);
                    try {
                        if (entry.isDirectory()) {
                            const size = getDirSizeBytes(fullPath);
                            freedBytes += size;
                            fs.rmSync(fullPath, { recursive: true, force: true });
                            deletedFolders++;
                        }
                        else {
                            freedBytes += fs.statSync(fullPath).size;
                            fs.unlinkSync(fullPath);
                        }
                    }
                    catch { /* skip locked files */ }
                }
            }
            return {
                success: true,
                message: `✅ Full database reset complete. Deleted ${deletedFolders} job folders, freed ${Math.round(freedBytes / 1024)} KB. Shop settings and license preserved.`,
                stats: {
                    deletedFolders,
                    freedKB: Math.round(freedBytes / 1024),
                },
            };
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            reply.status(500);
            return { success: false, error: "Reset failed: " + msg };
        }
    });
    // ─── License Routes ───────────────────────────────────────────────────────
    app.get("/api/license/status", async () => {
        const status = LicensingService.getStatus();
        return { success: true, status };
    });
    app.get("/api/license/check", async () => {
        const allowed = LicensingService.isAllowed();
        const status = LicensingService.getStatus();
        return {
            success: true,
            allowed,
            state: status.state,
            trialDaysLeft: status.trialDaysLeft,
            machineCode: status.machineCode,
            whatsappContactUrl: status.whatsappContactUrl,
        };
    });
    app.post("/api/license/activate", async (request, reply) => {
        const body = (request.body || {});
        if (!body.licenseKey) {
            reply.status(400);
            return { success: false, error: "License key is required." };
        }
        const result = LicensingService.activate(body.licenseKey, body.shopName);
        if (!result.success) {
            reply.status(400);
            return { success: false, message: result.message, error: result.message };
        }
        return { success: true, message: result.message };
    });
    app.get("/api/license/pool-stats", async () => {
        const stats = LicensingService.getPoolStats();
        return { success: true, stats };
    });
};
// ── Helper: get folder size recursively ──────────────────────────────────────
function getDirSizeBytes(dirPath) {
    let total = 0;
    try {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const e of entries) {
            const full = path.join(dirPath, e.name);
            if (e.isDirectory()) {
                total += getDirSizeBytes(full);
            }
            else {
                try {
                    total += fs.statSync(full).size;
                }
                catch { /* skip */ }
            }
        }
    }
    catch { /* skip */ }
    return total;
}
//# sourceMappingURL=maintenanceRoutes.js.map