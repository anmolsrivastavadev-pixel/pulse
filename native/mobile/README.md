# Pulse mobile 0.11 preview

These earlier clients still default to port 48732. For Pulse Blood 0.13 use the host’s address on port 48742. The Android example maps the two ports.

These are native WebView clients for the Blood chat server. They do not host their own servers. Chat requires an active connection. Calls, Android push, general background sync and store distribution remain open. Apple push is a sandbox integration awaiting a signed device test. Use a full browser if your device cannot open a file chooser or handle downloads in the WebView.

## Android ARM64

Pulse-Android-arm64.apk is a locally signed test package for API 28 or later. The launcher defaults to http://127.0.0.1:48732/ on the device. For local development with a connected test device and a Pulse host on the computer, use Android Debug Bridge.

```sh
adb install -r Pulse-Android-arm64.apk
adb reverse tcp:48732 tcp:48742
adb shell am start -n chat.pulse.blood.preview/android.app.NativeActivity
```

A computer’s loopback address does not normally work on a phone. For a reachable HTTPS host, share the trusted server URL as plain text to Pulse using Android’s share sheet, or use a launch parameter.

```sh
adb shell am start -S -n chat.pulse.blood.preview/android.app.NativeActivity --es host https://chat.example.test:48737/
```

Only use trusted addresses. The title shows the launch URL. Check the hostname before entering credentials. The server choice applies to that launch. Use a normal browser for untrusted links.

The app uses Android’s NativeActivity and WebView via Blood JNI bindings. The Blood 0.0.25 JNI implementation is included under its MIT license with a local namespace. Build from android/ with an Android NDK, Java 17 and Android build tools. The APK needs the app manifest and res/ compiled with aapt2, lib/arm64-v8a/libpulse.so, zipalign and your own test signature. The private signing key is excluded.

```sh
blood build --target android-arm64 --emit cdylib --emit-header android.h -o libpulse.so
```

## Apple silicon iOS Simulator

Extract Pulse-iOS-Simulator-arm64.zip outside the folder containing the Mac app. Drag the enclosed Pulse.app onto a booted iPhone simulator, or use the following commands. The simulator can reach the host Mac’s loopback address.

```sh
xcrun simctl install booted ./Pulse.app
xcrun simctl launch booted chat.pulse.blood.preview
```

To use a remote test host, edit Pulse’s Host URL in simulator Settings and relaunch, or pass a trusted HTTPS URL at launch.

```sh
xcrun simctl launch --terminate-running-process booted chat.pulse.blood.preview -PulseHost https://chat.example.test:48737/
```

This is a simulator bundle. It cannot be installed on a physical iPhone. It uses UIKit and WebKit from Blood. To build from ios/ with Xcode on Apple silicon, create a clean staging directory outside cloud-synced folders and run

```sh
stage="$(mktemp -d)"
app="$stage/Pulse.app"
mkdir -p "$app"
cp -RX Info.plist Settings.bundle "$app"
blood build --target ios-sim-arm64 --emit staticlib --emit-header "$stage/client.h" -o "$stage/ios.a"
xcrun --sdk iphonesimulator clang -target arm64-apple-ios17.4-simulator -isysroot "$(xcrun --sdk iphonesimulator --show-sdk-path)" -Wl,-alias,_pulse_apple_main,_main -Wl,-force_load,"$stage/ios.a" -framework Foundation -framework UIKit -framework WebKit -framework UserNotifications -lobjc -o "$app/Pulse"
codesign -s - --force "$app"
```

## iPhone test build

The unsigned device archive contains an arm64 app in Payload/Pulse.app. It cannot be installed directly. For a device build from source, use the simulator command above with ios-arm64, iphoneos and arm64-apple-ios17.4. A developer must sign it for a registered app ID, add the Push Notifications capability and a matching development provisioning profile, and sign the app with the development aps-environment entitlement. A different bundle identifier also needs a matching APNs topic in web_delivery.blood. There is no signing key in the package.

After signing in to a trusted HTTPS host, opt into Register for alerts in iOS Settings for Pulse and relaunch. The app requests permission, registers with Apple and returns the device token to the configured host. Confirm the subscription in Pulse. Disable it in the Notifications panel before switching hosts, then turn off the preference. Session expiry ends the subscription. See the operator guide for the separate delivery worker. These steps still need a physical-device test. Use only a trusted server URL under the operator’s control, with no redirects.
