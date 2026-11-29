export interface HealthResponse {
  status: "ok" | "error";
  service: string;
  version: string;
  timestamp: string;
  uptime: number;
}

export interface ServerConfig {
  port: number;
  host: string;
}
