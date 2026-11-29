import { FastifyPluginAsync } from "fastify";
import { AutoPurgeService } from "../services/autoPurge.js";
import { LicensingService } from "../services/licensing.js";

export const maintenanceRoutes: FastifyPluginAsync = async (app) => {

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

  // ─── License Routes ───────────────────────────────────────────────────────

  // GET /api/license/status — full trial/activation status
  app.get("/api/license/status", async () => {
    const status = LicensingService.getStatus();
    return { success: true, status };
  });

  // GET /api/license/check — lightweight: is the app allowed to run?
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

  // POST /api/license/activate — submit activation key
  app.post("/api/license/activate", async (request, reply) => {
    const body = (request.body || {}) as { licenseKey: string; shopName?: string };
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

  // GET /api/license/pool-stats — developer/admin: how many keys used vs available
  app.get("/api/license/pool-stats", async () => {
    const stats = LicensingService.getPoolStats();
    return { success: true, stats };
  });
};
