import fs from "fs";
import path from "path";
import { NetworkService } from "../services/network.js";
import { QRCodeService } from "../services/qrcodeService.js";
import { SettingsRepository } from "../database/repositories/settingsRepo.js";
export const networkRoutes = async (app) => {
    // GET network information & generated Dual-QR data URLs
    app.get("/api/network/info", async (request) => {
        const query = request.query;
        const localIp = NetworkService.getPrimaryLocalIp();
        const port = Number(process.env.PORT) || 8787;
        const portalUrl = `http://${localIp}:${port}/portal`;
        // Automatically detect Wi-Fi credentials from Windows
        const autoWifi = NetworkService.getActiveWifiCredentials();
        const shopSettings = SettingsRepository.getSettings();
        const wifiSSID = query.ssid || autoWifi.ssid || shopSettings.shop_name || "BitLyt-Shop-WiFi";
        const wifiPass = query.password || autoWifi.password || "";
        const wifiString = QRCodeService.formatWifiString(wifiSSID, wifiPass);
        const wifiQRDataUrl = await QRCodeService.generateDataUrl(wifiString);
        const portalQRDataUrl = await QRCodeService.generateDataUrl(portalUrl);
        return {
            success: true,
            localIp,
            port,
            portalUrl,
            wifi: {
                ssid: wifiSSID,
                password: wifiPass,
                isDetected: autoWifi.isDetected,
                qrDataUrl: wifiQRDataUrl,
            },
            portal: {
                url: portalUrl,
                qrDataUrl: portalQRDataUrl,
            },
            allInterfaces: NetworkService.getAllInterfaces(),
        };
    });
    // GET printable high-res Counter Standee HTML
    app.get("/api/network/standee", async (request, reply) => {
        const query = request.query;
        const localIp = NetworkService.getPrimaryLocalIp();
        const port = Number(process.env.PORT) || 8787;
        const portalUrl = `http://${localIp}:${port}/portal`;
        // Automatically detect Wi-Fi credentials from Windows
        const autoWifi = NetworkService.getActiveWifiCredentials();
        const shopSettings = SettingsRepository.getSettings();
        const wifiSSID = query.ssid || autoWifi.ssid || shopSettings.shop_name || "BitLyt-Shop-WiFi";
        const wifiPass = query.password || autoWifi.password || "";
        const wifiString = QRCodeService.formatWifiString(wifiSSID, wifiPass);
        const wifiQRDataUrl = await QRCodeService.generateDataUrl(wifiString);
        const portalQRDataUrl = await QRCodeService.generateDataUrl(portalUrl);
        const templatePath = path.resolve(process.cwd(), "server/templates/standee.html");
        let html = fs.readFileSync(templatePath, "utf-8");
        html = html
            .replace(/{{SHOP_NAME}}/g, shopSettings.shop_name)
            .replace(/{{WIFI_SSID}}/g, wifiSSID)
            .replace(/{{WIFI_PASS}}/g, wifiPass || "(Direct Open)")
            .replace(/{{WIFI_QR}}/g, wifiQRDataUrl)
            .replace(/{{PORTAL_QR}}/g, portalQRDataUrl);
        reply.type("text/html");
        return html;
    });
};
//# sourceMappingURL=networkRoutes.js.map