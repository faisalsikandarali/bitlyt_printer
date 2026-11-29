import fs from "fs";
import path from "path";
import { SettingsRepository } from "../database/repositories/settingsRepo.js";
export class AutoPurgeService {
    /**
     * Scans storage/jobs/ and deletes directories older than the shop's auto_purge_hours setting.
     */
    static purgeExpiredJobs() {
        const settings = SettingsRepository.getSettings();
        const purgeHours = settings.auto_purge_hours || 12;
        const now = Date.now();
        const cutoffMs = now - purgeHours * 60 * 60 * 1000;
        const jobsDir = path.resolve(process.cwd(), "storage/jobs");
        if (!fs.existsSync(jobsDir)) {
            return { purgedFolders: 0, freedBytes: 0, cutoffTime: new Date(cutoffMs).toISOString() };
        }
        let purgedCount = 0;
        let freedBytes = 0;
        const entries = fs.readdirSync(jobsDir, { withFileTypes: true });
        for (const entry of entries) {
            if (entry.isDirectory()) {
                const fullPath = path.join(jobsDir, entry.name);
                try {
                    const stats = fs.statSync(fullPath);
                    if (stats.mtimeMs < cutoffMs) {
                        // Calculate size before deleting
                        freedBytes += this.getDirectorySize(fullPath);
                        fs.rmSync(fullPath, { recursive: true, force: true });
                        purgedCount++;
                    }
                }
                catch (err) {
                    console.warn(`Could not purge ${fullPath}:`, err);
                }
            }
        }
        return {
            purgedFolders: purgedCount,
            freedBytes,
            cutoffTime: new Date(cutoffMs).toISOString(),
        };
    }
    static getDirectorySize(dirPath) {
        let size = 0;
        try {
            const files = fs.readdirSync(dirPath, { withFileTypes: true });
            for (const file of files) {
                const p = path.join(dirPath, file.name);
                if (file.isDirectory()) {
                    size += this.getDirectorySize(p);
                }
                else {
                    size += fs.statSync(p).size;
                }
            }
        }
        catch {
            // Ignore reading errors during size check
        }
        return size;
    }
    /**
     * Starts a background timer that runs purge every hour.
     */
    static startBackgroundCron(intervalMinutes = 60) {
        return setInterval(() => {
            const res = this.purgeExpiredJobs();
            if (res.purgedFolders > 0) {
                console.log(`[Auto-Purge] Cleaned ${res.purgedFolders} expired folders (${Math.round(res.freedBytes / 1024)} KB freed)`);
            }
        }, intervalMinutes * 60 * 1000);
    }
}
//# sourceMappingURL=autoPurge.js.map