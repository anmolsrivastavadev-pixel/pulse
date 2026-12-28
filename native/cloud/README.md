# Pulse Cloud · Blood serverless host

The public deployment serves the download page, a lightweight [health response](https://pulse-blood-cloud.vercel.app/health) and the community archive at `POST /api/pulse`. The executable is an x86-64 Linux Blood binary called `bootstrap`. It runs on demand through the Lambda Runtime API on Vercel. There is no background computer, scheduled keepalive or local tunnel. Vercel provides HTTPS, compute and private Blob storage.

## Optional notifications

The 0.17 native clients can subscribe to ntfy.sh directly when both owner and device alerts are on. They use the event as a signal to sync. Each client checks signatures, decrypts and applies its local rules before displaying generic text. An untrusted hint cannot directly create a device notification. The optional companion app displays public topic messages directly.

After a successful new append with `wake` set, the service attempts one HTTPS request to ntfy.sh with a derived topic and fixed text. A timeout or rate-limit response leaves the storage receipt intact. Previously stored rows in the current head are acknowledged without repeating the request. There is no delivery queue. Older clients omit the flag. Clients check the signed owner preference locally. A permit holder with a custom client can request an alert regardless of that preference. See the [privacy notes](../../SECURITY.md) and [subscription steps](../../README.md#get-optional-push-alerts).

## Protocol

Each community has a random key. The creator uses a local deployment key to authorize a derived access token. Other devices can use the permit in their invite. The server checks the permit against the configured public key before storage access. It receives an access token and ciphertext. Plaintext, the room key and the issuer private key stay on clients.

The endpoint accepts one encrypted event per append. The archive assigns a cursor. A 64-record head segment is updated with conditional writes using its storage ETag. A full head is copied to a numbered private segment before the next head replaces it. A conflicting write returns an error for the client to retry. A repeated ID and identical box in the current segment returns the same receipt. Clients suppress repeated event IDs while replaying the log across segments.

Clients replay Ed25519-signed, AES-GCM encrypted events locally to reconstruct channels, messages and moderation state. Only trust the complete invite received from the person you expect. The service can observe and change ordering, withhold data, or exhaust capacity. All invite holders can read all channels and historical events. A member with a custom client can ignore moderation and generate more device keys. Keep this preview for trusted groups.

## Run your own deployment

1. Use Blood 0.0.25. Build the [issuer utility](../../tools/issuer) with `blood build -o /tmp/pulse-issuer` from its directory. Run it on the operator Mac with the default Pulse Blood data directory present. It creates `issuer.device` if absent and prints the **public** verification key. Back up the private file securely. Never commit it or put it in cloud settings.
2. Create a Vercel project and connect a **private** Blob store to Production. Set `PULSE_ISSUER` to the public key and `PULSE_STORE` to the store ID without the `store_` prefix. Connecting the store must provide `BLOB_READ_WRITE_TOKEN`. Use a separate working folder outside your source checkout for deployment credentials.
3. On Linux x86-64 with a compatible libc, run `blood check`, `blood test` and `blood build -o bootstrap` in this directory. Copy the executable into the linked deployment folder at `.vercel/output/functions/api/pulse.func/bootstrap`. Keep the executable bit.
4. Use the [Build Output API](https://vercel.com/docs/build-output-api/primitives). Save the following as `.vercel/output/config.json`.

```json
{"version":3,"routes":[{"src":"/(.*)","dest":"/api/pulse"}]}
```

Place this configuration in `.vercel/output/functions/api/pulse.func/.vc-config.json`.

```json
{"runtime":"provided.al2023","handler":"bootstrap","launcherType":"AwsLambda","maxDuration":20}
```

5. With the Vercel CLI authenticated to your project, deploy from the linked directory using `vercel deploy --prebuilt --prod`. Check `/health`, then point `CLUB_API` in [archive.blood](../pulse/archive.blood) to your HTTPS deployment and rebuild each desktop client. Community codes omit the endpoint, so clients must agree on the deployment.
6. For an optional live test from the Mac package, set `PULSE_CLUB_TEST=1` and `PULSE_TEST_ISSUER` to the local issuer file path. Run `BLOOD_NO_VERDICT_CACHE=1 blood test --show-output`. This stores encrypted synthetic events in a disposable community.

## Free-tier boundaries

The [Vercel Blob Hobby limits](https://vercel.com/docs/vercel-blob/usage-and-pricing) include 10,000 simple operations and 2,000 advanced operations per month. Reads and uploads draw on those allowances along with other storage operations. The app slows polling on quiet channels and retries failed writes. Those limits are shared. Reaching them can interrupt access. Keep local copies, monitor usage, and do not rely on this service as a sole backup.

The older Pulse Web archive and WebRTC rooms use their original separate infrastructure. This host never migrates or imports an earlier web conversation.
