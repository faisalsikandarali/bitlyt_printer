import { exec } from "child_process";
import { promisify } from "util";
import { getDatabase } from "../database/connection.js";
const execAsync = promisify(exec);
export class PrinterDiscoveryService {
    /**
     * Queries Windows WMI/CIM for all installed local and network printers.
     */
    static async getInstalledPrinters() {
        try {
            if (process.platform !== "win32") {
                // Fallback for non-windows / simulated dev
                return [
                    { name: "Default Virtual Printer", isDefault: true, isNetwork: false, driverName: "Generic / Text Only" },
                ];
            }
            const psCommand = `powershell.exe -NoProfile -Command "Get-CimInstance Win32_Printer | Select-Object Name, Default, Network, DriverName | ConvertTo-Json"`;
            const { stdout } = await execAsync(psCommand);
            if (!stdout || stdout.trim() === "") {
                return [];
            }
            const parsed = JSON.parse(stdout);
            const list = Array.isArray(parsed) ? parsed : [parsed];
            const printers = list.map((item) => ({
                name: item.Name || "Unknown Printer",
                isDefault: Boolean(item.Default),
                isNetwork: Boolean(item.Network),
                driverName: item.DriverName || "Generic",
            }));
            // Sync into SQLite printers table
            this.syncWithDatabase(printers);
            return printers;
        }
        catch (err) {
            console.warn("Could not query Windows printers:", err);
            return [];
        }
    }
    /**
     * Saves or updates detected printers in SQLite database.
     */
    static syncWithDatabase(printers) {
        const db = getDatabase();
        const insertOrUpdate = db.prepare(`
      INSERT INTO printers (printer_name, display_name, is_default, status)
      VALUES (@name, @name, @isDefault, 'idle')
      ON CONFLICT(printer_name) DO UPDATE SET
        is_default = excluded.is_default
    `);
        for (const p of printers) {
            insertOrUpdate.run({
                name: p.name,
                isDefault: p.isDefault ? 1 : 0,
            });
        }
    }
    static async getDefaultPrinterName() {
        const printers = await this.getInstalledPrinters();
        const def = printers.find((p) => p.isDefault);
        return def ? def.name : printers[0]?.name || "Microsoft Print to PDF";
    }
}
//# sourceMappingURL=printerDiscovery.js.map