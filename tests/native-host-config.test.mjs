import test from "node:test";
import assert from "node:assert/strict";
import { resolveNativeBridgeConfig } from "../source/native-host/connection-config.mjs";

const valid = {
  LEEWAY_DEVICE_BRIDGE_GATEWAY_URL: "https://bridge.example.invalid/mcp",
  LEEWAY_DEVICE_BRIDGE_OWNER_TOKEN: "x".repeat(48),
  LEEWAY_NATIVE_DEVICE_ID: "device-tenant-a-01",
  LEEWAY_OWNER_SUBJECT: "zitadel-subject-01",
  LEEWAY_TENANT_ID: "tenant-a",
  LEEWAY_BROWSER_INSTANCE_ID: "browser-instance-01"
};

test("requires explicit gateway and authority configuration", () => {
  assert.throws(() => resolveNativeBridgeConfig({}), /LEEWAY_DEVICE_BRIDGE_GATEWAY_URL/);
});

test("accepts a fully explicit HTTPS Runtime gateway and identity binding", () => {
  const result = resolveNativeBridgeConfig(valid);
  assert.equal(result.gatewayUrl, valid.LEEWAY_DEVICE_BRIDGE_GATEWAY_URL);
  assert.equal(result.deviceId, valid.LEEWAY_NATIVE_DEVICE_ID);
  assert.equal(result.tenantId, valid.LEEWAY_TENANT_ID);
  assert.equal(result.ownerSubject, valid.LEEWAY_OWNER_SUBJECT);
  assert.equal(result.browserInstanceId, valid.LEEWAY_BROWSER_INSTANCE_ID);
  assert.equal(result.ownerToken, valid.LEEWAY_DEVICE_BRIDGE_OWNER_TOKEN);
});

test("allows HTTP loopback only when explicitly configured", () => {
  const result = resolveNativeBridgeConfig({ ...valid, LEEWAY_DEVICE_BRIDGE_GATEWAY_URL: "http://127.0.0.1:8008/mcp" });
  assert.equal(new URL(result.gatewayUrl).hostname, "127.0.0.1");
});

test("rejects remote HTTP gateways", () => {
  assert.throws(
    () => resolveNativeBridgeConfig({ ...valid, LEEWAY_DEVICE_BRIDGE_GATEWAY_URL: "http://bridge.example.invalid/mcp" }),
    /REMOTE_GATEWAY_REQUIRES_HTTPS/
  );
});

test("rejects implicit PC/device identity and incomplete owner binding", () => {
  const { LEEWAY_NATIVE_DEVICE_ID, ...missingDevice } = valid;
  assert.throws(() => resolveNativeBridgeConfig(missingDevice), /LEEWAY_NATIVE_DEVICE_ID/);
  const { LEEWAY_TENANT_ID, ...missingTenant } = valid;
  assert.throws(() => resolveNativeBridgeConfig(missingTenant), /LEEWAY_TENANT_ID/);
});

test("rejects short bearer tokens and URL-embedded credentials", () => {
  assert.throws(() => resolveNativeBridgeConfig({ ...valid, LEEWAY_DEVICE_BRIDGE_OWNER_TOKEN: "short" }), /OWNER_TOKEN_INVALID/);
  assert.throws(() => resolveNativeBridgeConfig({ ...valid, LEEWAY_DEVICE_BRIDGE_GATEWAY_URL: "https://user:pass@bridge.example.invalid/mcp" }), /GATEWAY_URL_INVALID/);
});
