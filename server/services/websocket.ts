import { WebSocket } from "ws";

export interface WebSocketMessage {
  event: "job:new" | "job:updated" | "printer:status";
  payload: Record<string, unknown>;
  timestamp: string;
}

export class WebSocketService {
  private static clients: Set<WebSocket> = new Set();

  /**
   * Registers a new connected WebSocket client (e.g. Desktop Control Center).
   */
  static addClient(socket: WebSocket): void {
    this.clients.add(socket);

    socket.on("close", () => {
      this.clients.delete(socket);
    });

    socket.on("error", (err) => {
      console.warn("WebSocket client error:", err);
      this.clients.delete(socket);
    });

    // Send welcome handshake
    socket.send(
      JSON.stringify({
        event: "connection:ready",
        payload: { message: "BitLyt WebSocket Queue Connected" },
        timestamp: new Date().toISOString(),
      })
    );
  }

  /**
   * Broadcasts a JSON message to all connected desktop / operator clients.
   */
  static broadcast(event: WebSocketMessage["event"], payload: Record<string, unknown>): void {
    const message: WebSocketMessage = {
      event,
      payload,
      timestamp: new Date().toISOString(),
    };

    const data = JSON.stringify(message);

    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(data);
        } catch (err) {
          console.warn("Failed to send to client:", err);
          this.clients.delete(client);
        }
      }
    }
  }

  static getActiveClientsCount(): number {
    return this.clients.size;
  }
}
