import { WebSocket } from "ws";
export class WebSocketService {
    static clients = new Set();
    /**
     * Registers a new connected WebSocket client (e.g. Desktop Control Center).
     */
    static addClient(socket) {
        this.clients.add(socket);
        socket.on("close", () => {
            this.clients.delete(socket);
        });
        socket.on("error", (err) => {
            console.warn("WebSocket client error:", err);
            this.clients.delete(socket);
        });
        // Send welcome handshake
        socket.send(JSON.stringify({
            event: "connection:ready",
            payload: { message: "BitLyt WebSocket Queue Connected" },
            timestamp: new Date().toISOString(),
        }));
    }
    /**
     * Broadcasts a JSON message to all connected desktop / operator clients.
     */
    static broadcast(event, payload) {
        const message = {
            event,
            payload,
            timestamp: new Date().toISOString(),
        };
        const data = JSON.stringify(message);
        for (const client of this.clients) {
            if (client.readyState === WebSocket.OPEN) {
                try {
                    client.send(data);
                }
                catch (err) {
                    console.warn("Failed to send to client:", err);
                    this.clients.delete(client);
                }
            }
        }
    }
    static getActiveClientsCount() {
        return this.clients.size;
    }
}
//# sourceMappingURL=websocket.js.map