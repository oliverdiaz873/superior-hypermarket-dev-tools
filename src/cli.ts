#!/usr/bin/env node
import { buildWorkspaceConfig, resolveWorkspaceRoot } from "./config.js";
import { runUp } from "./commands/up.js";
import { runDown } from "./commands/down.js";
import { runStatus } from "./commands/status.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] ?? "status";

  try {
    const workspaceRoot = resolveWorkspaceRoot(args[1]);
    const config = buildWorkspaceConfig(workspaceRoot);

    switch (command) {
      case "up":
        process.exitCode = await runUp(config);
        break;
      case "down":
        process.exitCode = await runDown(config);
        break;
      case "status":
        process.exitCode = await runStatus(config);
        break;
      default:
        console.error(`Comando inválido: ${command}`);
        console.error("Uso: dev up | dev down | dev status");
        process.exitCode = 1;
        break;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  }
}

main();
