# Apple phone / Safari — corrected

Earlier guidance claiming a paid Apple Developer ID, local macOS build, and App Store/TestFlight was
wrong for your existing workflow. The canonical Device Bridge repository already publishes an
**unsigned IPA** through GitHub Actions and an **iLoader channel** for owner-controlled signing and
USB installation. No paid Developer enrollment and no local Mac are needed to obtain or install it.

## Package in this repo (mirrored for recovery)

- `apple/LeeWayDeviceBridge-unsigned.ipa` — 448,409 bytes
- SHA-256: `87a126282487cbe9b03d4ac3fb03bd1eefb11433e166524ac8452ba6d8303ac3`
- `apple/LEEWAY-APPLE-PACKAGE-MANIFEST.json` — source revision `ce275501…`, version `0.1.197`, build `197`
- Signing state: `UNSIGNED_OWNER_CONTROLLED_SIGNING_REQUIRED`
- Safari Web Extension: `INCLUDED_SOURCE_NOT_SIGNED`

Original release: `https://github.com/4citeB4U/LEEWAY-DEVICE-BRIDGE/releases/tag/apple-latest`

## Install with iLoader

1. Download the IPA from this repo or the `apple-latest` GitHub release.
2. Open iLoader on your computer, sign in with your Apple ID, and choose the free/personal signing
   certificate (7-day validity).
3. Load `LeeWayDeviceBridge-unsigned.ipa`, select the certificate, and press Install; connect the iPhone over USB.
4. On the phone: Settings → General → VPN & Device Management → trust your signing certificate.
5. Open the app, then Safari → Settings → Extensions → enable the LeeWay Safari Web Extension.

Because the free certificate expires in 7 days, reinstall/refresign through iLoader weekly, or use
your existing paid enrollment if you want a 1-year certificate. This is a signing/refresh cycle, not
a new build.

## What is included

The app contains the native Device Bridge, Metal probe, camera service, and the Safari Web Extension
source. Agent Lee runtime, Formula, Veritas and receipt custody remain separate authorities.

## Browser reality

Chrome and Edge on iOS use WebKit and cannot load the desktop CRX. The Safari Web Extension inside
this signed app is the correct iOS path. The website/PWA at `https://leewayindustrues.com/` remains
the browser-only fallback.
