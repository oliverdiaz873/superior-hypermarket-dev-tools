import fs from "node:fs";
import { WorkspaceConfig } from "../config.js";
import { ProcessManager } from "../process-manager.js";

export async function runDown(config: WorkspaceConfig): Promise<number> {
  const statePath = `${config.root}/.dev-tools-state.json`;
  const manager = new ProcessManager(config.root);
  const processes = manager.list();

  if (!fs.existsSync(statePath) || processes.length === 0) {
    console.log("No managed Hypermarket processes are running.");
    return 0;
  }

  for (const item of processes) {
    console.log(`Stopping ${item.service.label} (${item.pid})`);
    item.child.kill("SIGINT");
    await new Promise((resolve) => setTimeout(resolve, 800));
  }

  await manager.shutdownGracefully();
  console.log("Development environment stopped.");
  return 0;
}
