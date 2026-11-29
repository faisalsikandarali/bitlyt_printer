import { FastifyPluginAsync } from "fastify";
import { AutoPurgeService } from "../services/autoPurge.js";
import { LicensingService } from "../services/licensing.js";

export const maintenanceRoutes: FastifyPluginAsync = async (app) => {
  // POST /api/maintenance/purge - Manually trigger auto-purge
  app.post("/api/maintenance/purge", async () => {
    const result = AutoPurgeService.purgeExpiredJobs();
    return {
      success: true,
      result,
      message: `Cleaned ${result.purgedFolders} expired folders, freeing ${Math.round(result.freedBytes / 1024)} KB.`,
    };
  });

  // GET /api/maintenance/purge - Convenience GET endpoint
  app.get("/api/maintenance/purge", async () => {
    const result = AutoPurgeService.purgeExpiredJobs();
    return {
      success: true,
      result,
      message: `Cleaned ${result.purgedFolders} expired folders, freeing ${Math.round(result.freedBytes / 1024)} KB.`,
    };
  });

  // GET /api/license/status - Check license and machine hardware fingerprint
  app.get("/api/license/status", async () => {
    const status = LicensingService.getStatus();
    return { success: true, status };
  });

  // POST /api/license/activate - Submit license key
  app.post("/api/license/activate", async (request, reply) => {
    const body = (request.body || {}) as { licenseKey: string; shopName?: string };
    if (!body.licenseKey) {
      reply.status(400);
      return { success: false, error: "License key is required." };
    }

    const activation = LicensingService.activate(body.licenseKey, body.shopName);
    if (!activation.success) {
      reply.status(400);
      return activation;
    }

    return activation;
  });
};
