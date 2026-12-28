# Pulse 0.11.0 · Private preview

On a Mac, open Pulse, pick your name and choose **Try a chat**. This works offline. It creates a conversation with a built-in bot visible only to your profile through the app. Other people on the internet cannot reach this Mac through Pulse’s default settings.

## Verification

| Area | Working in this build | Still needed |
| --- | --- | --- |
| Hosting | Local host, certificate-based remote connections, a private Linux service example, offline backup and restore | Public domain, trusted public certificate, managed hosting, replication and failover |
| Calls | Mac audio, camera and screen paths, adaptive JPEG streaming and single-path echo cancellation | Calls across physical devices, speaker and room testing, mobile calls and congestion tuning |
| Security | Browser authenticator codes, email verification queue, optional shared-key encrypted text between two Macs | Live mail server setup, comprehensive account protection, audited encryption and independent review |
| Mobile | Android test APK, iOS Simulator build, unsigned iPhone build, opt-in Apple sandbox push registration and delivery code | Physical devices, signed Apple provisioning, live push tests, Android push and store releases |
| Desktop | Mac app, Win32 and GTK 3 text chat clients, portable hosts | Native Windows and Linux runtime tests, full client features and distribution signing |
| Gaming | Opt-in Mac game recognition and floating status window | Live game compatibility checks, exclusive full-screen support, other platforms |
| Bots | Owner portal, OAuth device authorization, scoped posting and polling for new messages | Additional events, reliable replay across deletions, outbound event delivery, public app review |
| Operations | Protected metrics, service examples, signed update staging, local load run | Managed alerts, release feed and automatic installation, notarization, sustained internet load testing |

### Checks performed

- Blood 0.0.25 built the Mac app and passed 36 tests with separate plain and TLS loopback hosts and silent audio output. These cover synthetic image buffers, generated PCM, a known authenticator test vector, replay prevention, encrypted DM separation, rejection of plaintext, update signatures and private practice chats. The hardware microphone, camera and screen were never captured.
- In a disposable Mac profile, opening **Try a chat** displayed the bot greeting. A separate 0.10.0 test database kept its history through upgrade, backup and restore. Existing profiles appeared in the ordinary Mac picker after upgrade.
- HTTPS scenarios covered invitations, edits, pins, locks, moderation, webhook revocation, 4 MiB file round trips, wrong origins, two-step authentication, mail codes from a private test outbox, read-only and posting bot grants, cursor isolation, revocation, metrics access and synthetic notification enrollment and cancellation. No external mail or push was sent.
- A 40-worker local run on eight test profiles completed 96 writes and 2,048 reads. Read throughput was 2,218 requests per second. The 95th percentile was 39.7 ms for reads and 276.4 ms for writes. This is a single small loopback sample without TLS. The service processes requests serially, holds history in memory and caps connections at 64. A slow write or password operation can delay other clients.
- The Linux and Windows executables were cross-compiled. Binary inspection confirmed the GTK 3 and Win32 imports. Shared client logic signed in, posted, changed rooms and disconnected on macOS. The platform windows themselves have not run on their target systems.
- A disposable iOS Simulator reached the sign-in page over test HTTPS and Android Emulator reached it using a redirected port. The iPhone binary was linked against the device SDK. It lacks a distribution identity and provisioning profile.
- A temporary independent signing key produced a test manifest. Pulse staged the matching bytes and rejected a repeat sequence. The Mac ZIP passed extraction and local signature verification. The Android APK passed signature verification.

### Release boundary

The application logic and platform bindings are Blood. The web interface is generated HTML and CSS. OS frameworks provide the UI and devices. Optional mail and push delivery use system tools. The [Blood project](https://blood-lang.org/) flags its cryptography and TLS as unaudited. Use test accounts on trusted networks. No public service, production certificate, independent audit or store approval is included.

