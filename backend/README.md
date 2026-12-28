# Encrypted history service

This Node.js API runs on Vercel with Neon Postgres. A browser supplies a separate derived capability in the Authorization header. The server handles opaque records only. The room plus message ID is unique, so retries cannot overwrite existing ciphertext. Reads return the most recent 64 rows and an exclusive cursor to load earlier posts. There is no expiry job.

## Running your own service

1. Create a dedicated Postgres database. Apply schema.sql, creating the pulse_api login with no administrative privileges as indicated before the grants. Use an encrypted database connection.
2. Install locked dependencies with `npm ci` in this directory. Set the browser origin in api/history.js. Use this folder as the root of a Vercel project, with Node.js 24 and DATABASE_URL configured as a sensitive production environment variable for the restricted login. Never put credentials in the static build.
3. Set the new API endpoint in client/history.js, update the connect-src allowlist in docs/index.html, and update the target of the integration test before rebuilding. Serve the browser client from the allowed HTTPS origin.

Origin filtering reduces cross-site use by browsers. The bearer capability provides room access. Anyone can create a room. The instance-local request limit mitigates accidental bursts only. Monitor plan quotas, add stronger abuse controls before wide distribution, and plan backups separately. No plaintext message, invite, database URL or bearer token belongs in logs.
