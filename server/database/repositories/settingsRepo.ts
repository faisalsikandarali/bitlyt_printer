import { getDatabase } from "../connection.js";

export interface ShopSettings {
  id: number;
  shop_name: string;
  phone: string;
  rate_a4_bw: number;
  rate_a4_color: number;
  rate_legal_bw: number;
  rate_legal_color: number;
  rate_a3_bw: number;
  rate_a3_color: number;
  duplex_discount_percent: number;
  auto_print_enabled: number;
  auto_purge_hours: number;
  created_at: string;
  updated_at: string;
}

export class SettingsRepository {
  static getSettings(): ShopSettings {
    const db = getDatabase();
    return db.prepare("SELECT * FROM shop_settings WHERE id = 1").get() as ShopSettings;
  }

  static updateSettings(data: Partial<ShopSettings>): ShopSettings {
    const db = getDatabase();
    const current = this.getSettings();

    const updated = {
      ...current,
      ...data,
      updated_at: new Date().toISOString(),
    };

    const stmt = db.prepare(`
      UPDATE shop_settings SET
        shop_name = @shop_name,
        phone = @phone,
        rate_a4_bw = @rate_a4_bw,
        rate_a4_color = @rate_a4_color,
        rate_legal_bw = @rate_legal_bw,
        rate_legal_color = @rate_legal_color,
        rate_a3_bw = @rate_a3_bw,
        rate_a3_color = @rate_a3_color,
        duplex_discount_percent = @duplex_discount_percent,
        auto_print_enabled = @auto_print_enabled,
        auto_purge_hours = @auto_purge_hours,
        updated_at = @updated_at
      WHERE id = 1
    `);

    stmt.run(updated);
    return this.getSettings();
  }
}
