import { PosRepository } from "../database/repositories/posRepo.js";
import { JobsRepository } from "../database/repositories/jobsRepo.js";
import { SettingsRepository } from "../database/repositories/settingsRepo.js";
export const posRoutes = async (app) => {
    // GET /api/pos/today - Live metrics for today
    app.get("/api/pos/today", async () => {
        const stats = PosRepository.getTodayStats();
        return { success: true, stats };
    });
    // POST /api/pos/pay/:id - Mark job as paid
    app.post("/api/pos/pay/:id", async (request, reply) => {
        const { id } = request.params;
        const body = (request.body || {});
        const success = PosRepository.markJobPayment(Number(id), body.paymentMethod || "cash", "paid");
        if (!success) {
            reply.status(404);
            return { success: false, error: "Job not found" };
        }
        return { success: true, message: `Payment recorded for Job #${id}` };
    });
    // POST /api/pos/close - Execute daily closing
    app.post("/api/pos/close", async () => {
        const closing = PosRepository.executeDailyClosing();
        return {
            success: true,
            closing,
            message: `Daily closing register locked for ${closing.closing_date}`,
        };
    });
    // GET /api/pos/close - Convenience GET endpoint for closing
    app.get("/api/pos/close", async () => {
        const closing = PosRepository.executeDailyClosing();
        return {
            success: true,
            closing,
            message: `Daily closing register locked for ${closing.closing_date}`,
        };
    });
    // GET /api/pos/closing-slip - Printable thermal closing receipt
    app.get("/api/pos/closing-slip", async (request, reply) => {
        const stats = PosRepository.getTodayStats();
        const settings = SettingsRepository.getSettings();
        const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Daily Closing Slip</title>
  <style>
    body { font-family: 'Courier New', monospace; width: 300px; margin: 0 auto; padding: 20px 10px; font-size: 13px; line-height: 1.4; color: #000; }
    .text-center { text-align: center; }
    .dashed-line { border-bottom: 1px dashed #000; margin: 10px 0; }
    .row { display: flex; justify-content: space-between; }
    .bold { font-weight: bold; }
    .title { font-size: 16px; font-weight: bold; }
    @media print { body { width: 100%; padding: 0; } button { display: none; } }
  </style>
</head>
<body>
  <div class="text-center">
    <div class="title">${settings.shop_name}</div>
    <div>DAILY CLOSING REGISTER</div>
    <div>Date: ${stats.date}</div>
  </div>
  <div class="dashed-line"></div>
  <div class="row"><span>Total Orders:</span> <span class="bold">${stats.totalJobs}</span></div>
  <div class="row"><span>Completed Jobs:</span> <span class="bold">${stats.completedJobs}</span></div>
  <div class="row"><span>Total Printed Pages:</span> <span class="bold">${stats.totalPrints}</span></div>
  <div class="dashed-line"></div>
  <div class="row"><span>Cash in Drawer:</span> <span class="bold">Rs. ${stats.cashCollected.toFixed(2)}</span></div>
  <div class="row"><span>Digital (Jazz/Easy):</span> <span class="bold">Rs. ${stats.digitalCollected.toFixed(2)}</span></div>
  <div class="row"><span>Pending / Unpaid:</span> <span>Rs. ${stats.unpaidAmount.toFixed(2)}</span></div>
  <div class="dashed-line"></div>
  <div class="row bold" style="font-size: 15px;">
    <span>TOTAL REVENUE:</span>
    <span>Rs. ${stats.grossRevenue.toFixed(2)}</span>
  </div>
  <div class="dashed-line"></div>
  <div class="text-center" style="font-size: 11px; margin-top: 15px;">
    BitLyt Print POS &copy; 2026<br>
    Register Closed at ${new Date().toLocaleTimeString()}
  </div>
  <div style="text-align: center; margin-top: 20px;">
    <button onclick="window.print()" style="padding: 8px 16px; font-weight: bold; cursor: pointer;">Print Closing Slip</button>
  </div>
</body>
</html>`;
        reply.type("text/html");
        return html;
    });
    // GET /api/pos/receipt/:id - Printable customer thermal receipt
    app.get("/api/pos/receipt/:id", async (request, reply) => {
        const { id } = request.params;
        const job = JobsRepository.getJobsByStatus().find((j) => j.id === Number(id));
        if (!job) {
            reply.status(404);
            return "Job not found";
        }
        const settings = SettingsRepository.getSettings();
        const files = JobsRepository.getJobFiles(job.id);
        const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt ${job.job_token}</title>
  <style>
    body { font-family: 'Courier New', monospace; width: 280px; margin: 0 auto; padding: 15px 5px; font-size: 13px; line-height: 1.4; }
    .text-center { text-align: center; }
    .dashed-line { border-bottom: 1px dashed #000; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; }
    .token { font-size: 26px; font-weight: bold; }
    @media print { body { width: 100%; padding: 0; } button { display: none; } }
  </style>
</head>
<body>
  <div class="text-center">
    <div style="font-weight: bold; font-size: 15px;">${settings.shop_name}</div>
    <div class="token">${job.job_token}</div>
    <div>${job.created_at}</div>
  </div>
  <div class="dashed-line"></div>
  <div class="row"><span>Total Files:</span> <span>${job.total_files}</span></div>
  <div class="row"><span>Total Prints:</span> <span>${job.total_pages}</span></div>
  <div class="row"><span>Payment:</span> <span>${job.payment_method.toUpperCase()} (${job.payment_status.toUpperCase()})</span></div>
  <div class="dashed-line"></div>
  <div class="row" style="font-weight: bold; font-size: 16px;">
    <span>TOTAL:</span>
    <span>Rs. ${job.total_amount.toFixed(2)}</span>
  </div>
  <div class="dashed-line"></div>
  <div class="text-center" style="font-size: 11px;">Thank You for Printing with Us!</div>
  <div style="text-align: center; margin-top: 15px;">
    <button onclick="window.print()" style="padding: 6px 14px; font-weight: bold; cursor: pointer;">Print Receipt</button>
  </div>
</body>
</html>`;
        reply.type("text/html");
        return html;
    });
};
//# sourceMappingURL=posRoutes.js.map