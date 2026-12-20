<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.QUALIFICATION.V1
WHAT = Document the release-candidate acceptance gates.
WHY = Separate real test evidence from release authority.
WHO = Creator-authorized Device Bridge contributors.
WHERE = docs/browser-pwa-qualification.md
WHEN = 2026-12-19
HOW = Pin source baseline, define positive/negative tests and production hold.
-->
# Browser projection qualification

Baseline main: `a4cbda87f593a81a83eaead308f692e6572e36db`. Preserve the existing signed v0.2.0 CRX/XPI, update manifest, policies and other platform packages. PR #1 (`a0b55f5951193d56c2c0c7ca8c88f50b100e8088`) is a separate native-host configuration correction and must be reconciled before production.

The candidate has no new WebExtension permissions. The PWA build copies only public static assets and the shared feature probe; it neither requests camera/microphone/hardware grants nor stores tokens. No direct hosted transport is claimed.

## Acceptance gates

1. Source: syntax checks, manifest parity, capability exposure/authorization regression, unchanged native action protocol, build integrity, same-scope offline shell.
2. Browser: desktop and Android-width Chromium layout, all 12 disclosure tiles, install prompt path, worker registration and offline recovery; actual installed-device acceptance distinct from emulation.
3. Distribution: protected Pages workflow builds from main; publishes a clearly marked **candidate** only after independent source review and configured environment approval. Do not replace existing signed native packages. Candidate hosting does not authorize execution.
4. Production: verified resource-specific Zitadel OAuth delegation (Zitadel is the only authority), scoped browser instance registration, authorized native and remote positive/negative tests, actual supported target browser enrollment, real Runtime receipt readback, independent Veritas PRE/POST and canonical Receipt Authority / Learning admission as applicable. No owner token in the page or service worker.
5. Rollback: revert the candidate PR and redeploy the last approved Pages artifact; preserve signed extension artifacts and branch protections. Clearing cache or reinstalling cannot grant authority.

## Cross-platform and browser status

The source and PWA candidate workflows run Node regression/build checks on Ubuntu, Windows and macOS runners. Text assets are normalized to LF before packaging, and CI compares the three emitted SHA-256 manifests so the same source must produce identical candidate bytes across operating systems. The PWA compatibility test exercises Chromium, Firefox and WebKit rendering, manifest loading, disclosure interaction and fail-closed connection messaging at desktop and mobile viewport sizes. Mobile viewport and touch emulation are browser test evidence only; they do not qualify a physical Android or iOS device. The Chromium-specific extension smoke test loads the real unpacked MV3 worker with a fixture transport; it does not qualify Firefox or Safari extension installation.

The twelve indicator states are `operational` (available and verified), `available` (not verified), `unauthorized`, `unavailable`, `degraded`, `not_configured`, `not_tested`, and `stale`. Service evidence can carry a source and test time/maximum age; the UI displays those fields when supplied. Browser API exposure alone stays available/unverified. Current candidate checks do not supply live service evidence for identity, tenant, Runtime, Device Bridge or hosted Agent Skills, so those integrations remain unqualified.

Local execution observed on Windows NT `10.0.26300.0`, Node `v24.15.0`, Playwright `1.62.1`: Chromium build `1234`, Firefox build `1538`, WebKit build `2336`. Chromium and Firefox PWA cached fetch/reload passed using Playwright offline emulation. The pinned Playwright WebKit offline emulation path returned `TypeError: Load failed` despite an active worker and cached root. The compatibility test now isolates this harness failure by stopping the local HTTP origin while leaving WebKit online; the service worker served cached fetch and reload successfully. This qualifies the PWA shell under local-origin outage in the tested Playwright WebKit engine, not Safari/iOS installation or every network outage mode.

Chrome, Edge, Firefox and Safari store/enterprise distribution, signed packages, iOS/iPadOS installation, Android physical installation and enrolled-device execution remain separate **NOT_TESTED** gates. A Playwright engine result cannot be promoted into vendor browser extension or operating-system qualification.

The canonical Veritas source README on 2026-12-19 recorded `HOLD — VERITAS SERVICE NOT YET LIVE`; Runtime health showed independent Veritas NOT_PROBED and device registry NO_REGISTERED_ADAPTERS. Those are distinct from the candidate's local browser tests. Never promote a source or CI pass to signed clearance.
