# ElmaNetwork WebSocket Bridge

This Node.js service relays binary WebSocket frames to exactly one fixed Minecraft Java TCP endpoint: `ElmaNetwork.Mcsh.io:25565`. It is not an open proxy and does not accept a target host from the browser.

## Deploy

Deploy this folder as a Node.js web service on a host that supports persistent WebSocket connections and provides HTTPS/WSS.

- Build command: `npm install`
- Start command: `npm start`
- Runtime: Node.js 20+
- Set environment variable `ALLOWED_ORIGIN` to the exact origin of the ElmaNetwork Pages site, for example `https://ahmetefezeynep1982-afk.github.io`.
- The hosting provider must expose its assigned `PORT` and terminate TLS so clients can use `wss://`.

Health check: `/health`

## Browser connection

After deployment, the browser client will connect to:

`wss://YOUR-BRIDGE-HOST/`

Replace this with the actual HTTPS service hostname. Do not put secrets in the public website.

## Important limitations

- GitHub Pages cannot run this Node.js service. It must be deployed separately.
- This is only a transport bridge. It does not implement Minecraft protocol, login/session authentication, encryption, compression, version negotiation, or game rendering.
- The browser client still needs a compatible Java 1.21.11 protocol implementation and legitimate account authentication.
- Confirm that the Minecraft server permits connections from the bridge host. Some free server hosts restrict proxy/datacenter traffic.
- Use connection limits and monitor logs before making the bridge public.
