import electron from "electron";
import type { BrowserWindow as BrowserWindowType } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const { app, BrowserWindow, ipcMain } = electron;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindowType | null = null;

function createWindow() {
  const iconPath = path.resolve(process.cwd(), "build/icon.png");

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 650,
    title: "BitLyt Print — Shopkeeper Control Center",
    backgroundColor: "#FBF9F5",
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      plugins: true,
    },
  });

  // Load the desktop UI
  const uiPath = path.resolve(process.cwd(), "electron/ui/index.html");
  mainWindow.loadFile(uiPath);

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
  } catch (err) {
    return { status: "offline", error: (err as Error).message };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
