/**
 * BitLyt Print — Key Pool Generator
 * Run this ONCE on developer machine to pre-generate 1000 activation keys.
 *
 * Usage:
 *   node dist/server/generate-keys.js
 *   OR
 *   npx ts-node server/generate-keys.ts
 */
import { LicensingService } from "./services/licensing.js";
import path from "path";
const COUNT = 1000;
const STORAGE_DIR = path.resolve(process.cwd(), "storage");
const KEY_POOL_FILE = path.join(STORAGE_DIR, "key_pool.json");
console.log("╔═══════════════════════════════════════════╗");
console.log("║  BitLyt Print — License Key Pool Generator ║");
console.log("╚═══════════════════════════════════════════╝\n");
LicensingService.generateKeyPool(COUNT);
console.log(`\n📊 Pool Stats:`, LicensingService.getPoolStats());
console.log(`\n📋 All keys saved to: ${KEY_POOL_FILE}`);
console.log(`\n💡 TIP: Keep key_pool.json PRIVATE — it is your master key database.`);
console.log(`    Give ONE key per customer. Each key locks to one PC.`);
console.log(`\n📱 Customer contacts you on WhatsApp → you give them one key from the pool.`);
//# sourceMappingURL=generate-keys.js.map