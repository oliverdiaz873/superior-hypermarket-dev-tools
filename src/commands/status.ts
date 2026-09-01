import { WorkspaceConfig } from "../config.js";
import { getPortStatus } from "../health-check.js";
import { ProcessManager } from "../process-manager.js";

export async function runStatus(config: WorkspaceConfig): Promise<number> {
  const manager = new ProcessManager(config.root);
  console.log("Service       Port      Status");
  console.log("--------------------------------");

  for (const service of Object.values(config.services)) {
    const managed = manager.get(service.name);
    const running = await getPortStatus(service.port);
    const status =
      managed && running === "running"
        ? "running"
        : managed && running === "stopped"
          ? "stopped"
          : running === "running"
            ? "running"
            : "stopped";

    console.log(`${service.label.padEnd(12)} ${String(service.port).padEnd(8)} ${status}`);
  }

  return 0;
}
