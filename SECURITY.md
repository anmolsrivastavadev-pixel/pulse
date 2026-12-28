# Pulse preview security

Treat this as experimental software. Neither Pulse nor its encryption implementation has had an independent security audit. Use disposable accounts and low-sensitivity conversations.

## Signed desktop communities

Community invites grant read access to every channel and historical version in the encrypted log. Roles, locks, hide actions and mutes are app-level controls. A hidden message persists in earlier events. Someone with a code can forward it, impersonate a display name with a different signing key, bypass the interface or consume the available quota. Move to a new community if a code leaks.

The app signs an event with the device's Ed25519 key and encrypts it with AES-GCM before sending it to the Blood service. The service checks the community permit, stores ciphertext and assigns ordering. It can observe timing, sizes, access tokens, identifiers and addresses. The app trusts server ordering. This design has no forward secrecy or recovery for a lost owner signing key. Short device labels help compare senders but do not establish real-world identity.

The operator Mac stores its issuer key as a private file in the Pulse Blood data directory. Mac signing keys and saved codes use Keychain. The profile list can include community titles. Windows and Linux use local signing key files in the user's private profile directory. Protect those files and your OS account. A copied code, clipboard history, private key or unlocked session may grant access. Calls open a separate browser room with a channel-specific link. No community history is sent to that web room.

## Legacy web invite rooms

A full link is a shared secret. The Mac app derives separate archive-access and encryption values from the link and uses the browser edition’s authenticated encryption format. The URL fragment stays on the client during a normal website request. The app passes archive authorization and encrypted messages to the system HTTPS client through standard input.

Everyone with the invite can read the archive and create messages under any display name. The archive operator can observe access patterns, identifiers, request timing and message sizes, and may drop or replay records. There is no verified sender identity, key rotation or forward secrecy. If a link leaks, move to a new room. Previously downloaded messages may remain available.

Saving a favorite replaces the previous room in macOS Keychain. Copying an invite puts the secret on the clipboard. The optional pre-existing friends invite is a plaintext file on the Mac. Local recent-history and pending files contain encrypted records. Reopening a room requires its full link. See the [web security notes](https://github.com/anmolsrivastavadev-pixel/pulse/blob/web-compat/SECURITY.md) for peer connections and browser storage.

## Profile servers

Keep the default loopback binding for local use. Use authenticated TLS on a trusted test network for remote testing. Anyone who can register first takes ownership of Pulse HQ. The host can access ordinary messages, files and relayed calls. Locked Mac DMs support encrypted text with an out-of-band shared key. Channel roles restrict access through the server and cannot retract previously delivered data.

Protect the data directory, backups, profile keys, sessions, invite codes, webhook tokens and private keys. Use Keychain for profile keys when possible. Files in the data directory can contain account secrets. Do not upload them to issue trackers. Downloaded builds are development previews without distribution signing or notarization. Review and build the source if your system blocks a binary.

## Reporting

If GitHub offers **Report a vulnerability** in the Security tab, use private reporting. Otherwise open a minimal issue requesting a private contact channel. Omit sensitive details, real user information, room links and proof-of-concept payloads.
