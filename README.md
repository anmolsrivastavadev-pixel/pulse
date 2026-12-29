# Pulse Blood

**100% Blood application source** · [MIT license](LICENSE) · **v0.17 preview**

[Pulse home](https://pulse-blood-cloud.vercel.app/) · [Windows 0.17.1](https://github.com/anmolsrivastavadev-pixel/pulse/releases/tag/v0.17.1) · [Mac, Linux and mobile 0.17.0](https://github.com/anmolsrivastavadev-pixel/pulse/releases/tag/v0.17.0) · [Open Pulse Web](https://anmolsrivastavadev-pixel.github.io/pulse/) · [Test results](native/pulse/RELEASE.md) · [Security](SECURITY.md)

Pulse is open-source group chat for friends. Community members on desktop and mobile sync encrypted messages through a [Blood server on Vercel](native/cloud). The creator’s computer can be off. The Mac app also includes an independent private server with richer features. Web rooms remain available for browser calls and existing invite links.

## Start a community

1. On the operator Mac, open **Pulse Blood → Pulse Online**, enter a display name and click **Create community**. Type a name in the sidebar and choose **Rename**. Add a channel using a lowercase name such as `game-night`.
2. Click **Copy community code**. Send the complete code privately to friends. Everyone with the code can read the full log, including hidden posts. Creation is reserved for the deployment operator to protect the free quota. Anyone can [run a separate deployment](native/cloud).
3. **Mac friends** copy the code, open **Pulse Online**, enter a name and choose **Paste code**. Reopen saved groups with **My communities**. Invitations and signing keys use Keychain.
4. **Windows and Linux friends** open the [desktop chat client](native/desktop), paste the code into the top box and type a display name in the message box. Choose **Connect**. The bundled local host can stay closed.
5. **Phone testers** can use the [Android ARM64 APK or iOS simulator app](native/mobile). Paste the code, enter a display name and tap **Join**. The iPhone device package needs Apple signing.
6. On Mac use the arrow beside a message to open its thread. The three-dot menu offers reactions, editing your own messages, hiding posts and role-dependent controls. Search, pins, mentions and notifications are available. Choose **Open call** for browser voice or video and **Copy call link** to invite a friend to that channel’s separate web room.

## Make a native group call

1. Use the 0.17 preview on Mac, Windows, Linux, Android or iOS. Open the **same unlocked community channel**. The [Windows and Linux clients](native/desktop) need GStreamer for audio and video. On Windows use 0.17.1 to load the media libraries correctly.
2. One person selects **Start group call** or **Group call**. Everyone else refreshes and chooses **Join call** within three minutes. On Windows and Linux send `/sync` for a local refresh. A call can continue after the join window closes.
3. Check the participants, then enable your mic or camera. On Android tap the control again after granting permission. A new participant pauses sharing. Phone video rotates between active senders. Keep Pulse in the foreground. Hang up before switching channels.

Each participant connects directly to each other participant. This reveals IP addresses and increases bandwidth use with group size. Small trusted groups work best. There is no fixed eight-person limit or hosted relay. Some networks block direct connections. The separate web edition has its own calls.

## Get optional push alerts

1. In a signed community, switch on **Alerts** in Pulse and allow notifications in your operating system. On Windows and Linux choose **Enable alerts**. Local alerts during sync work without a separate app.
2. For live push, the community owner can choose **Enable ntfy push** on Mac. Wait for sync. Members with alerts enabled will connect to ntfy.sh. The service sees an opaque topic, network addresses and activity times. A push prompts Pulse to check signed history. Message text, sender names and invites stay out of the notification.
3. Keep Pulse connected. The first sync is silent. New posts from others and new group calls can trigger alerts. Turning alerts off stops the built-in listener. If the listener loses its connection, alerts can arrive on the next sync.

Mobile operating systems can suspend or terminate the app. Pulse does not register with APNs or FCM. For a separate background option, use **Copy topic** on Mac, **ntfy** on mobile or `/ntfy` on Windows or Linux. Subscribe to that topic in the [ntfy app](https://docs.ntfy.sh/subscribe/phone/). Only share a topic with trusted friends. Anyone who knows it can read or forge ntfy alerts. Never paste a community invite into ntfy. [Service limits](https://docs.ntfy.sh/publish/#limitations) apply. See [privacy details](SECURITY.md).

## Community tools on phones, Windows and Linux

Send `/help` in a signed community to open the command guide. Use the six-character ID shown after # on a message. The app processes commands locally and signs any resulting changes. Type `//` to start a normal message with a slash. The separate web rooms treat slash commands as ordinary text.

| To do this | Enter |
| --- | --- |
| Search the feed or see mentions | `/find game night` or `/mentions` |
| Read replies or add one | `/thread #a0bcde` or `/reply #a0bcde Friday works` |
| Edit your post or hide a post you can moderate | `/edit #a0bcde Saturday` or `/delete #a0bcde` |
| React | `/heart #a0bcde`, `/like #a0bcde` or `/fire #a0bcde` |
| See pins or toggle a pin as staff | `/pins` or `/pin #a0bcde` |
| Hide an author for this session or clear local blocks | `/block #a0bcde` or `/unblock` |
| Manage channels as staff | `/channel music` or `/lock` |
| Manage the group as owner | `/rename Friday club` or `/mute #a0bcde` |
| Return to the normal feed | `/back` |

Filters change the view. Use `/reply` to address a thread. Moderation uses the same signed event rules as Mac. A hidden message remains in earlier history.

## Make a direct Mac call

For a one-to-one call, both friends need the 0.17 Mac app in the same community channel. Open the **…** menu on the other person's post and choose **Call · shares IP**. Ask your friend to refresh the channel if the invitation has not appeared. The invitation expires in 90 seconds. Check the device identifier before accepting. A direct connection shares network addresses with the other participant and uses Google STUN for discovery.

After **Accept**, both participants start with mic and camera off. Select **Turn mic on** or **Turn camera on**. Video appears in a separate window. Hang up before changing channels. If the network blocks direct connections, use **Open call** in the Mac sidebar or **Web call** on mobile. Those controls open the separate browser edition. Native calls have no hosted media relay. See [privacy and limitations](SECURITY.md).

Community members have a signing key per device. A short identifier distinguishes repeated display names. These signatures do not verify a real person. Community roles govern the app view. Locked channels restrict posting in the app. They do not make messages private from other invite holders.

Wait for pending deliveries to clear. If you close early, reopen the same community on the same computer to retry. Active communities normally sync every 12 seconds. Quiet communities slow to one minute and eventually 15 minutes. On Mac use refresh to check immediately. Windows and Linux also refresh when switching channels.

[Free storage quotas](https://vercel.com/docs/vercel-blob/usage-and-pricing) can interrupt access. The host runs on demand and has no uptime guarantee. This preview is intended for small trusted groups. It has no independent security audit.

## Use an existing web room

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

Use [Blood](https://blood-lang.org/) 0.0.25 with Apple developer tools, CMake and Ninja on Apple silicon. The Mac application and embedded server build together.

```sh
build=$(mktemp -d)
git clone https://github.com/paullouisageneau/libjuice.git "$build/juice"
git -C "$build/juice" checkout 9924b454794e00237192c799b7d07d9c7b00af2e
cmake -S "$build/juice" -B "$build/ice" -G Ninja -DCMAKE_OSX_DEPLOYMENT_TARGET=15.0 -DBUILD_SHARED_LIBS=OFF -DNO_TESTS=ON -DNO_SERVER=ON -DCMAKE_BUILD_TYPE=Release
cmake --build "$build/ice"
export LIBRARY_PATH="$build/ice"
cd native/pulse
blood check
PULSE_ICE_TEST=1 blood test
blood build -o Pulse
./Pulse
```

- [Mac and server guide](native/pulse/README.md) and [operator guide](native/pulse/OPERATIONS.md)
- [Windows and Linux clients](native/desktop) and [portable server build](native/host). See the [test report](native/pulse/RELEASE.md) for platform checks and remaining hardware tests.
- [Android and iOS previews](native/mobile) support native community chat and group calls. **Web call** opens Pulse Web separately.
- [Web edition source and archive service](https://github.com/anmolsrivastavadev-pixel/pulse/tree/web-compat) live separately on the `web-compat` branch. GitHub Pages publishes that branch to keep old links working. That edition uses JavaScript.

## Source language

The main branch contains Blood application code and platform bindings. There are no JavaScript files, npm packages or embedded browser scripts in the native app. Each native chat build links [libjuice](notices/libjuice.md), an external C library for ICE. Pulse also uses system frameworks, the Blood runtime and packages, and platform tools such as curl. The local host renders HTML and CSS. The community archive runs the Blood package in `native/cloud`. The legacy browser archive remains a separate service.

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
