# Pulse

[**Open Pulse**](https://anmolsrivastavadev-pixel.github.io/pulse/) · [How it works](#how-it-works) · [Development](#development)

Pulse is an open-source chat app with encrypted message history. The web edition has no fixed participant cap. Direct connections use more bandwidth and CPU as groups grow. The web edition runs in your browser, including when the person who created the room is offline.

## Start a conversation

1. Open Pulse in a current browser, enter a nickname and click **Create room**.
2. **Copy invite link**, save it somewhere private and send the entire link to your friends. Use this same link every time. Opening the public home page and creating another room gives you a separate conversation.
3. Use **#general**, **#games** and **#random** for text. Everyone with the invite can see all three channels and recent history.
4. Wait for **Encrypted history synced** before closing. Click **Load older messages** to page back or **Refresh history** to check for missed messages. An unsent post stays queued on this device when browser storage is available. Reopen the same room in the same browser to retry after a disconnect.
5. Click **Voice** or **Video** and allow device access. Each friend who wants to participate joins the call in the same room. You can mute, toggle video or hang up. The call spans all channels. Hang up to release devices.

## How it works

GitHub Pages serves static files over HTTPS. The originator's computer is never a server for this edition. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), relay availability and your network still apply. No guaranteed uptime or permanent hosting commitment is provided.

- The Blood [room core](client/core) runs as WebAssembly. It validates, orders and deduplicates messages. Browser JavaScript binds the UI, storage, Web Crypto, media and [Trystero](https://trystero.dev/docs/identity/) networking.
- Each browser encrypts messages before sending them to the [history service](backend). Neon Postgres retains them across offline sessions. The browser also caches the latest 100 locally for fast startup. Existing web rooms keep their invites. A returning browser uploads its available previous history encrypted. Older messages already lost from every device cannot be recovered.
- There is no automatic expiration or server-side message count cutoff. The [Neon Free plan](https://neon.com/docs/introduction/plans) and [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) have finite storage, transfer and compute quotas. Quotas, outages or a service ending can interrupt saves or access. There is no independent backup or promise of permanent retention.
- Live text and calls travel over direct encrypted WebRTC connections. Calls are never archived by Pulse. Public Nostr relays help browsers find each other. A restrictive network can prevent direct calls and chat. Try mobile data or another network. No TURN service is provisioned.
- This is an experimental peer-to-peer room. A room member can forward the invite, copy history, choose someone else's name or supply misleading history. Use a new room if an invite leaks. Read [the security model](SECURITY.md) before sharing sensitive information.

## Development

Use Node.js 24, Blood 0.0.25 and LLVM wasm-ld. Set BLOOD_WASM_LD to the linker path if needed. To run the checked-in static build, serve the docs directory on localhost. A secure origin is required for media devices.

```sh
npm ci
(cd client/core && blood check && blood test)
npm run build
npm test
npx playwright install chromium
npm run e2e
```

Run `npm run test:history` to check the deployed history service with synthetic records. Set GROUP=1 for nine independent browser profiles. This test writes encrypted test messages in an isolated random room and uses free-tier quota. The browser integration test uses isolated profiles, live public discovery relays, a disposable room, synthetic audio and synthetic video. Set CHROMIUM to an installed Chromium executable to reuse it. Set PULSE_URL to test your own deployed copy. No real camera, microphone or account is needed.

GitHub Pages publishes `/docs` from main. Rebuild and commit both source and generated files after changes. If only browser bindings changed, `node client/build.mjs --js-only` reuses the checked-in Wasm.

## Native previews

The earlier [native app](native/pulse), [desktop ports](native/desktop), [mobile wrappers](native/mobile), [Mac relay](native/friends) and [private host examples](native/deploy) use a different protocol and security model. Their databases and accounts are separate. Their messages, attachments and relayed calls do not acquire the web edition's encryption. No migration runs automatically. See the respective guides for platform requirements and limitations.

## License

Pulse is MIT licensed. See [LICENSE](LICENSE), [Blood notices](notices) and [browser dependency licenses](docs/licenses.txt).
