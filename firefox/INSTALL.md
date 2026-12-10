# Firefox

Firefox does not use Chrome's CRX or registry policy. It installs XPI add-ons and reads
`policies.json` from the browser's install directory.

1. Download `dist/leeway-device-bridge-v2-firefox.xpi`
   SHA-256 `76274e7ba68819e215a0bcb86d694e22459c267ae21730976fdf310d79099e2e`.
   It is the Firefox Manifest V3 package built from `manifest.firefox.json`, with
   `session-security.js` added to the background scripts.
2. Copy `firefox/policies.json` into your Firefox install folder, for example:
   `C:\Program Files\Mozilla Firefox\distribution\policies.json`
   (create the `distribution` folder; this usually requires Administrator).
3. Restart Firefox. The policy installs/updates the add-on from the GitHub raw URL.
4. If Firefox refuses an unsigned XPI, the durable alternatives are signing it through
   Mozilla AMO or using Firefox ESR with a configured internal add-on allow-list. This is
   not claimed as qualified here.

Native host `org.leeway.device_bridge` must still be registered in the Firefox profile;
the add-on cannot authenticate by itself.
