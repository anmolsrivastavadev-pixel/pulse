# Pulse Friends for Mac

## Invite your friends

1. Open **Pulse Friends** in your Mac’s Applications folder. Keep the window open and your Mac awake and connected. Click **Refresh** if it still says **Connecting** after a few seconds.
2. Click **Open my chat** to join as Host. This opens a tab on your Mac. Keep that address private. You can reopen your host tab with the same button.
3. Once you see **Invite ready**, click **Copy invite link**. Send the whole link privately to people you trust. Anyone with a copy can join and see shared history.
4. Friends open the link in their phone or computer browser, choose a display name and save their profile key in a password manager. Each key belongs to one person. Never send it to anyone. Select **I saved my key · Open Pulse** to chat in #general.

## If someone loses access

- The free [localhost.run relay](https://localhost.run/docs/free-tier) can change the address even during a chat. Click **Copy invite link** again and send the newest link. Only use a current link from the host.
- A returning friend opens that link, selects **Already joined? Use your profile key**, then enters their saved key. A lost key cannot be recovered here.
- Some Wi-Fi networks block the free address. Try mobile data. Slow replies can also be caused by the relay’s free speed limit.
- If an invite leaks, select **Replace invite** and confirm. This cuts off visitors using the old invite. Send the new link only to people you still want in the chat. History and profiles remain.
- **Stop sharing** closes Pulse Friends. Opening it again starts another session with a new link and your saved chat history.

## What is shared

This is a small-group browser chat preview with channels, direct messages, replies and file sharing. Calls and video are unavailable here. The Mac stores the new chat separately from the original Pulse app in `~/Library/Application Support/Pulse Friends`. Keep this folder private. To back it up, stop sharing and copy the entire folder to secure storage.

The relay handles HTTPS and may reveal your public IP address to visitors. The host and relay can read messages and files, including DMs. There is no end-to-end encryption. Keep sensitive content out of this chat. This build has no independent security audit or uptime guarantee.

Limits include 64 profiles counting the host, 20,000 posts and 4 MiB per file with about 32 MiB total for attachments.

## Build and test

The Mac controller and chat service use Blood 0.0.25. The controller uses macOS OpenSSH for the free relay and pbcopy for the clipboard. From this directory use `blood check`, `blood test` and `blood build -o Pulse`. Starting the executable starts sharing. For a separate test profile set `PULSE_FRIENDS_HOME` to a fresh private directory and stop any other Pulse Friends instance first. The app binds to 127.0.0.1 on port 49765. The distributed Apple silicon build is locally signed and has not been notarized.
