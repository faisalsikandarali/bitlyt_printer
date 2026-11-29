import { getDatabase } from "../connection.js";

export interface TodayStats {
  date: string;
  totalJobs: number;
  completedJobs: number;
  totalPrints: number;
  cashCollected: number;
  digitalCollected: number;
  unpaidAmount: number;
  grossRevenue: number;
}

export interface DailyClosingRecord {
  id: number;
  closing_date: string;
  total_jobs: number;
  total_bw_pages: number;
  total_color_pages: number;
  cash_collected: number;
  digital_collected: number;
  discounts_given: number;
  net_revenue: number;
  closed_at: string;
}

export class PosRepository {
  /**
   * Calculates live revenue and print volumes for today's operational day.
   */
  static getTodayStats(): TodayStats {
    const db = getDatabase();
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    const jobs = db.prepare(`
      SELECT * FROM print_jobs
      WHERE date(created_at) = date(?)
    `).all(today) as any[];

    let completedJobs = 0;
    let totalPrints = 0;
    let cashCollected = 0;
    let digitalCollected = 0;
    let unpaidAmount = 0;

    for (const job of jobs) {
      totalPrints += job.total_pages || 0;

      if (job.job_status === "completed" || job.job_status === "printed") {
        completedJobs++;
      }

      if (job.payment_status === "paid") {
        if (job.payment_method === "cash") {
          cashCollected += job.total_amount;
        } else {
          digitalCollected += job.total_amount;
        }
      } else if (job.job_status !== "rejected") {
        unpaidAmount += job.total_amount;
      }
    }

    return {
      date: today,
      totalJobs: jobs.length,
      completedJobs,
      totalPrints,
      cashCollected: Math.round(cashCollected * 100) / 100,
      digitalCollected: Math.round(digitalCollected * 100) / 100,
      unpaidAmount: Math.round(unpaidAmount * 100) / 100,
      grossRevenue: Math.round((cashCollected + digitalCollected) * 100) / 100,
    };
  }

  /**
   * Records payment for a print job.
   */
  static markJobPayment(
    jobId: number,
    paymentMethod: "cash" | "easypaisa" | "jazzcash",
    status: "paid" | "unpaid" = "paid"
  ): boolean {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE print_jobs SET
        payment_method = ?,
        payment_status = ?
      WHERE id = ?
    `);
    const res = stmt.run(paymentMethod, status, jobId);
    return res.changes > 0;
  }

  /**
   * Finalizes daily closing register into daily_closing table.
   */
  static executeDailyClosing(): DailyClosingRecord {
    const db = getDatabase();
    const stats = this.getTodayStats();

    const insert = db.prepare(`
      INSERT INTO daily_closing (
        closing_date, total_jobs, total_bw_pages, total_color_pages, cash_collected, digital_collected, discounts_given, net_revenue
      ) VALUES (
        @closing_date, @total_jobs, @total_bw, @total_color, @cash, @digital, 0, @net
      )
      ON CONFLICT(closing_date) DO UPDATE SET
        total_jobs = excluded.total_jobs,
        cash_collected = excluded.cash_collected,
        digital_collected = excluded.digital_collected,
        net_revenue = excluded.net_revenue,
        closed_at = CURRENT_TIMESTAMP
    `);

    insert.run({
      closing_date: stats.date,
      total_jobs: stats.totalJobs,
      total_bw: stats.totalPrints, // Simplified for daily register
      total_color: 0,
      cash: stats.cashCollected,
      digital: stats.digitalCollected,
      net: stats.grossRevenue,
    });

    return db.prepare("SELECT * FROM daily_closing WHERE closing_date = ?").get(stats.date) as DailyClosingRecord;
  }
}
