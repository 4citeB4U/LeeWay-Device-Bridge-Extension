<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION
TAG: LEEWAY.EXTENSION.V2.README
5WH:
WHAT = Installation and qualification truth for the owner-initiated browser extension.
WHY = Differentiate Manifest V3 source from native host, production execution and store releases.
WHO = Creator-authorized Device Bridge contributors.
WHERE = apps/extension/README.md.
WHEN = 2026-11-16.
HOW = Describe native-host protocol, packaging, portability and acceptance boundaries.
LICENSE = Existing repository terms; no new license asserted.
-->
# LeeWay Sovereign Device Bridge — Extension Manifesto V2 adapter

This is a **browser client of the existing LeeWay Device Bridge**, not a second Runtime, Formula, identity issuer, Device Bridge, Digital Brain, Diagnostics, Veritas or receipt service. The portable MV3 adapter is shared by Chromium browsers; native-host installation and each browser profile remain separate qualification gates.

## Entry and consent

Click the browser toolbar action on an HTTP(S) tab. It injects the browser extension panel **only into that user-selected tab** under `activeTab`. Click **Connect** to request the installed native messaging host `org.leeway.device_bridge`. The native host must authenticate the owner and the device using the existing LeeWay Runtime/Device Bridge path; it must return `leeway.extension.hello-ack` with `version:2`, `authenticated:true`, `sessionId`, and `capabilities:["page.excerpt.submit"]`. The extension cannot self-issue this reply.

Select text on a page, then click **Share selected text**. An 8192-character maximum excerpt (current HTTP(S) URL and bounded title) is submitted. The host must return a request-ID and session-ID-matched `leeway.extension.receipt` with `accepted:true`. This means native-host acknowledgement only, never Formula, execution, Veritas, custody or Learning success. Credentials are never passed to the content script or saved by the extension. No silent DOM collection, keyboard capture or automatic remote commands.

## Distribution

- Chromium desktop (Chrome/Edge): package `manifest.json` and the extension `.js` files (including `capability-health.js`) plus `README.md`. This is a **Manifest V3 extension**, implementing the product's **Manifesto V2** requirements.
- Branding: `icons/icon16.png`, `icons/icon32.png`, `icons/icon48.png`, and `icons/icon128.png` are deterministic browser-size derivatives of the Creator-provided LeeWay emblem. They are presentation assets only and do not change execution authority.
- Browser operations use one owner-approved browser-session lease rather than a prompt for every action. The visible browser panel approves a bounded 12-hour session, persisted in `storage.local`, covering navigation, bookmark, visible-element click, bounded selector text read, viewport scroll, new-tab open, page copy, or visible screenshot. The browser panel exposes an explicit revoke control; expiry, extension reinstall, or revocation removes the lease. No action is monitored or repeated in the background. Remote debugging permission is intentionally not enabled; the extension uses the browser's governed APIs and existing Device Bridge authority.
- The lease is recoverable metadata only. Approval is admitted only after the authenticated native handshake binds the owner subject, tenant, browser instance and authorized device. Scope is intersected with the fixed browser-action set; copied or edited metadata cannot add native capabilities. Every operation carries a bounded operation ID, durable replay rejection, and a shared four-operation concurrency limit at this adapter boundary. Formula/Runtime admission remains authoritative upstream; website content and generated instructions cannot grant permissions.
- Firefox desktop: package the same JavaScript but rename `manifest.firefox.json` to `manifest.json` in the Firefox artifact; Firefox platform review and native-host registration are still required.
- Safari/iOS: WebExtension packaging requires a native Apple Xcode container, Apple entitlements, and applicable platform restrictions. A Chromium zip is not a signed IPA or Safari release. iPhone browser-wide native control is not asserted.
- Browsers that support only userscripts: `userscript-bridge.user.js` copies selected text after a direct click; it **does not** authenticate to or execute on Device Bridge.

`org.leeway.device_bridge` is the canonical native-host registration identifier. The checked-in host adapter and installer register the host only for explicitly supplied extension IDs and route owner authentication through the existing local LeeWay gateway. Service workers are event-driven; persistent background execution or local mesh sockets are **not** asserted. An authenticated, host-bound WebSocket adapter may be added when the real native host and original durable routing are qualified; avoid blindly using an unauthenticated `ws://127.0.0.1` port.

## Source and device gates

Run `node --test tests/browser-pwa.test.mjs tests/native-host-config.test.mjs` at the repository root and validate both extension manifests. Run `node tests/browser-pwa.browser.cjs` for the Chromium extension fixture and unpacked MV3 worker checks, and `node tests/browser-pwa.compatibility.cjs` for Chromium, Firefox and WebKit PWA checks. These source and fixture tests do not qualify Chrome/Edge/Firefox/Safari extension installation on enrolled hosts, Android/iOS installation, real hardware execution or canonical Veritas approval.

## Browser UI and capability evidence

The browser projection now has a single Connect/Disconnect control and 12 capability domains. The operations and consent controls remain under Browser operations & diagnostics. API exposure is attention, not proof of permission or execution. A green Operations indicator requires an authenticated native host, current approval lease and a successfully returned local browser action. It is not a Veritas verdict. The PWA is a separate installable browser-local shell, not a remote OAuth client.

## Online-first development and native-host boundary

The Chromium extension is a browser client, but the current Device Bridge handshake remains a native-host-only adapter. It is **not yet a qualified remote OAuth/MCP client** and this repository does not currently provide a verified resource-specific OAuth credential/delegation provider. Do not represent the extension as remotely connected to Runtime or Agent Skills until that contract is implemented and qualified.

The native host is optional. It no longer supplies a default loopback gateway, default `pc-primary` device identity, or implicit owner/tenant/browser identity. Its connection configuration must be explicitly provided by the existing authorized installation/runtime authority. An explicitly configured loopback endpoint remains available for an optional enrolled host; a remote endpoint must use HTTPS. Missing configuration fails closed before a gateway request is sent.

The source CI workflow validates the portable configuration contract without connecting a physical device. It does not qualify native-host installation, OAuth delegation, remote MCP transport, browser UI behavior, or production execution.
