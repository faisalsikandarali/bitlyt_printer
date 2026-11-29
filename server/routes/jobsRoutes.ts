import { FastifyPluginAsync } from "fastify";
import { JobsRepository, PrintJob } from "../database/repositories/jobsRepo.js";
import { SettingsRepository } from "../database/repositories/settingsRepo.js";
import { PricingEngine } from "../../shared/pricingEngine.js";
import { WebSocketService } from "../services/websocket.js";

interface SubmitOrderFile {
  originalFilename: string;
  storedPath: string;
  processedPath?: string;
  fileType: "pdf" | "image" | "docx";
  pageCount: number;
  selectedPageCount?: number;
  pageRange?: string;
  fileSizeBytes: number;
}

interface SubmitOrderBody {
  batchId: string;
  customerPhone?: string;
  colorMode: "bw" | "color";
  paperSize: "A4" | "Legal" | "A3";
  copies: number;
  isDuplex?: boolean;
  paymentMethod?: "cash" | "easypaisa" | "jazzcash";
  isInstant?: boolean;
  files: SubmitOrderFile[];
}

export const jobsRoutes: FastifyPluginAsync = async (app) => {
  // POST /api/jobs/submit - Customer submits uploaded batch to print queue
  app.post("/api/jobs/submit", async (request, reply) => {
    try {
      const body = request.body as SubmitOrderBody;
      const { customerPhone, colorMode = "bw", paperSize = "A4", copies = 1, isDuplex = false, paymentMethod = "cash", isInstant = false, files } = body;

      if (!files || files.length === 0) {
        reply.status(400);
        return { success: false, error: "At least one file is required to submit order" };
      }

      // Fetch active shop rates
      const shopSettings = SettingsRepository.getSettings();

      // Calculate verified billing via PricingEngine
      const pricing = PricingEngine.calculate({
        items: files.map((f) => ({
          pageCount: f.pageCount,
          selectedPageCount: f.selectedPageCount,
        })),
        copies,
        colorMode,
        paperSize,
        isDuplex,
        rates: shopSettings,
      });

      // Create Master Job in SQLite
      const job = JobsRepository.createJob({
        customer_phone: customerPhone,
        total_files: files.length,
        total_pages: pricing.totalPrintSides,
        total_amount: pricing.totalAmount,
        payment_method: paymentMethod,
      });

      // Save each file record
      for (const file of files) {
        JobsRepository.addJobFile({
          job_id: job.id,
          original_filename: file.originalFilename,
          stored_path: file.storedPath,
          processed_path: file.processedPath,
          file_type: file.fileType,
          page_count: file.selectedPageCount !== undefined ? file.selectedPageCount : file.pageCount,
          file_size_bytes: file.fileSizeBytes,
        });
      }

      let autoSpoolResult: any = null;
      if (isInstant) {
        // Automatically dispatch directly to default printer without manual shopkeeper approval
        try {
          const { PrinterSpoolerService } = await import("../services/printerSpooler.js");
          autoSpoolResult = await PrinterSpoolerService.printJob(job.id, undefined, { copies });
        } catch (spoolErr) {
          console.warn("Instant auto-spool error:", spoolErr);
        }
      }

      // Broadcast new job event to connected desktop apps
      WebSocketService.broadcast("job:new", {
        job: { ...job, is_instant: isInstant },
        pricing,
        files,
        isInstant,
        autoSpoolResult,
      });

      return {
        success: true,
        token: job.job_token,
        jobId: job.id,
        job,
        pricing,
        message: `Order #${job.job_token} received successfully!`,
      };
    } catch (err) {
      reply.status(500);
      return { success: false, error: (err as Error).message };
    }
  });

  // GET all jobs or filter by status
  app.get("/api/jobs", async (request) => {
    const query = request.query as { status?: string };
    const jobs = JobsRepository.getJobsByStatus(query.status);
    return { success: true, count: jobs.length, jobs };
  });

  // GET job by id
  app.get("/api/jobs/id/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = JobsRepository.getJobById(Number(id));
    if (!job) {
      reply.status(404);
      return { success: false, error: "Job not found" };
    }
    const files = JobsRepository.getJobFiles(job.id);
    return { success: true, job, files };
  });

  // GET job by token (#A-01)
  app.get("/api/jobs/:token", async (request, reply) => {
    const { token } = request.params as { token: string };
    const job = JobsRepository.getJobByToken(token);
    if (!job) {
      reply.status(404);
      return { success: false, error: "Job not found" };
    }
    const files = JobsRepository.getJobFiles(job.id);
    return { success: true, job, files };
  });

  // UPDATE job status (e.g. approve, print, complete, reject)
  app.patch("/api/jobs/:id/status", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { status: PrintJob["job_status"]; operator_notes?: string };

    const updated = JobsRepository.updateJobStatus(Number(id), body.status, body.operator_notes);
    if (!updated) {
      reply.status(404);
      return { success: false, error: "Job not found or update failed" };
    }

    // Broadcast status change
    WebSocketService.broadcast("job:updated", {
      id: Number(id),
      status: body.status,
      operator_notes: body.operator_notes,
    });

    return { success: true, message: `Job #${id} status updated to ${body.status}` };
  });
};
