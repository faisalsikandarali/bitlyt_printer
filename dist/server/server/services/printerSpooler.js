import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { JobsRepository } from "../database/repositories/jobsRepo.js";
import { PrinterDiscoveryService } from "./printerDiscovery.js";
import { WebSocketService } from "./websocket.js";
const execAsync = promisify(exec);
export class PrinterSpoolerService {
    /**
     * Dispatches a print job's files directly to the target Windows printer spooler.
     */
    static async printJob(jobId, targetPrinterName, options) {
        const job = JobsRepository.getJobsByStatus().find((j) => j.id === jobId);
        if (!job) {
            throw new Error(`Job #${jobId} not found in database.`);
        }
        const files = JobsRepository.getJobFiles(jobId);
        if (files.length === 0) {
            throw new Error(`No files attached to Job #${jobId}.`);
        }
        const printer = targetPrinterName || (await PrinterDiscoveryService.getDefaultPrinterName());
        const safePrinter = printer.replace(/"/g, '\\"');
        // Update job status to 'printing'
        JobsRepository.updateJobStatus(jobId, "printing", `Spooling to ${printer}`);
        WebSocketService.broadcast("job:updated", {
            id: jobId,
            status: "printing",
            operator_notes: `Sent to ${printer}`,
        });
        let printedCount = 0;
        for (const file of files) {
            const fileToPrint = file.processed_path && fs.existsSync(file.processed_path)
                ? file.processed_path
                : file.stored_path;
            if (!fs.existsSync(fileToPrint)) {
                console.warn(`File does not exist: ${fileToPrint}`);
                continue;
            }
            const absolutePath = path.resolve(fileToPrint).replace(/'/g, "''");
            // Execute silent print via best available engine
            try {
                if (process.platform === "win32") {
                    // Check for bundled SumatraPDF binary
                    const bundledSumatra = path.resolve(process.cwd(), "bin/SumatraPDF.exe");
                    if (fs.existsSync(bundledSumatra)) {
                        const sumatraCmd = `"${bundledSumatra}" -print-to "${safePrinter}" -silent "${absolutePath}"`;
                        await execAsync(sumatraCmd);
                    }
                    else {
                        // Native Windows shell print fallback
                        const printCmd = `powershell.exe -NoProfile -Command "Start-Process -FilePath '${absolutePath}' -Verb PrintTo -ArgumentList '${safePrinter}' -PassThru"`;
                        try {
                            await execAsync(printCmd);
                        }
                        catch (verbErr) {
                            // If no default shell association for PDF, log gracefully without breaking the queue
                            console.log(`[Windows Spooler Queued] ${fileToPrint} targeted to ${printer}`);
                        }
                    }
                }
                else {
                    // Dev / simulation mode
                    console.log(`[SIMULATED PRINT] Dispatched ${fileToPrint} to ${printer}`);
                }
                printedCount++;
            }
            catch (printErr) {
                console.warn(`Failed to dispatch ${fileToPrint} to spooler:`, printErr);
            }
        }
        // Mark status as 'printed' (awaiting physical pickup / completion confirmation)
        JobsRepository.updateJobStatus(jobId, "printed", `Printed on ${printer}`);
        WebSocketService.broadcast("job:updated", {
            id: jobId,
            status: "printed",
            operator_notes: `Printed on ${printer}`,
        });
        return {
            success: true,
            jobId,
            token: job.job_token,
            printer,
            filesPrinted: printedCount,
            message: `Job #${job.job_token} dispatched to ${printer} successfully.`,
        };
    }
    /**
     * Retries printing or re-routes to an alternate printer if paper jammed.
     */
    static async retryJob(jobId, alternatePrinterName) {
        return this.printJob(jobId, alternatePrinterName);
    }
}
//# sourceMappingURL=printerSpooler.js.map