# Safari / iOS

A Chromium CRX cannot be installed in Safari. Safari Web Extensions must be converted and signed
on macOS with an Apple Developer account; this cannot be done from the Windows workstation.

On a Mac:

1. `xcrun safari-web-extension-converter /path/to/leeway-device-bridge-v2`
   (use the extracted source folder from this repo's `source/` directory).
2. Open the generated Xcode project, set the team/bundle identifier, and sign with your
   Apple Developer ID.
3. Notarize and run the app; enable the extension in Safari → Settings → Extensions.
4. For iPhone/iPad, distribute through App Store or TestFlight.

The GitHub repo remains the source of truth for the extension code. Each platform needs its own
signed package; there is no single cross-browser installable artifact.
