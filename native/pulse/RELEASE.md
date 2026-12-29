# Pulse Blood 0.17 · Release checks

## Windows 0.17.1

The [0.17.0 Windows diagnostic](https://github.com/anmolsrivastavadev-pixel/pulse/actions/runs/52414058050) reproduced Windows error 126 for both GStreamer DLLs. The same loader accepted both libraries when given native Windows paths. [Windows 0.17.1](https://github.com/anmolsrivastavadev-pixel/pulse/releases/tag/v0.17.1) uses those paths and reports missing core and app libraries separately. All 12 staged client tests passed. Other platforms remain on 0.17.0.

The [Windows Server 2025 and Ubuntu 24.04 checks](https://github.com/anmolsrivastavadev-pixel/pulse/actions/runs/52414683369) verified archive checksums, native windows and local host health. On both systems, `--check-media` returned the same 960 bytes of PCM it received at 16 kHz, then encoded and decoded a 320 × 240 JPEG to 230,400 bytes of RGB. Windows used GStreamer 1.28.10. The checks used synthetic sources and memory buffers. They did not exercise real devices or make a network call.

## Native alerts and portable community tools

- The Mac build passed 63 tests with separate local HTTP and TLS hosts, the live community archive, a disposable push topic, local group ICE and synthetic media. The installed app passed ad hoc signature verification and launched with an isolated profile. Six cloud tests passed.
- An isolated live test opened the built-in WebSocket listener on a new topic. A signed post sent through the production archive triggered the listener. The receiving test client refreshed, verified and decrypted the post, produced one generic notification and suppressed it on replay. The test used no existing friends or conversations.
- The Windows and Linux staging packages each passed 12 tests on the build Mac. Shared tests cover search, filtering, ambiguous IDs, blocking, permission checks, opt-in state and fixed notification text.
- On an Android 15 emulator a disposable room received a new signed post. A QA build with the invite prefilled displayed the Android system permission prompt, toggled alerts and showed a generic system notification after foreground refresh. Tapping the notification returned to chat and `/help` opened the command list. Background sync reported offline during the test. The separate release APK launched and passed signature and alignment checks.
- The iOS staging package passed ten host tests. In the iOS 27 simulator a separate test build requested permission, connected to a disposable ntfy topic and displayed the native **Group call started** banner for a simulated call. An automated UI check switched alerts on and back off. The published simulator package passed signature verification and opened the ordinary invite screen. There was no remote APNs delivery test. The iPhone package is unsigned.
- Native clients can surface notifications while running. An active subscription connects directly to ntfy.sh. Providers can see activity metadata. No APNs or FCM registration is configured for the public service. An operating system can suspend or terminate mobile apps and interrupt live alerts.
- For a local test, use the [Mac build instructions](../../README.md#get-the-code). To also exercise the real notification service, set PULSE_LIVE_ALERT_TEST=1 when running the tests. This publishes one generic message on a new disposable topic.

## 0.16 group calling and community notifications

- On one Apple silicon Mac, an Android emulator, an iPhone simulator and a non-graphical Mac client joined the same disposable community call through the live service. All three reported three participants. The two phone clients continued after the Mac client left. The simulator test injected an invite and actions in a separate test build. Release builds use the ordinary invite field.
- Video from the emulated Android front camera appeared in the iOS app. Messages synchronized in both directions. Android kept the connection through a camera permission prompt. Moving Pulse to the background stopped the video and returning left it off. No real microphone or camera was used.
- All 60 Mac tests passed with local TLS and plaintext hosts, live archive and signed community checks, a temporary queue, synthetic media and silent playback. The three-person transport test verified six ICE endpoints, muted defaults, synthetic voice and fragmented payload delivery and departure. Set PULSE_ICE_TEST=1 and PULSE_TEST_CLUB_DIR to an empty temporary directory to include this test. The hosted tests also require the operator key and consume quota.
- Six archive tests passed. The ntfy checks used a simulated HTTP provider. They exercised fixed generic content, a successful request, rate limiting, failed storage writes and preservation of a successful storage receipt. A separate live check published a generic test alert to a disposable random ntfy topic and retrieved the expected message after a short delay. Device lock-screen delivery remains unverified.
- After deployment a new disposable community enabled ntfy and sent a signed, encrypted test post. Both records synced back. A poll of the derived topic returned exactly one generic Pulse alert. This verifies the live service through ntfy. Phone notification permissions and delivery remain device-specific.
- The [desktop release checks](https://github.com/anmolsrivastavadev-pixel/pulse/actions/runs/52410172690) downloaded the public Windows and Linux ZIPs and verified their SHA-256 hashes. Both local hosts returned healthy responses. Ubuntu 24.04 opened the GTK window on a virtual display. Windows Server 2025 UI Automation detected the Pulse window and Connect, Group call, Mic on and Video on buttons. These tests did not open a media device.
- Both assembled x64 desktop clients passed eight host-side tests each and cross-compiled. Seven tests passed on a host copy of the iOS package without its UIKit launch entry. The signed Android test APK and iOS simulator package launched. The iPhone hardware build is unsigned.
- The native applications keep calls in a direct peer mesh. Bandwidth and setup events increase with group size. A TURN relay, a large-group media server and built-in OS push registration are absent. Quiet channels may need manual refresh. Phone clients show one incoming video at a time.
- The online archive and separate web rooms work while the owner’s Mac is off within free quotas. The private profile server requires its own running host.

On a Mac, open Pulse, pick your name and choose **Try a chat**. This works offline. It creates a conversation with a built-in bot visible only to your profile through the app. Other people on the internet cannot reach this Mac through Pulse’s default settings.

## Verification

| Area | Working in this build | Still needed |
| --- | --- | --- |
| Hosting | Local host, certificate-based remote connections, a private Linux service example, offline backup and restore | Public hosting for the private profile server, replication and failover |
| Calls | Native community calls and Mac screen sharing, adaptive JPEG streaming and single-path echo cancellation | Physical device calls, speaker and room testing, cross-network reliability and congestion tuning |
| Security | Browser authenticator codes, email verification queue, optional shared-key encrypted text between two Macs | Live mail server setup, comprehensive account protection, audited encryption and independent review |
| Mobile | Native mobile chat, group calls, notification controls, live subscriptions and test packages | Physical devices, signed Apple provisioning, reliable closed-app push and store releases |
| Desktop | Mac app, Win32 and GTK 3 chat and call clients, portable hosts | Live calls with real devices on Windows and Linux, full client features and distribution signing |
| Gaming | Opt-in Mac game recognition and floating status window | Live game compatibility checks, exclusive full-screen support, other platforms |
| Bots | Owner portal, OAuth device authorization, scoped posting and polling for new messages | Additional events, reliable replay across deletions, outbound event delivery, public app review |
| Operations | Protected metrics, service examples, signed update staging, local load run | Managed alerts, release feed and automatic installation, notarization, sustained internet load testing |

### 0.13 checks

- All 46 Mac tests passed with isolated loopback and TLS hosts, silent audio output, synthetic JPEG and PCM frames, and a live encrypted archive round trip. A browser fixture decrypted and re-encoded byte for byte. The Mac room picker created an isolated online room.
- A local relay delivered frames from eleven simulated speakers to a twelfth user. A separate routing test allocated and reused 16 playback slots without opening microphones. These tests measure routing only.
- On restart the server retained a restricted channel, member grant, file and reaction. Revoking access kept the member out. Automated checks also cover thread inheritance and rejoining after removal.
- A local 40-worker exercise sent 96 writes followed by 2,048 reads. The read phase reached about 4,394 requests per second with 14.7 ms p95 latency. The write p95 was 165.2 ms. This short local test does not predict public performance.
- Two tests passed on the assembled portable host. The Windows and Linux client packages each passed their model test on the Mac and cross-compiled for x64. The target operating systems have not been exercised here.
- Web compatibility is limited to shared-link text rooms in Pulse Online. Cloud calls still require the separate browser client. This preview has no uptime or retention guarantee.

### Earlier checks on 0.11 and prior builds

- Blood 0.0.25 built the Mac app and passed 36 tests with separate plain and TLS loopback hosts and silent audio output. These cover synthetic image buffers, generated PCM, a known authenticator test vector, replay prevention, encrypted DM separation, rejection of plaintext, update signatures and private practice chats. The hardware microphone, camera and screen were never captured.
- In a disposable Mac profile, opening **Try a chat** displayed the bot greeting. A separate 0.10.0 test database kept its history through upgrade, backup and restore. Existing profiles appeared in the ordinary Mac picker after upgrade.
- HTTPS scenarios covered invitations, edits, pins, locks, moderation, webhook revocation, 4 MiB file round trips, wrong origins, two-step authentication, mail codes from a private test outbox, read-only and posting bot grants, cursor isolation, revocation, metrics access and synthetic notification enrollment and cancellation. No external mail or push was sent.
- A 40-worker local run on eight test profiles completed 96 writes and 2,048 reads. Read throughput was 2,218 requests per second. The 95th percentile was 39.7 ms for reads and 276.4 ms for writes. This is a single small loopback sample without TLS. The service processes requests serially, holds history in memory and caps connections at 64. A slow write or password operation can delay other clients.
- The Linux and Windows executables were cross-compiled. Binary inspection confirmed the GTK 3 and Win32 imports. Shared client logic signed in, posted, changed rooms and disconnected on macOS. The platform windows themselves have not run on their target systems.
- A disposable iOS Simulator reached the sign-in page over test HTTPS and Android Emulator reached it using a redirected port. The iPhone binary was linked against the device SDK. It lacks a distribution identity and provisioning profile.
- A temporary independent signing key produced a test manifest. Pulse staged the matching bytes and rejected a repeat sequence. The Mac ZIP passed extraction and local signature verification. The Android APK passed signature verification.

### Release boundary

The application logic and platform bindings are Blood. The web interface is generated HTML and CSS. OS frameworks provide the UI and devices. Optional mail and push delivery use system tools. The [Blood project](https://blood-lang.org/) flags its cryptography and TLS as unaudited. Use test accounts on trusted networks. The public community archive is separate from the profile server. The profile server has no public deployment or production certificate included. Independent audit and store approval remain open.

