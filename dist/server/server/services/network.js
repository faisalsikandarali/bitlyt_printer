import os from "os";
import { execSync } from "child_process";
export class NetworkService {
    /**
     * Automatically detects the active Wi-Fi SSID and its saved WPA2/WPA3 password from Windows.
     * Runs `netsh wlan show interfaces` and `netsh wlan show profile name="<SSID>" key=clear`
     */
    static getActiveWifiCredentials() {
        try {
            if (process.platform !== "win32") {
                return { ssid: "BitLyt-Shop-WiFi", password: "", isDetected: false };
            }
            // 1. Get currently connected SSID
            const ifaceOutput = execSync("netsh wlan show interfaces", { encoding: "utf-8", timeout: 3000 });
            const ssidMatch = ifaceOutput.match(/^\s*SSID\s*:\s*(.+)$/m);
            if (!ssidMatch || !ssidMatch[1]) {
                return { ssid: "BitLyt-Shop-WiFi", password: "", isDetected: false };
            }
            const activeSsid = ssidMatch[1].trim();
            // 2. Extract Wi-Fi security key for that profile
            let wifiPass = "";
            try {
                const profileOutput = execSync(`netsh wlan show profile name="${activeSsid}" key=clear`, {
                    encoding: "utf-8",
                    timeout: 3000,
                });
                const keyMatch = profileOutput.match(/^\s*Key Content\s*:\s*(.+)$/m);
                if (keyMatch && keyMatch[1]) {
                    wifiPass = keyMatch[1].trim();
                }
            }
            catch (keyErr) {
                console.warn("Could not retrieve Wi-Fi password automatically:", keyErr);
            }
            return {
                ssid: activeSsid,
                password: wifiPass,
                isDetected: true,
            };
        }
        catch (err) {
            console.warn("Wi-Fi auto-detection error:", err);
            return { ssid: "BitLyt-Shop-WiFi", password: "", isDetected: false };
        }
    }
    /**
     * Scans all network interfaces and returns the best primary local IPv4 address.
     * Priority: Wi-Fi / WLAN adapters > Ethernet > fallback to 127.0.0.1
     */
    static getPrimaryLocalIp() {
        const interfaces = os.networkInterfaces();
        let fallbackIp = null;
        let wifiIp = null;
        for (const [name, addrs] of Object.entries(interfaces)) {
            if (!addrs)
                continue;
            for (const addr of addrs) {
                // Skip internal (127.0.0.1) and non-IPv4 addresses
                if (addr.internal || addr.family !== "IPv4") {
                    continue;
                }
                const lowerName = name.toLowerCase();
                const isWifi = lowerName.includes("wi-fi") || lowerName.includes("wlan") || lowerName.includes("wireless");
                if (isWifi && !wifiIp) {
                    wifiIp = addr.address;
                }
                else if (!fallbackIp) {
                    fallbackIp = addr.address;
                }
            }
        }
        return wifiIp || fallbackIp || "127.0.0.1";
    }
    /**
     * Returns list of all available active network interfaces for debugging / selection.
     */
    static getAllInterfaces() {
        const interfaces = os.networkInterfaces();
        const result = [];
        for (const [name, addrs] of Object.entries(interfaces)) {
            if (!addrs)
                continue;
            for (const addr of addrs) {
                if (!addr.internal && addr.family === "IPv4") {
                    const lowerName = name.toLowerCase();
                    result.push({
                        name,
                        ip: addr.address,
                        mac: addr.mac,
                        isWifi: lowerName.includes("wi-fi") || lowerName.includes("wlan") || lowerName.includes("wireless"),
                    });
                }
            }
        }
        return result;
    }
}
//# sourceMappingURL=network.js.map