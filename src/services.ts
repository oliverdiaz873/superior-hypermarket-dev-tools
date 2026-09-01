import { ServiceDefinition, WorkspaceConfig } from "./config.js";
import { waitForHttp, waitForPort, checkMongoDb } from "./health-check.js";
import { ProcessManager } from "./process-manager.js";

export async function ensureServiceReady(
  service: ServiceDefinition,
  manager: ProcessManager,
  timeoutMs = 45_000,
): Promise<boolean> {
  if (service.name === "mongodb") {
    return checkMongoDb(timeoutMs);
  }

  if (service.healthUrl) {
    return waitForHttp(service.healthUrl, timeoutMs, 1_000);
  }

  return waitForPort(service.port, timeoutMs, 1_000);
}

export async function startMissingServices(config: WorkspaceConfig, manager: ProcessManager): Promise<void> {
  for (const service of Object.values(config.services)) {
    if (service.name === "mongodb") {
      const managed = manager.get(service.name);
      if (managed) {
        continue;
      }

      const portOpen = await fetch("http://localhost:27017").then(() => true).catch(() => false);
      if (!portOpen) {
        await manager.start(service);
      }
      continue;
    }

    const managed = manager.get(service.name);
    if (managed) {
      continue;
    }

    const portOpen = await fetch(service.healthUrl ?? `http://localhost:${service.port}`, {
      method: "GET",
      signal: AbortSignal.timeout(1_500),
    }).then(() => true).catch(() => false);

    if (!portOpen) {
      await manager.start(service);
    }
  }
}

export async function maybeStartService(service: ServiceDefinition, manager: ProcessManager): Promise<boolean> {
  if (manager.get(service.name)) {
    return true;
  }

  const portOpen = await fetch(service.healthUrl ?? `http://localhost:${service.port}`, {
    method: "GET",
    signal: AbortSignal.timeout(1_500),
  }).then(() => true).catch(() => false);

  if (portOpen) {
    return true;
  }

  await manager.start(service);
  return true;
}
