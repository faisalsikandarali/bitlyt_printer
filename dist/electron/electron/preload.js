import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("bitlyt", {
    getAppVersion: () => ipcRenderer.invoke("app:version"),
    getServerStatus: () => ipcRenderer.invoke("server:status"),
});
//# sourceMappingURL=preload.js.map