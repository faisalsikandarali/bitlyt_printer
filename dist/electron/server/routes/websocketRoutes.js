import { WebSocketService } from "../services/websocket.js";
export const websocketRoutes = async (app) => {
    app.get("/ws/queue", { websocket: true }, (socket) => {
        WebSocketService.addClient(socket);
    });
};
//# sourceMappingURL=websocketRoutes.js.map