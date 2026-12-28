# Operating a private Pulse preview

You can skip this guide for the Mac app. Open Pulse and choose **Try a chat**. The controls below are for the operator of a separate test host.

## Network and storage

A single Pulse process owns one local data directory. Do not start multiple writers against a network volume. Keep the default listener on loopback. For private network testing, first create the owner locally, stop the process, place a trusted TLS certificate chain and private key in the host directory and restrict network access to the testers. Back up offline before changes. The deployment folder contains an example Linux service that defaults to loopback, a local metrics collector configuration and alert rules. The service has no automatic public listener. No cluster or DNS service is provisioned.

- `GET /health` checks that the process can respond.
- To opt into Prometheus scraping, put a fresh random 32-byte secret as 64 hexadecimal characters in `metrics.key` under PULSE_HOME. Keep the file private. Use the same bearer value in the collector credentials file. `GET /metrics` returns aggregate counts only. The request counter tracks routed traffic and excludes watchers and direct upload handling. The alert rule needs an operator-configured notification destination.
- The host keeps test account data and may include plain credentials in state, queues and exports. Use private directories and a restricted service account. Keep keys and backups outside distribution archives.

## Delivery is opt-in

The host never invokes a mail or push provider in its request loop. A separate worker invocation, `Pulse --deliver` or `./pulse-linux --deliver`, processes the local queues once. Use the same absolute PULSE_HOME and service identity. Run only when the intended delivery providers and recipients are authorized. For regular operation schedule a single worker every minute. Failed jobs stay queued until retry or expiry. The queues are best effort and may coalesce or lose work during concurrent changes or a crash.

- For verification mail, create the private `outbox` directory with mode 0700 and configure the machine’s sendmail-compatible MTA. The worker passes the message to /usr/sbin/sendmail on stdin. The server stores a hash of the code and enforces a ten-minute lifetime. Mail delivery is disabled without the directory. Verification confirms control of the address and does not grant password recovery.
- For Apple development push, create the private `push` directory with mode 0700. Supply an Apple sandbox provider certificate and matching key as a protected `apns.pem` file. The worker expects /usr/bin/curl with HTTP/2 and PEM support. The default topic is chat.pulse.blood.preview. The worker queues at most one generic alert per linked session for direct messages. Jobs expire after two minutes or at session expiry. Never enable the worker against synthetic tokens. No provider credentials or live provider tests are included. See [Apple’s registration documentation](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns).

## Bot API

A server owner opens **Developers** in a channel in the browser. Register an app and select read-only or read and post. There is a maximum of eight apps per channel. DMs are excluded. Only use this flow on loopback or a verified HTTPS host.

1. From a non-browser client, send an application/x-www-form-urlencoded POST to `/oauth/device` with the registered `client_id` and exact `scope` of `events.read` or `events.read messages.write`. Keep the device code secret. Show the owner the returned user code and verification URI.
2. The owner signs in, visits the verification URI, checks the requested channel and scope and approves the code. The code expires after ten minutes.
3. At intervals of at least five seconds POST the same form content type to `/oauth/token` with `client_id`, `device_code` and `grant_type=urn:ietf:params:oauth:grant-type:device_code`. Wait on authorization_pending and back off on slow_down. Exchange succeeds once. This flow follows the [OAuth device grant](https://www.rfc-editor.org/rfc/rfc8628). A grant replaces the previous bearer token for that app.
4. Use `Authorization: Bearer <access_token>` for `GET /api/events?after=0`. Store the returned cursor after processing each batch and supply it as the next after parameter. Each batch includes up to 32 current messages created since approval. This is a polling subscription over retained posts. Deleted messages disappear, and edits do not generate separate events. Avoid replying to bot posts with author 0.
5. With write scope, POST a text/plain body to `/api/messages`. Posting is limited to 2,100 bytes. Grants last an hour. **Revoke and remove** invalidates the app immediately.

## Signed update staging

The normal Mac launch and portable host startup automatically check a local incoming directory only when `update.pub` exists. Operators can also run `--stage-update`. No update provider is configured by default. Keep the trusted public key and local sequence file separate from the incoming feed.

- Provision a trusted Ed25519 public key as 64 hex digits in `update.pub`. Place release.json, release.sig and release.zip in `incoming/`. The signature is the 64-byte Ed25519 signature of the exact JSON file bytes, encoded as 128 hex digits. The private signing key stays offline.
- The manifest fields are sequence (integer above 11 and the last accepted sequence), platform (macos-arm64, linux-x64 or windows-x64), sha256 (lowercase hex of the archive) and expires (Unix seconds). Files are limited to 128 MiB.
- Successful verification creates Pulse-{sequence}.zip and records the sequence. The program never executes staged bytes. Download, platform signing, notarization, installation and rollback remain release engineering tasks. Do not provision this as a production trust mechanism before independent review.

