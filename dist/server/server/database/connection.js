import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
let dbInstance = null;
export function getDatabase() {
    if (dbInstance) {
        return dbInstance;
    }
    // Define paths
    const baseStorageDir = path.resolve(process.cwd(), "storage");
    const dbDir = path.join(baseStorageDir, "database");
    const jobsDir = path.join(baseStorageDir, "jobs");
    const backupsDir = path.join(baseStorageDir, "backups");
    // Ensure directories exist
    [dbDir, jobsDir, backupsDir].forEach((dir) => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    });
    const dbPath = path.join(dbDir, "bitlyt.sqlite");
    const db = new Database(dbPath);
    // High-performance concurrency settings (WAL mode)
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    db.pragma("synchronous = NORMAL");
    // Execute Schema DDL
    const schemaPath = path.resolve(process.cwd(), "server/database/schema.sql");
    if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, "utf-8");
        db.exec(schemaSql);
    }
    // Seed default settings row if not present
    const rowCount = db.prepare("SELECT COUNT(*) as count FROM shop_settings").get();
    if (rowCount.count === 0) {
        db.prepare(`
      INSERT INTO shop_settings (
        id, shop_name, phone, rate_a4_bw, rate_a4_color, rate_legal_bw, rate_legal_color, rate_a3_bw, rate_a3_color, duplex_discount_percent
      ) VALUES (
        1, 'BitLyt Print Shop', '0300-1234567', 5.0, 20.0, 7.0, 25.0, 15.0, 40.0, 10.0
      )
    `).run();
    }
    dbInstance = db;
    return dbInstance;
}
//# sourceMappingURL=connection.js.map