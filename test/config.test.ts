import test from "node:test";
import assert from "node:assert/strict";
import { buildWorkspaceConfig, resolveWorkspaceRoot } from "../src/config.js";

const root = "C:/Users/dell/Desktop";

test("resolveWorkspaceRoot returns the configured workspace when provided", () => {
  const resolved = resolveWorkspaceRoot(root);
  assert.equal(resolved, "C:\\Users\\dell\\Desktop");
});

test("buildWorkspaceConfig resolves all Hypermarket repositories", () => {
  const config = buildWorkspaceConfig(root);
  assert.equal(config.services.api.cwd, "C:\\Users\\dell\\Desktop\\superior-hypermarket-api");
  assert.equal(config.services.next.port, 3001);
  assert.equal(config.services.angular.port, 4200);
  assert.equal(config.services.dashboard.port, 4201);
  assert.equal(config.services.mongodb.port, 27017);
});

test("buildWorkspaceConfig exposes the exact commands used today", () => {
  const config = buildWorkspaceConfig(root);
  assert.deepEqual(config.services.api.args, ["run", "dev"]);
  assert.deepEqual(config.services.next.args, ["run", "dev"]);
  assert.deepEqual(config.services.angular.args, ["start", "--", "--host", "0.0.0.0", "--port", "4200"]);
  assert.deepEqual(config.services.dashboard.args, ["start", "--", "--host", "0.0.0.0", "--port", "4201"]);
});
