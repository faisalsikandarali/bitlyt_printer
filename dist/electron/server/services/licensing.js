/**
 * BitLyt Print — Licensing & Trial Service
 *
 * Architecture:
 *  - 3-day free trial from first install (stored in storage/license.json)
 *  - 1000 pre-generated random keys stored in storage/key_pool.json
 *  - Each key is 24-char alphanumeric: BLTX-XXXX-XXXX-XXXX-XXXX
 *  - One key = one machine. If key already claimed by another machineCode → rejected
 *  - Machine fingerprint: Motherboard UUID + CPU ID (Windows) or hostname fallback
 */
import crypto from "crypto";
import os from "os";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
// ─── Paths ───────────────────────────────────────────────────────────────────
const STORAGE_DIR = path.resolve(process.cwd(), "storage");
const LICENSE_FILE = path.join(STORAGE_DIR, "license.json");
const KEY_POOL_FILE = path.join(STORAGE_DIR, "key_pool.json");
const TRIAL_DAYS = 3;
const WHATSAPP_NUMBER = "923298938213"; // BitLyt Official Support & License Activation
const WHATSAPP_MSG = encodeURIComponent("Assalam o Alaikum! BitLyt Print activate karna chahta hoon. Mera Machine Code hai: ");
// ─── LicensingService ─────────────────────────────────────────────────────────
export class LicensingService {
    // ── Machine Fingerprint ──────────────────────────────────────────────────
    static getMachineCode() {
        let hwString = "";
        try {
            if (process.platform === "win32") {
                const uuid = execSync(`powershell.exe -NoProfile -Command "(Get-CimInstance Win32_ComputerSystemProduct).UUID"`, { encoding: "utf-8", timeout: 4000 }).trim();
                hwString += uuid;
                const cpu = execSync(`powershell.exe -NoProfile -Command "(Get-CimInstance Win32_Processor).ProcessorId"`, { encoding: "utf-8", timeout: 4000 }).trim();
                hwString += `_${cpu}`;
            }
            else {
                hwString = `${os.hostname()}_${os.platform()}_${os.arch()}`;
            }
        }
        catch {
            const macs = Object.values(os.networkInterfaces())
                .flat()
                .map((i) => i?.mac)
                .filter(Boolean)
                .join(":");
            hwString = `${os.hostname()}_${macs}`;
        }
        const hash = crypto
            .createHash("sha256")
            .update(hwString + "BITLYT_SALT_2026")
            .digest("hex")
            .toUpperCase();
        // Format: BL-XXXX-XXXX-XXXX  (16 hex chars, easy to read)
        return `BL-${hash.substring(0, 4)}-${hash.substring(4, 8)}-${hash.substring(8, 12)}`;
    }
    // ── Storage helpers ──────────────────────────────────────────────────────
    static ensureStorage() {
        if (!fs.existsSync(STORAGE_DIR))
            fs.mkdirSync(STORAGE_DIR, { recursive: true });
    }
    static readLicense() {
        try {
            if (fs.existsSync(LICENSE_FILE))
                return JSON.parse(fs.readFileSync(LICENSE_FILE, "utf-8"));
        }
        catch { /* ignore */ }
        return {};
    }
    static writeLicense(data) {
        this.ensureStorage();
        fs.writeFileSync(LICENSE_FILE, JSON.stringify(data, null, 2));
    }
    static readKeyPool() {
        try {
            if (fs.existsSync(KEY_POOL_FILE))
                return JSON.parse(fs.readFileSync(KEY_POOL_FILE, "utf-8"));
        }
        catch { /* ignore */ }
        return [];
    }
    static writeKeyPool(pool) {
        this.ensureStorage();
        fs.writeFileSync(KEY_POOL_FILE, JSON.stringify(pool, null, 2));
    }
    // ── Trial Logic ──────────────────────────────────────────────────────────
    /**
     * Returns or initialises the trial start date.
     * First call stamps the install date; subsequent calls read it.
     */
    static getOrInitTrialStart() {
        const data = this.readLicense();
        if (data.trialStartedAt && typeof data.trialStartedAt === "string") {
            return data.trialStartedAt;
        }
        const now = new Date().toISOString();
        this.writeLicense({ ...data, trialStartedAt: now });
        return now;
    }
    static trialDaysLeft(trialStartedAt) {
        const start = new Date(trialStartedAt).getTime();
        const elapsed = Date.now() - start;
        const elapsedDays = elapsed / (1000 * 60 * 60 * 24);
        return Math.max(0, Math.ceil(TRIAL_DAYS - elapsedDays));
    }
    // ── Status ───────────────────────────────────────────────────────────────
    static getStatus() {
        const machineCode = this.getMachineCode();
        const data = this.readLicense();
        const trialStartedAt = this.getOrInitTrialStart();
        const daysLeft = this.trialDaysLeft(trialStartedAt);
        const isActivated = !!(data.isActivated && data.licenseKey);
        let state;
        if (isActivated) {
            state = "activated";
        }
        else if (daysLeft > 0) {
            state = "trial";
        }
        else {
            state = "trial_expired";
        }
        return {
            state,
            machineCode,
            trialStartedAt,
            trialDaysLeft: isActivated ? TRIAL_DAYS : daysLeft,
            trialTotalDays: TRIAL_DAYS,
            isActivated,
            activatedAt: data.activatedAt,
            licenseKey: data.licenseKey,
            shopName: data.shopName,
            whatsappContactUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}${encodeURIComponent(machineCode)}`,
        };
    }
    /**
     * Returns true if the app is allowed to run (trial active OR activated).
     */
    static isAllowed() {
        const status = this.getStatus();
        return status.isActivated || status.trialDaysLeft > 0;
    }
    // ── Activation ───────────────────────────────────────────────────────────
    /**
     * Attempts to activate with a key from the pool.
     * Rules:
     *  1. Key must exist in pool
     *  2. If key already claimed by SAME machine → allow (re-activation)
     *  3. If key already claimed by DIFFERENT machine → reject "Already Used"
     *  4. If key not yet claimed → claim it and activate
     */
    static activate(key, shopName) {
        const cleanKey = key.trim().toUpperCase();
        const machineCode = this.getMachineCode();
        if (!cleanKey || cleanKey.length < 20) {
            return { success: false, message: "Invalid key format. Key must be at least 20 characters." };
        }
        const pool = this.readKeyPool();
        if (pool.length === 0) {
            return { success: false, message: "Key pool not initialized. Contact BitLyt support." };
        }
        const entry = pool.find((e) => e.key === cleanKey);
        if (!entry) {
            return {
                success: false,
                message: "❌ Key not found. Please contact BitLyt Technologies on WhatsApp to get a valid key.",
            };
        }
        if (entry.usedByMachine && entry.usedByMachine !== machineCode) {
            return {
                success: false,
                message: "⚠️ This key is already activated on another PC. Each key can only be used on ONE machine. Please contact BitLyt for a new key.",
            };
        }
        // Claim the key
        entry.usedByMachine = machineCode;
        entry.usedAt = new Date().toISOString();
        this.writeKeyPool(pool);
        // Save license file
        const existing = this.readLicense();
        this.writeLicense({
            ...existing,
            isActivated: true,
            licenseKey: cleanKey,
            machineCode,
            activatedAt: existing.activatedAt || new Date().toISOString(),
            shopName: shopName || existing.shopName || "BitLyt Licensed Shop",
        });
        return {
            success: true,
            message: `✅ BitLyt Print Activated Successfully! This license is now permanently locked to this PC.`,
        };
    }
    // ── Key Pool Generation (Developer Utility) ──────────────────────────────
    /**
     * Generates `count` unique 24-char keys: BLTX-XXXX-XXXX-XXXX-XXXX
     * Saves/merges into key_pool.json. Call once from generate-keys script.
     */
    static generateKeyPool(count = 1000) {
        this.ensureStorage();
        const existing = this.readKeyPool();
        const existingSet = new Set(existing.map((e) => e.key));
        const newKeys = [];
        let attempts = 0;
        while (newKeys.length < count && attempts < count * 10) {
            attempts++;
            const raw = crypto.randomBytes(16).toString("hex").toUpperCase();
            // Format: BLTX-XXXX-XXXX-XXXX-XXXX  (20 chars payload, 24 with dashes)
            const key = `BLTX-${raw.substring(0, 4)}-${raw.substring(4, 8)}-${raw.substring(8, 12)}-${raw.substring(12, 16)}`;
            if (!existingSet.has(key)) {
                existingSet.add(key);
                newKeys.push({ key });
            }
        }
        const merged = [...existing, ...newKeys];
        this.writeKeyPool(merged);
        console.log(`✅ Generated ${newKeys.length} new keys. Total pool: ${merged.length} keys.`);
        console.log(`📁 Saved to: ${KEY_POOL_FILE}`);
        console.log(`\nSample keys (first 5):`);
        newKeys.slice(0, 5).forEach((e) => console.log(`  ${e.key}`));
    }
    // ── Admin: Pool Stats ─────────────────────────────────────────────────────
    static getPoolStats() {
        const pool = this.readKeyPool();
        const used = pool.filter((e) => !!e.usedByMachine).length;
        return { total: pool.length, used, available: pool.length - used };
    }
}
//# sourceMappingURL=licensing.js.map