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

The canonical Veritas source README on 2026-12-19 recorded `HOLD — VERITAS SERVICE NOT YET LIVE`; Runtime health showed independent Veritas NOT_PROBED and device registry NO_REGISTERED_ADAPTERS. Those are distinct from the candidate's local browser tests. Never promote a source or CI pass to signed clearance.
