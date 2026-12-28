# Pulse Blood 0.15.0 · Release checks

## Online communities

The live Blood archive on Vercel and the older web rooms can operate independently of the owner’s Mac. The table below describes the separate profile server and longer-term release goals.

- The Mac package passed 57 tests with local TLS, synthetic media, silent output, live web history, cloud community sync and an isolated offline queue enabled. A guest posted to a signed channel and a fresh client recovered that post without an active owner session.
- Four backend tests passed. The live service rejected an invalid permit. An overlapping-write test retained all three confirmed writes and returned a conflict for the fourth.
- Both assembled desktop clients passed four model and protocol tests on the Mac and cross-compiled for x64. Physical Windows and Linux runtime tests are still needed.
- Android and iOS exchanged signed messages in an isolated live community. Each emulator displayed both messages with no pending deliveries. Four shared protocol and worker tests passed for each staged phone package on the Mac. The iOS host test excludes the UIKit launch entry. The simulator test used an injected disposable invite. No real conversation or signing secret is shipped in the binaries.
- A Mac test exchanged three signed setup events through the online archive, established local ICE, verified muted defaults and hung up. Local agents exchanged synthetic audio and fragmented video bytes. Tests also covered tampering, reordered fragments, stale invitations, blocked peers and replay rejection. Set PULSE_ICE_TEST=1 to enable local transport tests. PULSE_CALL_TEST=1 additionally needs PULSE_TEST_ISSUER and an empty PULSE_TEST_CLUB_DIR. This consumes hosted archive operations.
- Native mobile calling, a media relay, server-enforced community access controls, independent audit and guaranteed availability are outside this preview.


On a Mac, open Pulse, pick your name and choose **Try a chat**. This works offline. It creates a conversation with a built-in bot visible only to your profile through the app. Other people on the internet cannot reach this Mac through Pulse’s default settings.

## Verification

| Area | Working in this build | Still needed |
| --- | --- | --- |
| Hosting | Local host, certificate-based remote connections, a private Linux service example, offline backup and restore | Public domain, trusted public certificate, managed hosting, replication and failover |
| Calls | Mac audio, camera and screen paths, adaptive JPEG streaming and single-path echo cancellation | Calls across physical devices, speaker and room testing, mobile calls and congestion tuning |
| Security | Browser authenticator codes, email verification queue, optional shared-key encrypted text between two Macs | Live mail server setup, comprehensive account protection, audited encryption and independent review |
| Mobile | Android and iOS native text clients, signed test APK, simulator and unsigned iPhone builds | Physical devices, signed Apple provisioning, mobile push and store releases |
| Desktop | Mac app, Win32 and GTK 3 text chat clients, portable hosts | Native Windows and Linux runtime tests, full client features and distribution signing |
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

