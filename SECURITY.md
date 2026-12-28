# Pulse preview security

Treat this as experimental software. Neither Pulse nor its encryption implementation has had an independent security audit. Use disposable accounts and low-sensitivity conversations.

## Online invite rooms

A full link is a shared secret. The Mac app derives separate archive-access and encryption values from the link and uses the browser edition’s authenticated encryption format. The URL fragment stays on the client during a normal website request. The app passes archive authorization and encrypted messages to the system HTTPS client through standard input.

Everyone with the invite can read the archive and create messages under any display name. The archive operator can observe access patterns, identifiers, request timing and message sizes, and may drop or replay records. There is no verified sender identity, key rotation or forward secrecy. If a link leaks, move to a new room. Previously downloaded messages may remain available.

Saving a favorite replaces the previous room in macOS Keychain. Copying an invite puts the secret on the clipboard. The optional pre-existing friends invite is a plaintext file on the Mac. Local recent-history and pending files contain encrypted records. Reopening a room requires its full link. See the [web security notes](https://github.com/anmolsrivastavadev-pixel/pulse/blob/web-compat/SECURITY.md) for peer connections and browser storage.

## Profile servers

Keep the default loopback binding for local use. Use authenticated TLS on a trusted test network for remote testing. Anyone who can register first takes ownership of Pulse HQ. The host can access ordinary messages, files and relayed calls. Locked Mac DMs support encrypted text with an out-of-band shared key. Channel roles restrict access through the server and cannot retract previously delivered data.

Protect the data directory, backups, profile keys, sessions, invite codes, webhook tokens and private keys. Use Keychain for profile keys when possible. Files in the data directory can contain account secrets. Do not upload them to issue trackers. Downloaded builds are development previews without distribution signing or notarization. Review and build the source if your system blocks a binary.

## Reporting

If GitHub offers **Report a vulnerability** in the Security tab, use private reporting. Otherwise open a minimal issue requesting a private contact channel. Omit sensitive details, real user information, room links and proof-of-concept payloads.
