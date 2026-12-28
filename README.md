# Pulse Blood

**100% Blood application source** · [MIT license](LICENSE) · **v0.13.0 preview**

[Download for Mac, Windows or Linux](https://github.com/anmolsrivastavadev-pixel/pulse/releases/tag/v0.13.0) · [Open Pulse Web](https://anmolsrivastavadev-pixel.github.io/pulse/) · [Test results](native/pulse/RELEASE.md) · [Security](SECURITY.md)

Pulse is an open-source group chat app. On Mac you can join an existing web room for encrypted text, or run a community server with accounts, channels, files and calls. The two modes use separate identities and history.

## Chat with friends online

1. Open **Pulse Blood** on an Apple silicon Mac running macOS 15 or later. Select **Pulse Online** and enter a display name.
2. Choose **Create room**. Choose **Copy invite link** and privately share the entire link. Keep a copy for yourself or choose **Save favorite** to store one link in Keychain.
3. Friends can open that link in a browser. Mac users can copy it and select **Paste invite**. **Open my saved room** looks for an existing local Pulse Web friends invite.
4. Use **general**, **games** or **random**. Search loaded messages, quote a message or load older pages. Leave the app open until there are no pending sends. Reopen the same room to retry queued messages.
5. For a call with someone using the website, both people should open the same full invite in a browser and choose **Voice** or **Video**.

The Mac client checks the shared encrypted archive every ten seconds while the room is open. Browser users can choose **Refresh history** to see a Mac message. The latest fetched page and unsent messages are cached locally as ciphertext. Anyone with the complete invite can read the history and choose any display name.

The website and archive can run while your computer is off. Hosting uses existing free services with finite quotas. Outages, quota exhaustion and service changes can interrupt access. There is no guarantee of permanent retention or uninterrupted uptime.

## Run a community server

Choose **Create profile** on the Mac start screen. The embedded host starts on loopback. Open [the local client](http://127.0.0.1:48742/) for a second profile or use **Try a chat** to meet the practice bot. The first profile owns Pulse HQ. Only use trusted test networks.

| Area | Available in this preview |
| --- | --- |
| Conversations | Friends, blocks, DMs, groups, invites, threads, search, pins, edits, replies, four reactions and 4 MiB attachments |
| Community | Categories, moderator tools, reports, timeouts, slow mode and custom channel roles inherited by threads |
| Mac calls | Voice, video, screen sharing and an independent microphone switch. Playback streams are allocated as speakers join |
| Privacy | Optional Keychain storage and shared-key encrypted text in locked one-to-one Mac chats |
| Extensions | Command shortcuts, scoped bot access and webhooks, game presence and a floating Mac status panel |
| Operations | Backup and restore, health checks, metrics and signed update staging |

The server needs a running host. Friends outside your network cannot reach a loopback address. Hosting the full community service over the internet requires additional infrastructure. Online invite rooms do not inherit server profiles, roles or calls.

## Get the code

Use [Blood](https://blood-lang.org/) 0.0.25 with Apple developer tools on Apple silicon. The Mac application and embedded server build together.

```sh
cd native/pulse
blood check
blood test
blood build -o Pulse
./Pulse
```

- [Mac and server guide](native/pulse/README.md) and [operator guide](native/pulse/OPERATIONS.md)
- [Windows and Linux text clients](native/desktop) and [portable server build](native/host). Both x64 builds need testing on their target systems.
- [Android and iOS previews](native/mobile) use the script-free interface of a running Blood server. Mobile calls and distribution are still in development.
- [Web edition source and archive service](https://github.com/anmolsrivastavadev-pixel/pulse/tree/web-compat) live separately on the `web-compat` branch. GitHub Pages publishes that branch to keep old links working. That edition uses JavaScript.

## Source language

The main branch has 57 Blood source and test files and seven Blood package descriptors, including the source checker. There are no JavaScript files, npm packages or embedded browser scripts in the native app. It uses system frameworks, the Blood runtime and packages, and platform tools such as curl. The local host renders HTML and CSS. The online archive is a separate external service.

[GitHub Linguist](https://github.com/github-linguist/linguist/blob/main/docs/overrides.md#detectable) cannot label an unregistered language. The [source checker](tools/source-check) counts tracked Blood source, package descriptors and support files, and exits with a failure if it finds an unclassified path. It checks filenames only. Run it from a Git checkout with Blood installed.

```sh
cd tools/source-check
blood check
blood test
blood build -o /tmp/pulse-source-check
/tmp/pulse-source-check
```

To check the same tree from the repository root without Blood, count Blood files and look for JavaScript paths. The second command should produce no paths.

```sh
git ls-files '*.blood' | wc -l
git ls-files '*.js' '*.mjs' '*.cjs' '*.jsx' '*.ts' '*.tsx' 'package.json' '*package-lock.json'
```

See [third-party notices](notices) and the [JNI license](native/mobile/android/LICENSE-jni) for dependencies.
