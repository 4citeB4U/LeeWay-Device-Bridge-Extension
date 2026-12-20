# LeeWay Universal Browser Extension — Device Bridge browser projection

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION
TAG: LEEWAY.EXTENSION.DISTRIBUTION
WHAT = Document existing release recovery and the installable browser projection candidate.
WHY = Separate an installable PWA from signed, enrolled browser extensions.
WHO = Creator-authorized Device Bridge contributors.
WHERE = README.md
WHEN = 2026-12-19
HOW = Preserve signed distribution data and link the hosted candidate after deployment.
-->

## Browser projection / PWA candidate

[Download PWA — GitHub Pages installation page](https://4citeb4u.github.io/LeeWay-Device-Bridge-Extension/)

**Candidate, not production cleared.** The link becomes installable only after the protected Pages workflow publishes the tested source. Open it in the browser where you want the app installed and choose **Download PWA**; if an install prompt is not available, use the browser's Install app / Add to Home screen option.

The PWA automatically detects the *current* browser's exposed capability domains. It does not enumerate installed browsers, install extensions without consent, collect credentials, or claim a remote Runtime session. The separate browser extension retains its enrolled native-host transport and existing actions. Remote OAuth/delegation and independent Veritas clearance are release gates.

For developers: run `node --test tests/browser-pwa.test.mjs` and `node scripts/build-pwa.mjs`. See [candidate qualification](docs/browser-pwa-qualification.md).

## Existing signed distribution

This repository is the **recovery and update source** for the LeeWay Device Bridge extension used in
Chrome and Edge. The extension is installed through browser enterprise policy pointed at
`updates.xml`, so it can be restored on any machine from GitHub after a local disk failure.

- Extension ID: `gcpakplfhbidlbegfghlckjimmbnplpj`
- Version: `0.2.0` (Manifest V3, Chromium-compatible — Chrome and Edge)
- CRX: `dist/leeway-device-bridge-v2.crx`
- SHA-256: `6d272226263cccac1a284c46b3577dece28b713b36bd2765a73f9860ad821fe1`
- Update manifest: `updates.xml`

The private signing key (`leeway-device-bridge-v2.pem`) is **deliberately not in this repository**.
Whoever holds that key controls the extension ID; keep it offline and backed up separately.

## All-browser support

| Browser | Mechanism in this repo | Recovery from GitHub |
|---|---|---|
| Chrome, Edge, Brave, Vivaldi, Opera, Chromium | `policy/all-chromium-permanent-from-github.reg` (or the individual Chrome/Edge files) → `ExtensionInstallForcelist` | `updates.xml` → CRX at the raw URL |
| Firefox | `firefox/policies.json` → `Extensions.Install` | XPI at the raw URL; see `firefox/INSTALL.md` |
| Android | `android/leeway-device-bridge-android-v0.7.0-debug.apk` | Device Bridge app, not a browser extension — see `android/README.md` |
| Safari / iOS | `apple/LeeWayDeviceBridge-unsigned.ipa` + iLoader owner signing (corrected: no paid Developer ID) | IPA mirrored in this repo from the canonical `apple-latest` release |

Only Chrome and Edge were installed on the build workstation; the other Chromium policy keys are
prepared and harmless on machines where those browsers are absent. Safari cannot be built or
installed from Windows.

## Install / restore on a new machine

1. Run `policy/chrome-permanent-from-github.reg` and `policy/edge-permanent-from-github.reg` (HKCU first; HKLM blocks are available for administrator installs).
2. Restart Chrome and Edge. Each browser fetches the CRX from this repository via the update URL.
3. Verify the extension appears as **LeeWay Sovereign Device Bridge** v0.2.0.

The policy files are themselves small and should be kept in your password manager or printed — they
let you restore the extension on a replacement computer without anything from the old C drive.

## Manual inspection

To inspect or sideload without policy, extract `dist/leeway-device-bridge-v2.crx` (or use `source/`)
and use `chrome://extensions` → Developer mode → **Load unpacked** → select the `source` folder.

## Native host

The extension requires the existing native messaging host `org.leeway.device_bridge`, registered
separately in each browser profile. Registration files and host adapter are in the owning Device
Bridge repository; the extension cannot self-issue authentication.

## Boundary

This is a browser client of the existing LeeWay Device Bridge — not a second identity, Formula,
Runtime, Continuum, Veritas or receipt authority. No credentials or customer data are stored here.
No license is granted to LeeWay source by this repository; third-party components keep their own licenses.
