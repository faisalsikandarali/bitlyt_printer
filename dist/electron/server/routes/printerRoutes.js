import { PrinterDiscoveryService } from "../services/printerDiscovery.js";
import { PrinterSpoolerService } from "../services/printerSpooler.js";
export const printerRoutes = async (app) => {
    // GET /api/printers - List all installed Windows printers
    app.get("/api/printers", async () => {
        const printers = await PrinterDiscoveryService.getInstalledPrinters();
        const defaultPrinter = await PrinterDiscoveryService.getDefaultPrinterName();
        return {
            success: true,
            count: printers.length,
            defaultPrinter,
            printers,
        };
    });
    // POST /api/jobs/:id/print - Dispatches job to local printer spooler
    app.post("/api/jobs/:id/print", async (request, reply) => {
        try {
            const { id } = request.params;
            const body = (request.body || {});
            const result = await PrinterSpoolerService.printJob(Number(id), body.printerName, {
                copies: body.copies,
            });
            return result;
        }
        catch (err) {
            reply.status(500);
            return { success: false, error: err.message };
        }
    });
    // POST /api/jobs/:id/retry - Retries printing in case of paper jam or printer error
    app.post("/api/jobs/:id/retry", async (request, reply) => {
        try {
            const { id } = request.params;
            const body = (request.body || {});
            const result = await PrinterSpoolerService.retryJob(Number(id), body.alternatePrinterName);
            return result;
        }
        catch (err) {
            reply.status(500);
            return { success: false, error: err.message };
        }
    });
};
//# sourceMappingURL=printerRoutes.js.map