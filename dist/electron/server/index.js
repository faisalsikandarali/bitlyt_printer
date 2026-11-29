import { createServer } from "./app.js";
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "0.0.0.0"; // Bind to all local interfaces
async function start() {
    const app = createServer();
    try {
        const address = await app.listen({ port: PORT, host: HOST });
        console.log(`\n=================================================`);
        console.log(`🖨️  BitLyt Print Local Server Running!`);
        console.log(`📡 Local Access : http://127.0.0.1:${PORT}`);
        console.log(`🌐 Network Bound: ${address}`);
        console.log(`=================================================\n`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=index.js.map