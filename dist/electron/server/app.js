import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import multipart from "@fastify/multipart";
import websocket from "@fastify/websocket";
import path from "path";
import { getDatabase } from "./database/connection.js";
import { settingsRoutes } from "./routes/settingsRoutes.js";
import { jobsRoutes } from "./routes/jobsRoutes.js";
import { networkRoutes } from "./routes/networkRoutes.js";
import { uploadRoutes } from "./routes/uploadRoutes.js";
import { editorRoutes } from "./routes/editorRoutes.js";
import { websocketRoutes } from "./routes/websocketRoutes.js";
import { printerRoutes } from "./routes/printerRoutes.js";
import { posRoutes } from "./routes/posRoutes.js";
import { maintenanceRoutes } from "./routes/maintenanceRoutes.js";
import { AutoPurgeService } from "./services/autoPurge.js";
export function createServer() {
    // Ensure embedded SQLite database and storage folders are initialized
    getDatabase();
    const app = Fastify({
        logger: true,
    });
    // Register WebSocket support for real-time queue notifications
    app.register(websocket);
    // Enable CORS for all local LAN devices (phones, tablets, PCs)
    app.register(cors, {
        origin: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    });
    // Register Multipart File Uploads (Max 50MB per file)
    app.register(multipart, {
        limits: {
            fileSize: 50 * 1024 * 1024,
        },
    });
    // Register Static File Serving for Public Assets (logos, icons)
    const publicDir = path.resolve(process.cwd(), "public");
    app.register(fastifyStatic, {
        root: publicDir,
        prefix: "/public/",
        decorateReply: false,
    });
    // Register Static File Serving for Mobile Portal (No-Cache so phone always gets fresh UI)
    const portalDir = path.resolve(process.cwd(), "public/portal");
    app.register(fastifyStatic, {
        root: portalDir,
        prefix: "/portal/",
        decorateReply: false,
        maxAge: 0,
        setHeaders: (res) => {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
            res.setHeader("Pragma", "no-cache");
            res.setHeader("Expires", "0");
        },
    });
    // Register API Routes
    app.register(settingsRoutes);
    app.register(jobsRoutes);
    app.register(networkRoutes);
    app.register(uploadRoutes);
    app.register(editorRoutes);
    app.register(websocketRoutes);
    app.register(printerRoutes);
    app.register(posRoutes);
    app.register(maintenanceRoutes);
    // Start background auto-purge cron (checks every 60 minutes)
    AutoPurgeService.startBackgroundCron(60);
    // Convenience redirect: /portal -> /portal/
    app.get("/portal", async (request, reply) => {
        return reply.redirect("/portal/");
    });
    // Healthcheck endpoint
    app.get("/api/health", async () => {
        return {
            status: "ok",
            service: "BitLyt Print",
            version: "1.0.0",
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    });
    // Root welcome route
    app.get("/", async () => {
        return {
            name: "BitLyt Print Local Server",
            description: "Offline QR-Based Smart Printing & Shop Management System",
            status: "online",
            documentation: "/api/health",
        };
    });
    return app;
}
//# sourceMappingURL=app.js.map