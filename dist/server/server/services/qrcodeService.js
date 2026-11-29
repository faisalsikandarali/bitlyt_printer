import QRCode from "qrcode";
export class QRCodeService {
    /**
     * Generates a Data URL (base64 image) for a given text or URL.
     */
    static async generateDataUrl(text) {
        return QRCode.toDataURL(text, {
            errorCorrectionLevel: "M",
            margin: 2,
            scale: 8,
            color: {
                dark: "#18181B", // Dark slate zinc from design.md
                light: "#FFFFFF",
            },
        });
    }
    /**
     * Generates Wi-Fi auto-connect QR string:
     * Format: WIFI:S:<SSID>;T:<WPA|WEP|nopass>;P:<password>;;
     */
    static formatWifiString(ssid, password, security = "WPA") {
        const escapedSSID = ssid.replace(/([\\;,:"])/g, "\\$1");
        const escapedPass = (password || "").replace(/([\\;,:"])/g, "\\$1");
        if (!password || security === "nopass") {
            return `WIFI:S:${escapedSSID};T:nopass;;`;
        }
        return `WIFI:S:${escapedSSID};T:${security};P:${escapedPass};;`;
    }
}
//# sourceMappingURL=qrcodeService.js.map