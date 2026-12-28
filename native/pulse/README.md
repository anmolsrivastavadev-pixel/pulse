# Pulse Blood 0.16.0 · Self-hosting guide

Pulse is a self-hosted community chat app. The Apple silicon Mac app runs both the native client and the host. The Windows and Linux packages contain a native text chat client and a separate host with a browser interface. The [mobile apps](../mobile) have their own native screens for online communities. Use a browser for a private profile server.

All application logic, platform bindings written for Pulse and automated tests are Blood. The web server emits HTML, CSS, SVG and a web manifest. The Mac uses Apple frameworks for devices, notifications, windows and optional Keychain storage. No JavaScript application, FFmpeg or external chat service is required.

**Keep the preview on trusted test networks.** [Blood’s project page](https://blood-lang.org/) identifies the language as pre-alpha and its TLS and cryptography as unaudited. Host operators can access normal conversations, files and relayed media. The separate locked Mac chats encrypt text only. They are experimental. Keep sensitive information out of this preview. The host accepts registrations, and the first account owns Pulse HQ. No public deployment, telemetry service, domain or trusted certificate is included.

This guide covers profile-based servers. **Pulse Online** supports signed communities and older encrypted browser rooms. See the [online quick start](../../README.md).

## Start on this Mac

1. Open **Pulse Blood.app** and select your existing profile or create a new one. Choose **Try a chat** in the left sidebar to message the built-in practice bot. Say hello or try `/flip`. All registered accounts on this host join **Pulse HQ**.
2. Open [the local browser client](http://127.0.0.1:48742/) while Pulse is running. To try another user, create a different profile. To use the same profile, choose **Linked devices → Create code** on the Mac and **Link this device to a Mac** on the web.
3. Post in **general**. Desktop clients receive activity signals and the web message pane refreshes every three seconds. The sidebar updates on navigation. Use **•••** for replies, threads, editing, pins, reporting and deletion, depending on permissions.
4. Create a private space with **+** on the left rail. Open the person-plus icon for its invite. In a browser, use **Manage servers** to copy the link. A recipient can sign up, sign in and accept the invitation. **A link containing 127.0.0.1 only works on the same computer.** For other devices, use a reachable test host as described below.

## Accounts and recovery

- Browser signup can use a display name alone or an email-shaped login name and password. Open **Account security** in the browser sidebar to verify your email when the operator has enabled mail delivery. Email alone cannot reset a password. Password verifiers use Blood’s Argon2id with a random salt, 19 MiB, two iterations and one lane. See the [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
- **Save the 64-character profile key** in a password manager when a browser account is created. The profile key remains a primary desktop credential even when browser two-step sign-in is enabled. Anyone who obtains the key can access the desktop account. **Set or reset password with a key** ends other browser sessions. There is no recovery for an account that has lost all credentials.
- The Mac picker has **Import a web profile**. The key field is visible. Only import on a private Mac and verify the host first. Saved desktop keys are in the local profile file unless moved to Mac Keychain under **Linked devices**. Anyone with access to that macOS login can select saved profiles. A Keychain-backed account requires access to the original Keychain.
- Link codes last five minutes and work once. Browser sessions last 24 hours. A primary desktop profile can revoke all outstanding sessions and codes.

### Protect your profile

- Open **Account security** after password sign-in. Choose **Set up authenticator**. Select SHA-256, six digits and 30 seconds in a compatible authenticator. Back up the secret securely, enter a current code and wait for a fresh code before the next sign-in. There is no fallback for a lost authenticator. Do not use real passwords in this preview.
- This check covers browser password and key sign-in, password changes from the recovery form, and redeeming a new device link. Existing sessions and the primary desktop key remain trusted. The host stores authenticator secrets in its private database and backups.
- To try encrypted text on two Macs, open an ordinary one-to-one DM and select the lock. Start a separate private chat. Save the displayed key immediately, transfer it to the other person outside Pulse over a trusted connection, then have them open the locked chat and paste it under the lock icon. The key is visible on screen during setup. Both Macs need working Keychain access.
- Only the text in that separate chat is encrypted. The host sees the participants, times, key fingerprint and activity. Shared keys cannot prove which participant sent a message. There is no forward secrecy, key rotation, replay protection for messages or recovery of a lost shared key. Search is local to loaded text. Calls and files stay disabled there.

## Conversations and community controls

- Click a member to message, request friendship or block. Add a third person to a DM to start a separate group. The original history stays private to the original participants.
- The desktop paperclip and browser **Share a file** accept up to 4 MiB. Open **View attachment** in a browser to preview JPEG, PNG or GIF files and download attachments. Use a full browser for file sharing on a phone.
- Both clients support pinned-message search and pages of up to 60 matches. The Mac also offers emoji, mentions, basic text formatting, optional activity alerts, a Dock badge, density and accent controls. Unread state lasts for the current desktop session.
- When creating a channel, an owner can require a named role. Grant or revoke it from a member’s profile. Moderators retain access. Threads inherit the requirement. Reactions include heart, thumbs up, fire and laugh.
- Moderators can set a channel category, enable ten-second slow mode, lock posting, block one phrase per server, time out regular members for ten minutes and handle reports. The queue holds 100 reports per space. Resolve a report after review. Owners manage moderators, rotate private invites and remove or ban members. Removing or banning rotates the invite too.
- Try `/help`, `/flip`, `/roll` and `/playing Chess`. Use `/playing` to clear manual activity. In a server, a moderator can enter `/teach rules Be kind.` and then anyone there can use `/rules`. Remove it with `/forget rules`. The 30 shortcuts per space are text replies.
- In the browser, moderators can use **Manage servers → Create or replace webhook**. Save its private token once. Send a plain-text POST of 1 to 2,200 bytes to `/hook` with `Authorization: Bearer <token>` and `Content-Type: text/plain`. The only operation is publishing a labeled integration message to that one channel. Creating another key replaces the old one. **Disable webhook** revokes it.

In **Your profile**, game sharing is off by default. Turning it on checks for recognized foreground Mac games for this session. The local floating panel shows the title, call state and unread count. The game title is visible to other users on this host. The allowlist covers specific bundle IDs for Roblox, World of Warcraft, Dota 2, Terraria and League of Legends. Game versions, full-screen modes and display arrangements still need testing.

## Calls on Mac

The phone icon joins a room in listening mode. The microphone starts voice. Video and screen sharing preserve the microphone setting. Use the microphone button to unmute or mute independently. The screen button shares the main display. Use the active control or **Leave** to stop. Check macOS camera, microphone and screen recording permissions and use headphones.

Voice uses 16 kHz mono PCM in 30 ms frames. Apple capture services supply pixel buffers to a Blood JPEG encoder. Slow requests lower video width, quality and frame rate from 480 pixels and up to ten frames per second to 320 or 192 pixels. A local filter estimates one dominant speaker echo and subtracts it when the microphone signal closely matches recent playback. The Mac allocates playback streams on demand. Host bandwidth, frame queues and client resources still limit capacity. Media stays in a short in-memory relay. Live camera capture, screen recording and real calls between devices remain unverified. Expect latency on slower hosts. The local profile browser lacks calls. See [native group calling](../../README.md#make-a-native-group-call) for online communities.

## Hosting and storage

On Mac the default directory is `~/Library/Application Support/Pulse Blood`. An older `server.json` is imported when database state is absent. It remains untouched. New changes go to `pulse.db/`. **profiles.json** contains local profile information and may include plaintext account keys. Keep these files private. Stop the host before copying the directory. Use one host per data directory. Closing the Mac app stops its embedded host.

For a separate test instance, from the directory containing Pulse Blood.app run

```sh
PULSE_HOME="$(mktemp -d)" "./Pulse Blood.app/Contents/MacOS/Pulse" --serve 127.0.0.1:48737
```

Open [the second host](http://127.0.0.1:48737/). The standalone Windows and Linux hosts take an optional address directly, without `--serve`. Their default directory is `PulseData` under the working directory. Set `PULSE_HOME` to override it. `GET /health` returns `Pulse OK`. It confirms the process is answering requests.

For a private network test, place the certificate chain and matching private key in the host’s data directory as `chain.pem` and `key.pem`. The client needs the issuing CA in `ca.pem` before launch. Keep private keys on the host. Browsers and mobile devices must already trust the certificate. Replace the example name and address with the real host and configure DNS. The hostname must match the certificate. Start the server and client on separate machines.

```sh
"./Pulse Blood.app/Contents/MacOS/Pulse" --serve tls://chat.example.test@192.0.2.10:48737
"./Pulse Blood.app/Contents/MacOS/Pulse" --connect tls://chat.example.test@192.0.2.10:48737
```

The corresponding browser address is `https://chat.example.test:48737/`. Remote plaintext listeners and connections are refused.

### Backup and restore

Quit the host first. Use a new archive path, then restore into a fresh directory. These commands also work with the portable hosts. The archive includes server accounts, password verifiers, messages and attachments. It is unencrypted. Store it privately. Browser sessions, device links, push tokens and registered OAuth clients are excluded. Password and authenticator data remain sensitive. Back up the desktop profile file, Keychain and any certificate keys separately.

```sh
"./Pulse Blood.app/Contents/MacOS/Pulse" --backup ./pulse-backup.json
PULSE_HOME=./restored "./Pulse Blood.app/Contents/MacOS/Pulse" --restore ./pulse-backup.json
PULSE_HOME=./restored "./Pulse Blood.app/Contents/MacOS/Pulse" --serve 127.0.0.1:48737
```

### Build and verify

Use Blood 0.0.25 on Apple silicon with macOS developer tools. First build libjuice and set LIBRARY_PATH as described in the [project build steps](../../README.md#get-the-code). In the `pulse` directory run

```sh
blood check
blood test
blood build -o ./Pulse
```

For the optional archive test, set `PULSE_ARCHIVE_TEST=1`. This writes one encrypted synthetic message to a new room at the hosted endpoint. For local integration tests use an empty loopback host at port 48922 and a separate disposable TLS host at `tls://localhost@127.0.0.1:48921` with a trusted test CA. The first server must have no accounts. The audio test sends silence to the default output. The test suite never enables the camera, microphone or screen capture.

```sh
PULSE_TEST_ENDPOINT=127.0.0.1:48922 PULSE_TEST_CA=/path/to/ca.pem PULSE_TEST_SILENT_OUTPUT=1 BLOOD_NO_VERDICT_CACHE=1 blood test --show-output
```

The source ZIP includes separate desktop and mobile packages, operator examples and portable host source. See [host operations and the bot API](OPERATIONS.md). See [the verification and outstanding work](RELEASE.md) for the release boundaries.
