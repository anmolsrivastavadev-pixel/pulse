# Pulse preview security

Treat this as experimental software. Neither Pulse nor its encryption implementation has had an independent security audit. Use disposable accounts and low-sensitivity conversations.

## Signed communities

Community invites grant read access to every channel and historical version in the encrypted log. Roles, locks, hide actions and mutes are app-level controls. A hidden message persists in earlier events. Someone with a code can forward it, impersonate a display name with a different signing key, bypass the interface or consume the available quota. Move to a new community if a code leaks.

The app signs an event with the device's Ed25519 key and encrypts it with AES-GCM before sending it to the Blood service. The service checks the community permit, stores ciphertext and assigns ordering. It can observe timing, sizes, access tokens, identifiers and addresses. The app trusts server ordering. This design has no forward secrecy or recovery for a lost owner signing key. Short device labels help compare senders but do not establish real-world identity.

The operator Mac stores its issuer key as a private file in the Pulse Blood data directory. Mac signing keys and saved codes use Keychain. The profile list can include community titles. Windows and Linux use local signing key files in the user's private profile directory. Protect those files and your OS account. A copied code, clipboard history, private key or unlocked session may grant access. Android and iOS store the signing key and encrypted cache in the app sandbox. Reopening the room needs its full code. Backups or another person with device access may expose these files.

## Optional community alerts

Built-in alerts require a running Pulse client. While enabled they use fixed text in the operating system notification center. Notifications can appear on the lock screen. Pulse checks the signed archive before displaying an activity alert. The initial history load and repeated events stay quiet. An incoming notification hint never authorizes a call, sends a message or downloads an arbitrary URL.

The Mac owner can opt in to live push for the group. When this is enabled, signed-in native clients with alerts on subscribe to the derived topic at ntfy.sh. Disable alerts locally to avoid this subscription. The Mac preference is shared across communities. The other native clients save a per-community preference. Updated clients request one generic notification on a new post or group invitation. The archive sends a derived topic and fixed text to ntfy.sh. The provider and subscribers can learn timing and link events. The provider can also see subscriber network addresses. Anyone with the topic can read or forge alerts. Keep it private, including clipboard history. Never use an alert as proof of a message or caller. Check the signed event in Pulse.

The owner setting is enforced by cooperating clients. The server cannot inspect encrypted event types. A modified client with a valid permit can set the notification flag. Disabling alerts stops future requests from synced clients. Unsubscribe in ntfy to stop receiving them. No Pulse device tokens are registered with Apple or Google.

## Native community calls

Joining a group sets up direct routes to the other participants, including people who enter during the three-minute join window. A new connection pauses local sharing. Verify the list again before turning the microphone or camera back on. Every connected device can record what it receives. Headphones are recommended. Keep the app open and hang up when done. Phone backgrounding interrupts capture.

### Pairwise transport

Only accept calls from people you trust. Check the device key through a separate trusted channel. Direct calls disclose IP addresses to the other participant. The client contacts Google's STUN server to discover a public route. A peer may learn local network addresses too. No TURN relay is configured.

The community archive carries signed offers, replies and encrypted ICE descriptions. All invite holders can observe call participants and timing. For each pair the two devices derive direction-specific keys from fresh X25519 key pairs with HKDF-SHA256. The call identifier and participating device identifiers bind the keys to the session. ICE descriptions and media use AES-GCM with distinct nonce fields. The receiver discards invalid packets, replays and incomplete frames. The archive does not carry audio or video. This protocol has no independent security review. The app does not verify a real-world identity or guarantee secure erasure.

The separate browser call buttons open a channel-specific web room. The browser receives its room secret. Anyone with the community code can derive that link. The browser edition has its own calling and encryption model. No community history is sent to that web room.

## Legacy web invite rooms

A full link is a shared secret. The Mac app derives separate archive-access and encryption values from the link and uses the browser edition’s authenticated encryption format. The URL fragment stays on the client during a normal website request. The app passes archive authorization and encrypted messages to the system HTTPS client through standard input.

Everyone with the invite can read the archive and create messages under any display name. The archive operator can observe access patterns, identifiers, request timing and message sizes, and may drop or replay records. There is no verified sender identity, key rotation or forward secrecy. If a link leaks, move to a new room. Previously downloaded messages may remain available.

Saving a favorite replaces the previous room in macOS Keychain. Copying an invite puts the secret on the clipboard. The optional pre-existing friends invite is a plaintext file on the Mac. Local recent-history and pending files contain encrypted records. Reopening a room requires its full link. See the [web security notes](https://github.com/anmolsrivastavadev-pixel/pulse/blob/web-compat/SECURITY.md) for peer connections and browser storage.

## Profile servers

Keep the default loopback binding for local use. Use authenticated TLS on a trusted test network for remote testing. Anyone who can register first takes ownership of Pulse HQ. The host can access ordinary messages, files and relayed calls. Locked Mac DMs support encrypted text with an out-of-band shared key. Channel roles restrict access through the server and cannot retract previously delivered data.

Protect the data directory, backups, profile keys, sessions, invite codes, webhook tokens and private keys. Use Keychain for profile keys when possible. Files in the data directory can contain account secrets. Do not upload them to issue trackers. Downloaded builds are development previews without distribution signing or notarization. Review and build the source if your system blocks a binary.

## Reporting

If GitHub offers **Report a vulnerability** in the Security tab, use private reporting. Otherwise open a minimal issue requesting a private contact channel. Omit sensitive details, real user information, room links and proof-of-concept payloads.
