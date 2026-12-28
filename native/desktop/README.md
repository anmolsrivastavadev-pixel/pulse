# Pulse Blood desktop preview · 0.15.0

The Windows and Linux x64 archives contain a chat window and an optional private host. The binaries were cross-compiled on a Mac. Target operating system validation is still needed. Linux requires GTK 3, glibc 2.34+ and /usr/bin/curl. Windows uses the system curl at C:/Windows/System32/curl.exe.

## Join a community over the internet

1. Extract the archive. Open PulseChat.exe on Windows or run ./pulse-chat on Linux. You can leave the host closed.
2. Paste the complete community code from a trusted friend in the top box. Enter your display name in the bottom message box and click **Connect**. A Pulse Web invite link also works for shared web text history.
3. Use **Previous** and **Next** to switch channels. The feed shows up to 40 recent messages per channel with shortened previews. Send or clear any draft before changing channels.
4. Check the pending count before closing. A failed send stays in the local encrypted queue for retry on reopening the same invite. Save your code privately. For calls ask a friend on Mac for the separate web call link.

Each community has an unencrypted local device signing key under `.pulse-blood` in your Linux home directory or Windows LocalAppData. Protect that folder. Anyone with the invite can read all community activity. Moderation governs the client view. A hidden post remains in the encrypted event log. Display names may be reused. Device keys are separate on each computer.

## Connect to a private profile server

1. Start PulseHost.exe or ./pulse-linux and leave it running.
2. Open http://127.0.0.1:48742/ in a browser on the same machine. Create a profile and save its private key. Existing users of that host can also link with a one-time code from Mac.
3. Launch the chat window. Enter your key or code in the top box. For a link with two-step sign-in, enter the current authenticator code in the message field first.
4. Select **Connect**. This view shows the latest 15 messages shortened to 120 bytes each. Use the local browser for history, moderation and files.

For a remote test host, pass one argument in the form `tls://chat.example.test@192.0.2.10:48737` and put the trusted CA in ca.pem in the working directory. Locked private DMs and the gaming panel currently require Mac.

## Build from the repository root

Use Blood 0.0.25. Assemble each package in a clean directory using the shared source. Linux needs GTK 3 development files. Change the target variable to windows to assemble the Windows package, then compile that directory on Windows with `blood build -o PulseChat.exe`.

```sh
target=linux
build=$(mktemp -d)
cp native/desktop/$target/*.blood native/desktop/$target/package.lock native/desktop/common/*.blood "$build/"
cp native/pulse/archive.blood native/pulse/archive_desktop.blood native/pulse/clubs.blood native/pulse/club_log.blood "$build/"
cd "$build"
blood check
blood test
blood build -o pulse-chat
```
