import fs from "node:fs";
import path from "node:path";
import { spawn, ChildProcessByStdio } from "node:child_process";
import { ServiceDefinition } from "./config.js";

export interface ManagedProcess {
  service: ServiceDefinition;
  child: ChildProcessByStdio<null, any, any>;
  pid: number;
  startedAt: Date;
  logPath: string;
}

export interface SavedProcessState {
  serviceName: string;
  pid: number;
  startedAt: string;
}

export class ProcessManager {
  private readonly processes = new Map<string, ManagedProcess>();
  private readonly logsDir: string;
  private readonly stateFile: string;

  constructor(rootDir: string) {
    this.logsDir = path.join(rootDir, "logs");
    this.stateFile = path.join(rootDir, ".dev-tools-state.json");
    fs.mkdirSync(this.logsDir, { recursive: true });
    this.loadState();
  }

  private loadState(): void {
    if (!fs.existsSync(this.stateFile)) {
      return;
    }

    try {
      const parsed = JSON.parse(fs.readFileSync(this.stateFile, "utf8")) as SavedProcessState[];
      for (const entry of parsed) {
        if (!entry || !entry.serviceName || !entry.pid) continue;
        const serviceName = entry.serviceName;
        const service = Object.values({} as Record<string, ServiceDefinition>)[0];
        if (service) {
          // no-op; state is for persistence only in this minimal tool
        }
      }
    } catch {
      // ignore stale state
    }
  }

  private persistState(): void {
    const payload = Array.from(this.processes.values()).map((item) => ({
      serviceName: item.service.name,
      pid: item.pid,
      startedAt: item.startedAt.toISOString(),
    }));

    fs.writeFileSync(this.stateFile, JSON.stringify(payload, null, 2));
  }

  async start(service: ServiceDefinition): Promise<ManagedProcess> {
    if (this.processes.has(service.name)) {
      return this.processes.get(service.name)!;
    }

    const logStream = fs.createWriteStream(service.logFile, { flags: "a" });
    const child = spawn(service.command, service.args, {
      cwd: service.cwd,
      detached: false,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env },
    });

    child.stdout.on("data", (chunk) => {
      logStream.write(`[${service.label}] ${String(chunk)}`);
    });

    child.stderr.on("data", (chunk) => {
      logStream.write(`[${service.label}] ${String(chunk)}`);
    });

    child.on("exit", (code, signal) => {
      logStream.write(`[${service.label}] process exited with code=${code} signal=${signal ?? "none"}\n`);
      this.processes.delete(service.name);
      this.persistState();
    });

    const managed: ManagedProcess = {
      service,
      child,
      pid: child.pid ?? 0,
      startedAt: new Date(),
      logPath: service.logFile,
    };

    this.processes.set(service.name, managed);
    this.persistState();
    return managed;
  }

  get(serviceName: string): ManagedProcess | undefined {
    return this.processes.get(serviceName);
  }

  list(): ManagedProcess[] {
    return Array.from(this.processes.values());
  }

  async stopAll(): Promise<void> {
    const items = this.list();
    for (const item of items) {
      try {
        if (item.child.exitCode === null) {
          item.child.kill("SIGINT");
          await new Promise((resolve) => setTimeout(resolve, 1_500));
          if (item.child.exitCode === null) {
            item.child.kill("SIGTERM");
          }
        }
      } catch {
        // ignore
      }
      this.processes.delete(item.service.name);
    }
    this.persistState();
  }

  stop(serviceName: string): boolean {
    const managed = this.processes.get(serviceName);
    if (!managed) return false;

    try {
      managed.child.kill("SIGINT");
      this.processes.delete(serviceName);
      this.persistState();
      return true;
    } catch {
      return false;
    }
  }

  async shutdownGracefully(): Promise<void> {
    await this.stopAll();
  }
}
