import electron from "electron";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer } from "../server/app.js";
const { app, BrowserWindow, ipcMain } = electron;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let mainWindow = null;
let fastifyApp = null;
// Determine base working directory (packaged app vs dev)
const isPackaged = app.isPackaged;
const appRoot = isPackaged
    ? path.join(process.resourcesPath, "app.asar")
    : process.cwd();
// Start embedded Fastify Server inside Electron
async function startServer() {
    try {
        const PORT = 8787;
        const HOST = "0.0.0.0";
        // Set cwd so sqlite storage / public folders resolve properly
        if (isPackaged) {
            // In production, write storage in userData directory or app resources
            const userStorage = path.join(app.getPath("userData"), "storage");
            if (!fs.existsSync(userStorage)) {
                fs.mkdirSync(userStorage, { recursive: true });
            }
        }
        fastifyApp = createServer();
        await fastifyApp.listen({ port: PORT, host: HOST });
        console.log(`[BitLyt] Embedded Server running on http://127.0.0.1:${PORT}`);
    }
    catch (err) {
        console.error("[BitLyt] Fastify start error:", err);
    }
}
function createWindow() {
    const iconPath = isPackaged
        ? path.join(__dirname, "../../../build/icon.ico")
        : path.resolve(process.cwd(), "build/icon.ico");
    mainWindow = new BrowserWindow({
        width: 1240,
        height: 820,
        minWidth: 950,
        minHeight: 680,
        title: "BitLyt Print — Shopkeeper Control Center",
        backgroundColor: "#FBF9F5",
        icon: fs.existsSync(iconPath) ? iconPath : undefined,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            plugins: true,
        },
    });
    // Check multiple potential UI paths to ensure it always loads
    const possibleUiPaths = [
        path.join(__dirname, "../../electron/ui/index.html"),
        path.join(__dirname, "../electron/ui/index.html"),
        path.join(process.resourcesPath || "", "app.asar/electron/ui/index.html"),
        path.resolve(process.cwd(), "electron/ui/index.html"),
    ];
    let loaded = false;
    for (const p of possibleUiPaths) {
        if (fs.existsSync(p)) {
            mainWindow.loadFile(p);
            loaded = true;
            console.log("[BitLyt] Loaded UI from:", p);
            break;
        }
    }
    if (!loaded) {
        // Fallback directly to local server URL
        mainWindow.loadURL("http://127.0.0.1:8787/portal/");
    }
    mainWindow.on("closed", () => {
        mainWindow = null;
    });
}
// IPC Handlers
ipcMain.handle("app:version", () => app.getVersion());
ipcMain.handle("server:status", async () => {
    try {
        const res = await fetch("http://127.0.0.1:8787/api/health");
        return await res.json();
    }
    catch (err) {
        return { status: "offline", error: err.message };
    }
});
app.whenReady().then(async () => {
    // 1. Start backend server first
    await startServer();
    // 2. Open desktop window
    createWindow();
    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on("window-all-closed", async () => {
    if (fastifyApp) {
        try {
            await fastifyApp.close();
        }
        catch { /* ignore */ }
    }
    if (process.platform !== "darwin") {
        app.quit();
    }
});
//# sourceMappingURL=main.js.map