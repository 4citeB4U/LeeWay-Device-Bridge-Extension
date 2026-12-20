/* LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.NATIVE_HOST
TAG: LEEWAY.EXTENSION.NATIVE_HOST.CONFIG
5WH:
WHAT = Resolve explicit, portable native-host connection configuration.
WHY = Prevent silent dependence on a local machine, default device identity, or implicit credential source.
WHO = Creator-authorized Device Bridge contributors.
WHERE = source/native-host/connection-config.mjs
HOW = Validate explicit Runtime/Device Bridge endpoint, token, tenant, owner, browser and device bindings.
PHYSICAL DEVICES = NOT REQUIRED FOR SOURCE VALIDATION
*/
const ID = /^[A-Za-z0-9._:-]{1,128}$/;
const LOOPBACK = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

function required(env, name) {
  const value = typeof env[name] === "string" ? env[name].trim() : "";
  if (!value) throw new Error(`NATIVE_HOST_CONFIG_REQUIRED:${name}`);
  return value;
}

function identity(env, name) {
  const value = required(env, name);
  if (!ID.test(value)) throw new Error(`NATIVE_HOST_IDENTITY_INVALID:${name}`);
  return value;
}

export function resolveNativeBridgeConfig(env = process.env) {
  const gatewayUrl = required(env, "LEEWAY_DEVICE_BRIDGE_GATEWAY_URL");
  let parsed;
  try { parsed = new URL(gatewayUrl); }
  catch { throw new Error("NATIVE_HOST_GATEWAY_URL_INVALID"); }

  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error("NATIVE_HOST_GATEWAY_URL_INVALID");
  }
  if (!LOOPBACK.has(parsed.hostname.toLowerCase()) && parsed.protocol !== "https:") {
    throw new Error("NATIVE_HOST_REMOTE_GATEWAY_REQUIRES_HTTPS");
  }

  const ownerToken = required(env, "LEEWAY_DEVICE_BRIDGE_OWNER_TOKEN");
  if (ownerToken.length < 32) throw new Error("NATIVE_HOST_OWNER_TOKEN_INVALID");

  return Object.freeze({
    gatewayUrl: parsed.toString(),
    ownerToken,
    deviceId: identity(env, "LEEWAY_NATIVE_DEVICE_ID"),
    ownerSubject: identity(env, "LEEWAY_OWNER_SUBJECT"),
    tenantId: identity(env, "LEEWAY_TENANT_ID"),
    browserInstanceId: identity(env, "LEEWAY_BROWSER_INSTANCE_ID")
  });
}
