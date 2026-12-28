# Pulse Blood desktop preview · 0.16.0

The Windows and Linux x64 archives contain a chat window and an optional private host. The binaries were cross-compiled on a Mac. The released archives passed [startup checks on Windows Server 2025 and Ubuntu 24.04](https://github.com/anmolsrivastavadev-pixel/pulse/actions/runs/52410172690). These checks cover the windows and local host health. Camera, microphone and speaker operation remain unverified on both platforms. Linux requires GTK 3, glibc 2.34+ and /usr/bin/curl. Windows uses the system curl at C:/Windows/System32/curl.exe.

## Join a community over the internet

1. Extract the archive. Open PulseChat.exe on Windows or run ./pulse-chat on Linux. You can leave the host closed.
2. Paste the complete community code from a trusted friend in the top box. Enter your display name in the bottom message box and click **Connect**. A Pulse Web invite link also works for shared web text history.
3. Use **Previous** and **Next** to switch channels. The feed shows up to 40 recent messages per channel with shortened previews. Send or clear any draft before changing channels.
4. Check the pending count before closing. A failed send stays in the local encrypted queue for retry on reopening the same invite. Save your code privately. In a community, send `/sync` to refresh immediately. Send `/ntfy` to see the private alert topic locally if the owner enabled it.

## Group calls

Everyone opens the same unlocked community channel. Select **Group call** to start. Others can refresh and select **Join call** for three minutes. Connecting shares IP addresses. Mic and video start off. Check who is present before turning them on and again when someone joins. Use headphones. Hang up before switching channels.

Install GStreamer 1.20 or later with its app library, base, good and bad plugins, audio and camera sources and output drivers. Linux loads `libgstreamer-1.0.so.0` and `libgstapp-1.0.so.0`. The Windows build looks for the full MSVC x64 runtime under `C:\Program Files\gstreamer\1.0\msvc_x86_64\bin`. Chat can run without GStreamer. The clients have been cross-compiled. Playback and capture on these systems still need verification.

Each community has an unencrypted local device signing key under `.pulse-blood` in your Linux home directory or Windows LocalAppData. Protect that folder. Anyone with the invite can read all community activity. Moderation governs the client view. A hidden post remains in the encrypted event log. Display names may be reused. Device keys are separate on each computer.

## Connect to a private profile server

1. Start PulseHost.exe or ./pulse-linux and leave it running.
2. Open http://127.0.0.1:48742/ in a browser on the same machine. Create a profile and save its private key. Existing users of that host can also link with a one-time code from Mac.
3. Launch the chat window. Enter your key or code in the top box. For a link with two-step sign-in, enter the current authenticator code in the message field first.
4. Select **Connect**. This view shows the latest 15 messages shortened to 120 bytes each. Use the local browser for history, moderation and files.

For a remote test host, pass one argument in the form `tls://chat.example.test@192.0.2.10:48737` and put the trusted CA in ca.pem in the working directory. Locked private DMs and the gaming panel currently require Mac.

## Build from the repository root

Use Blood 0.0.25. Build the pinned [libjuice source](../../notices/libjuice.md) for your target as a static library with NO_SERVER and NO_TESTS on. Make it available on the linker search path. Assemble each package in a clean directory using the shared source. Linux needs GTK 3 development files. Change the target variable to windows to assemble the Windows package, then compile that directory on Windows with `blood build -o PulseChat.exe`.

```sh
target=linux
build=$(mktemp -d)
cp native/desktop/$target/*.blood native/desktop/$target/package.lock native/desktop/common/*.blood "$build/"
cp native/portable/*.blood native/pulse/archive_desktop.blood "$build/"
for f in archive clubs club_log ice mesh direct roster adaptive packets publish
do
    cp "native/pulse/$f.blood" "$build/"
done
if [ "$target" = linux ]; then cp native/pulse/posix.blood "$build/"; fi
cd "$build"
blood check
blood test
blood build -o pulse-chat
```
