import os from "os";

export interface NetworkInterfaceInfo {
  name: string;
  ip: string;
  mac: string;
  isWifi: boolean;
}

export class NetworkService {
  /**
   * Scans all network interfaces and returns the best primary local IPv4 address.
   * Priority: Wi-Fi / WLAN adapters > Ethernet > fallback to 127.0.0.1
   */
  static getPrimaryLocalIp(): string {
    const interfaces = os.networkInterfaces();
    let fallbackIp: string | null = null;
    let wifiIp: string | null = null;

    for (const [name, addrs] of Object.entries(interfaces)) {
      if (!addrs) continue;

      for (const addr of addrs) {
        // Skip internal (127.0.0.1) and non-IPv4 addresses
        if (addr.internal || addr.family !== "IPv4") {
          continue;
        }

        const lowerName = name.toLowerCase();
        const isWifi = lowerName.includes("wi-fi") || lowerName.includes("wlan") || lowerName.includes("wireless");

        if (isWifi && !wifiIp) {
          wifiIp = addr.address;
        } else if (!fallbackIp) {
          fallbackIp = addr.address;
        }
      }
    }

    return wifiIp || fallbackIp || "127.0.0.1";
  }

  /**
   * Returns list of all available active network interfaces for debugging / selection.
   */
  static getAllInterfaces(): NetworkInterfaceInfo[] {
    const interfaces = os.networkInterfaces();
    const result: NetworkInterfaceInfo[] = [];

    for (const [name, addrs] of Object.entries(interfaces)) {
      if (!addrs) continue;
      for (const addr of addrs) {
        if (!addr.internal && addr.family === "IPv4") {
          const lowerName = name.toLowerCase();
          result.push({
            name,
            ip: addr.address,
            mac: addr.mac,
            isWifi: lowerName.includes("wi-fi") || lowerName.includes("wlan") || lowerName.includes("wireless"),
          });
        }
      }
    }

    return result;
  }
}
