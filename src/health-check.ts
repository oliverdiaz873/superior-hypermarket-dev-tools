import http from "node:http";
import net from "node:net";

export type HealthStatus = "running" | "stopped" | "starting" | "unhealthy";

export async function waitForHttp(url: string, timeoutMs = 45_000, intervalMs = 1_000): Promise<boolean> {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    try {
      const reachable = await fetch(url, { signal: AbortSignal.timeout(2_500) });
      if (reachable.ok || reachable.status < 500) {
        return true;
      }
    } catch {
      // retry
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  return false;
}

export async function waitForPort(port: number, timeoutMs = 45_000, intervalMs = 1_000): Promise<boolean> {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    const available = await isPortOpen(port);
    if (available) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  return false;
}

export async function isPortOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 700;

    socket.setTimeout(timeout);
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.on("error", () => {
      resolve(false);
    });
    socket.connect(port, "127.0.0.1");
  });
}

export async function checkMongoDb(timeoutMs = 25_000): Promise<boolean> {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch("http://localhost:3000/api/health", { signal: AbortSignal.timeout(2_000) });
      if (response.ok) {
        return true;
      }
    } catch {
      // MongoDB local state is approximated via the API health while the backend is running.
    }

    const portOpen = await isPortOpen(27017);
    if (portOpen) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }

  return false;
}

export function getPortStatus(port: number): Promise<HealthStatus> {
  return isPortOpen(port).then((open) => (open ? "running" : "stopped"));
}
