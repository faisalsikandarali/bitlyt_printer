import { FastifyPluginAsync } from "fastify";
import { WebSocketService } from "../services/websocket.js";

export const websocketRoutes: FastifyPluginAsync = async (app) => {
  app.get("/ws/queue", { websocket: true }, (socket: any) => {
    WebSocketService.addClient(socket);
  });
};
