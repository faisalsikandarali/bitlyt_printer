import crypto from "crypto";
import os from "os";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

export interface LicenseInfo {
  machineCode: string;
  isActivated: boolean;
  licenseKey?: string;
  activatedAt?: string;
  shopName?: string;
}

export class LicensingService {
  private static readonly SECRET_SALT = "BITLYT_PRINT_OFFLINE_SECRET_2026";
  private static readonly LICENSE_FILE = path.resolve(process.cwd(), "storage/license.json");

  /**
   * Generates a deterministic, hardware-locked Machine Code for this PC.
   */
  static getMachineCode(): string {
    let hwString = "";

    try {
      if (process.platform === "win32") {
        // Query Motherboard UUID and Processor ID
        const uuidCmd = `powershell.exe -NoProfile -Command "(Get-CimInstance Win32_ComputerSystemProduct).UUID"`;
        const uuid = execSync(uuidCmd, { encoding: "utf-8" }).trim();
        hwString += uuid;

        const cpuCmd = `powershell.exe -NoProfile -Command "(Get-CimInstance Win32_Processor).ProcessorId"`;
        const cpu = execSync(cpuCmd, { encoding: "utf-8" }).trim();
        hwString += `_${cpu}`;
      } else {
        hwString += `${os.hostname()}_${os.platform()}_${os.arch()}`;
      }
    } catch {
      // Fallback to network MAC and CPU count
      const interfaces = os.networkInterfaces();
      const macs = Object.values(interfaces)
        .flat()
        .map((i) => i?.mac)
        .filter(Boolean)
        .join(":");
      hwString += `${os.hostname()}_${macs}`;
    }

    // SHA-256 hash truncated to formatted license code: BITLYT-XXXX-XXXX-XXXX
    const hash = crypto.createHash("sha256").update(hwString).digest("hex").toUpperCase();
    const part1 = hash.substring(0, 4);
    const part2 = hash.substring(4, 8);
    const part3 = hash.substring(8, 12);

    return `BITLYT-${part1}-${part2}-${part3}`;
  }

  /**
   * Developer utility: Generates the valid License Key for a given Machine Code.
   */
  static generateLicenseKey(machineCode: string): string {
    const clean = machineCode.trim().toUpperCase();
    const signature = crypto
      .createHmac("sha256", this.SECRET_SALT)
      .update(clean)
      .digest("hex")
      .toUpperCase();

    const p1 = signature.substring(0, 4);
    const p2 = signature.substring(4, 8);
    const p3 = signature.substring(8, 12);
    const p4 = signature.substring(12, 16);

    return `KEY-${p1}-${p2}-${p3}-${p4}`;
  }

  /**
   * Verifies if a license key is valid for this specific machine.
   */
  static verifyLicense(key?: string): boolean {
    const machineCode = this.getMachineCode();
    const expectedKey = this.generateLicenseKey(machineCode);

    if (key) {
      return key.trim().toUpperCase() === expectedKey;
    }

    // Check saved license file
    if (fs.existsSync(this.LICENSE_FILE)) {
      try {
        const data = JSON.parse(fs.readFileSync(this.LICENSE_FILE, "utf-8"));
        return data.licenseKey === expectedKey;
      } catch {
        return false;
      }
    }

    return false;
  }

  /**
   * Activates the software on this PC with a license key.
   */
  static activate(key: string, shopName?: string): { success: boolean; message: string } {
    const machineCode = this.getMachineCode();
    const isValid = this.verifyLicense(key);

    if (!isValid) {
      return {
        success: false,
        message: "Invalid License Key for this machine. Please contact BitLyt Technologies.",
      };
    }

    const licenseData: LicenseInfo = {
      machineCode,
      isActivated: true,
      licenseKey: key.trim().toUpperCase(),
      activatedAt: new Date().toISOString(),
      shopName: shopName || "BitLyt Licensed Shop",
    };

    fs.writeFileSync(this.LICENSE_FILE, JSON.stringify(licenseData, null, 2));

    return {
      success: true,
      message: "BitLyt Print Activated Successfully (Lifetime License Locked to this PC).",
    };
  }

  /**
   * Returns current license status for the UI.
   */
  static getStatus(): LicenseInfo {
    const machineCode = this.getMachineCode();
    const isActivated = this.verifyLicense();

    let details: Partial<LicenseInfo> = {};
    if (fs.existsSync(this.LICENSE_FILE)) {
      try {
        details = JSON.parse(fs.readFileSync(this.LICENSE_FILE, "utf-8"));
      } catch {
        // ignore
      }
    }

    return {
      machineCode,
      isActivated,
      licenseKey: details.licenseKey,
      activatedAt: details.activatedAt,
      shopName: details.shopName,
    };
  }
}
