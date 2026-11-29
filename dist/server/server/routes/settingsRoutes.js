import { SettingsRepository } from "../database/repositories/settingsRepo.js";
export const settingsRoutes = async (app) => {
    // GET current shop rates and settings
    app.get("/api/settings", async () => {
        return SettingsRepository.getSettings();
    });
    // UPDATE shop rates and settings
    app.put("/api/settings", async (request, reply) => {
        try {
            const body = request.body;
            const updated = SettingsRepository.updateSettings(body);
            return { success: true, settings: updated };
        }
        catch (err) {
            reply.status(400);
            return { success: false, error: err.message };
        }
    });
};
//# sourceMappingURL=settingsRoutes.js.map