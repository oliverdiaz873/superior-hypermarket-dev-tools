import fs from "node:fs";
import path from "node:path";

export type ServiceName = "mongodb" | "api" | "next" | "angular" | "dashboard";

export interface ServiceDefinition {
  name: ServiceName;
  label: string;
  cwd: string;
  command: string;
  args: string[];
  port: number;
  healthUrl?: string;
  startupMessage?: string;
  logFile: string;
  managed: boolean;
}

export interface WorkspaceConfig {
  root: string;
  services: Record<ServiceName, ServiceDefinition>;
}

export function resolveWorkspaceRoot(inputRoot?: string): string {
  if (inputRoot) {
    return path.resolve(inputRoot);
  }

  const fromEnv = process.env.SUPERIOR_HYPERMARKET_ROOT;
  if (fromEnv) {
    return path.resolve(fromEnv);
  }

  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), ".."),
    path.resolve(process.cwd(), "..", ".."),
  ];

  for (const candidate of candidates) {
    const dirs = [
      "superior-hypermarket-api",
      "superior-hypermarket-storefront-next",
      "superior-hypermarket-storefront-angular",
      "superior-hypermarket-dashboard",
      "superior-hypermarket-e2e",
    ];

    const found = dirs.every((dir) => fs.existsSync(path.join(candidate, dir)));
    if (found) {
      return candidate;
    }
  }

  throw new Error(
    "No se pudo localizar la raíz del ecosistema Hypermarket. Asegúrate de ejecutar la herramienta dentro o junto a los repositorios.",
  );
}

export function normalizeRoot(root: string): string {
  return path.win32.normalize(root).replace(/\\/g, "/");
}

export function buildWorkspaceConfig(root: string): WorkspaceConfig {
  const normalizedRoot = normalizeRoot(root);
  const apiRoot = path.join(normalizedRoot, "superior-hypermarket-api");
  const nextRoot = path.join(normalizedRoot, "superior-hypermarket-storefront-next");
  const angularRoot = path.join(normalizedRoot, "superior-hypermarket-storefront-angular");
  const dashboardRoot = path.join(normalizedRoot, "superior-hypermarket-dashboard");

  const services: Record<ServiceName, ServiceDefinition> = {
    mongodb: {
      name: "mongodb",
      label: "MongoDB",
      cwd: root,
      command: "mongod.exe",
      args: ["--dbpath", "C:\\data\\db", "--logpath", "C:\\data\\logs\\mongod.log", "--port", "27017", "--bind_ip", "127.0.0.1"],
      port: 27017,
      healthUrl: undefined,
      startupMessage: "MongoDB",
      logFile: path.join(root, "logs", "mongodb.log"),
      managed: true,
    },
    api: {
      name: "api",
      label: "API",
      cwd: apiRoot,
      command: "npm",
      args: ["run", "dev"],
      port: 3000,
      healthUrl: "http://localhost:3000/ready",
      startupMessage: "Server listening",
      logFile: path.join(root, "logs", "api.log"),
      managed: true,
    },
    next: {
      name: "next",
      label: "Next",
      cwd: nextRoot,
      command: "npm",
      args: ["run", "dev"],
      port: 3001,
      healthUrl: "http://localhost:3001",
      startupMessage: "Ready in",
      logFile: path.join(root, "logs", "next.log"),
      managed: true,
    },
    angular: {
      name: "angular",
      label: "Angular",
      cwd: angularRoot,
      command: "npm",
      args: ["start", "--", "--host", "0.0.0.0", "--port", "4200"],
      port: 4200,
      healthUrl: "http://localhost:4200",
      startupMessage: "Compiled successfully",
      logFile: path.join(root, "logs", "angular.log"),
      managed: true,
    },
    dashboard: {
      name: "dashboard",
      label: "Dashboard",
      cwd: dashboardRoot,
      command: "npm",
      args: ["start", "--", "--host", "0.0.0.0", "--port", "4201"],
      port: 4201,
      healthUrl: "http://localhost:4201",
      startupMessage: "Compiled successfully",
      logFile: path.join(root, "logs", "dashboard.log"),
      managed: true,
    },
  };

  const requiredNodes = [
    apiRoot,
    nextRoot,
    angularRoot,
    dashboardRoot,
  ];

  for (const repoRoot of requiredNodes) {
    const target = path.join(repoRoot, "package.json");
    if (!fs.existsSync(target)) {
      throw new Error(`Repositorio faltante o package.json no encontrado: ${target}`);
    }
  }

  return { root: normalizedRoot, services };
}
