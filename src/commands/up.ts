import { WorkspaceConfig } from "../config.js";
import { ensureServiceReady, startMissingServices } from "../services.js";
import { ProcessManager } from "../process-manager.js";

export async function runUp(config: WorkspaceConfig): Promise<number> {
  const manager = new ProcessManager(config.root);

  console.log("Superior Hypermarket Development Environment");
  console.log("");

  for (const [key, service] of Object.entries(config.services)) {
    const existing = manager.get(service.name);
    if (existing) {
      console.log(`✓ ${service.label} ${service.port}`);
      continue;
    }

    console.log(`→ Starting ${service.label}...`);
    const portProbe = await fetch(service.healthUrl ?? `http://localhost:${service.port}`, {
      method: "GET",
      signal: AbortSignal.timeout(1_500),
    }).then(() => true).catch(() => false);

    if (!portProbe) {
      await manager.start(service);
    }

    const ready = await ensureServiceReady(service, manager, 45_000);
    if (!ready) {
      console.error(`✗ ${service.label} failed to become ready`);
      process.exitCode = 1;
      return 1;
    }

    console.log(`✓ ${service.label} ${service.port}`);
  }

  console.log("");
  console.log("Development environment ready.");
  return 0;
}
