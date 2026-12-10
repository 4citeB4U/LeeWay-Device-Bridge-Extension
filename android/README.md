# Android

The Chrome/Edge extension **cannot** be installed on Android. Chrome and Edge for Android do not
support Manifest V3 desktop extensions, and iOS browsers all use WebKit. Android uses the existing
**LeeWay Device Bridge Android app** instead.

## Included build

`leeway-device-bridge-android-v0.7.0-debug.apk`

- Size: 65,869,689 bytes
- SHA-256: `d5c001eb94aaebaf08347c3cde1df109d4dc0865adfee146134634a84321c4f9`
- Source: existing `leeway-display-bridge` Device Bridge Android implementation (debug build).

This is a **debug** APK, not a Play Store release. It is published here so it can be recovered from
GitHub if the computer is lost.

## Install

1. On the phone, open Settings → Security → enable **Install unknown apps** for your browser or file manager.
2. Download the APK from this repo:
   `https://raw.githubusercontent.com/4citeB4U/LeeWay-Device-Bridge-Extension/main/android/leeway-device-bridge-android-v0.7.0-debug.apk`
3. Open the download and install.
4. Enroll the device through the existing LeeWay Device Bridge / Zitadel flow. The app does not
   grant itself permissions.

## Limits

- This is not a browser extension. It provides the Device Bridge capability on Android.
- Android browser extensions via Kiwi/Firefox are not part of this release and are not verified here.
- A Play Store release would require the owner's Google Play developer account and signed APK.

## Recovery

The APK is stored in this GitHub repo, so a lost or replaced phone can reinstall it without the Windows computer.
