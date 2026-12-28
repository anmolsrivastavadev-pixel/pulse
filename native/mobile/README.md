# Pulse mobile 0.17 preview

Android and iOS share the desktop community format, local encryption, signature checks and persistent queue. Android uses native views through JNI. iOS uses UIKit and Foundation. Neither app embeds a browser. The optional **Web call** button hands a separate Pulse Web link to the system browser. It shares that room’s secret with the browser. The browser edition uses JavaScript.

## Join a room

1. Paste a trusted community code or a complete Pulse Web link. Enter a display name and tap **Join**. Community creation requires the operator Mac.
2. Check for **Community synced**. **Prev** and **Next** change channels. **Sync** checks immediately. Enter a short message and tap **Send**. Wait for the pending count to reach zero.
3. Keep your invite somewhere private. Tap **Leave** to disconnect. Reopen with the same invite to retry queued messages. Reinstalling the app can lose the signing key, pending messages and local cache.

The feed shows the last 40 posts per channel with shortened previews. Everyone with the code can read all channels, including historical posts. On-device signing keys are files in the app sandbox. This is an early preview for trusted groups. Native calls use the foreground app. See [notification setup](../../README.md#get-optional-push-alerts) for optional background delivery.

## Community tools and alerts

Send `/help` for [community commands](../../README.md#community-tools-on-phones-windows-and-linux). Try `/mentions` and `/back`. Type `//` to send a literal slash. Commands apply to signed communities.

Turn on alerts in the call or message controls and grant notification permission. Pulse remembers your choice per community. It can show generic native notifications during sync while running. If the community owner has enabled ntfy push, the built-in listener uses ntfy.sh for wake-up hints. The first sync does not notify. Switching off alerts disconnects the listener. Operating system suspension and force-quit can interrupt delivery. The separate **ntfy** button copies the topic for the optional companion app.

## Join a group call

Open an unlocked community channel and tap **Group call**. Ask friends to open the same channel, tap **Sync**, then **Join call** within three minutes. Direct connections reveal IP addresses. Confirm the list before sharing. Tap **Mic on** or **Camera**. Android asks for permission on first use. Tap again once granted. Use headphones. Phone video cycles between active senders. Joining peers pause sharing and switching away stops capture. Tap **Hang up** before changing channels.

Android uses AAudio and the front camera through JNI. iOS uses Audio Queue and AVFoundation. Physical device performance, camera orientation, audio routing and background behavior need testing. Use the simulator to test chat and receive video.

The older WebView preview is available in the [0.14 source tree](https://github.com/anmolsrivastavadev-pixel/pulse/tree/v0.14.0/native/mobile). For a private profile server, use its HTTPS URL in your browser.

## Install

The Android APK is a locally signed test build for ARM64 and API 28 or newer. It has no Play Store listing. Use a test phone or emulator. With Android SDK platform tools and a connected test device, run `adb install -r Pulse-Blood-0.17-Android-arm64.apk`.

The simulator ZIP requires an Apple silicon Mac with Xcode. Extract it and drag Pulse.app onto a booted iPhone simulator. The separate unsigned iPhone build needs developer signing and provisioning before installation. Neither package provides App Store or TestFlight distribution.

## Build from source

Use Blood 0.0.25 in a POSIX shell. From the repository root, set `os=ios` or `os=android` and stage a clean package. Keep `archive_desktop.blood` out of this directory. Phones use HTTPS in process.

```sh
os=ios
src="$PWD/native/mobile"
stage=$(mktemp -d)
cp "$src/$os/"*.blood "$src/$os/package.lock" "$src/common/"*.blood "$stage/"
cp native/desktop/common/remote.blood native/portable/*.blood "$stage/"
for f in archive clubs club_log ice mesh direct roster adaptive packets publish posix
do
    cp "native/pulse/$f.blood" "$stage/"
done
if [ "$os" = ios ]; then
    cp native/pulse/voice.blood native/pulse/apple_camera.blood "$stage/"
else
    cp native/pulse/live_alerts.blood native/pulse/alert_transport.blood "$stage/"
fi
cd "$stage"
blood check
```

Build the [pinned libjuice](../../notices/libjuice.md) separately for each target. Set JUICE_SRC to its source directory and export ICE_LIB as the absolute path to the target archive. For example, in a fresh directory choose the target compiler and run the following in Bash. Use the simulator SDK for simulator builds. For iPhone use the iphoneos SDK and arm64-apple-ios17.4 target. Return to the staged directory before building Pulse.

```sh
cc=(xcrun --sdk iphonesimulator clang -target arm64-apple-ios17.4-simulator -isysroot "$(xcrun --sdk iphonesimulator --show-sdk-path)")
# For Android use this compiler instead
# cc=("$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin/aarch64-linux-android28-clang")
"${cc[@]}" -c -DJUICE_EXPORTS -DJUICE_STATIC -DNO_SERVER -DRELEASE=1 -DUSE_NETTLE=0 -I"$JUICE_SRC/include" -I"$JUICE_SRC/include/juice" -I"$JUICE_SRC/src" -fPIC -O2 "$JUICE_SRC"/src/*.c
ar rcs libjuice.a *.o
export ICE_LIB="$PWD/libjuice.a"
```

For iOS host tests use a separate copy excluding the UIKit launch entry `launch.blood`. Add juice to the macOS link libraries and AudioToolbox, AVFoundation, CoreMedia, CoreVideo, CoreGraphics and CoreImage to the frameworks. Set LIBRARY_PATH to the Mac libjuice directory. Run `blood check` and `blood test`.

### Android

Use Java 17, Android SDK platform 35, build tools 36.0.0 and Android NDK 28.2.13676358. Set ANDROID_HOME and ANDROID_NDK_HOME. This example uses the macOS NDK. The compiler driver adds the Android library for Choreographer when linking.

```sh
export PATH="$ANDROID_HOME/build-tools/36.0.0:$PATH"
export BLOOD_CC="$stage/ndk-cc"
cat > "$BLOOD_CC" <<'CC'
#!/bin/sh
cc="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin/aarch64-linux-android28-clang"
case " $* " in
  *" -shared "*|*" -dynamiclib "*) exec "$cc" -landroid -laaudio -Wl,--whole-archive "$ICE_LIB" -Wl,--no-whole-archive -Wl,-z,max-page-size=16384 "$@" ;;
  *) exec "$cc" "$@" ;;
esac
CC
chmod +x "$BLOOD_CC"
mkdir -p lib/arm64-v8a
blood build --target android-arm64 --emit cdylib --emit-header android.h -o lib/arm64-v8a/libpulse.so
aapt2 compile --dir "$src/android/res" -o res.zip
aapt2 link -o unsigned.apk -I "$ANDROID_HOME/platforms/android-35/android.jar" --manifest "$src/android/AndroidManifest.xml" res.zip
zip -0 unsigned.apk lib/arm64-v8a/libpulse.so
zipalign -P 16 -f 4 unsigned.apk aligned.apk
apksigner sign --ks "$HOME/.android/debug.keystore" --out Pulse.apk aligned.apk
apksigner verify Pulse.apk
```

Use your own signing key. A different signature cannot update an existing installation. The JNI implementation comes from Blood under [its MIT license](android/LICENSE-jni).

### Apple silicon simulator

```sh
mkdir Pulse.app
cp "$src/ios/Info.plist" Pulse.app/
cp "$src/android/res/drawable-nodpi/pulse.png" Pulse.app/PulseIcon.png
blood build --target ios-sim-arm64 --emit staticlib --emit-header ios.h -o ios.a
xcrun --sdk iphonesimulator clang -target arm64-apple-ios17.4-simulator -isysroot "$(xcrun --sdk iphonesimulator --show-sdk-path)" -Wl,-alias,_pulse_apple_main,_main -Wl,-u,_pulse_apple_main ios.a "$ICE_LIB" -framework CoreVideo -framework CoreImage -framework AVFoundation -framework AudioToolbox -framework CoreMedia -lobjc -framework UIKit -framework UserNotifications -framework Foundation -framework Security -framework CoreFoundation -o Pulse.app/Pulse
codesign -s - -f Pulse.app
xcrun simctl install booted Pulse.app
xcrun simctl launch booted chat.pulse.blood.preview
```

To cross-compile for iPhone, use `ios-arm64`, `iphoneos` and `arm64-apple-ios17.4` in the build and link commands. Device signing requires a matching provisioning profile and signing identity.
