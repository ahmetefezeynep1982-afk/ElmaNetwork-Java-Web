# ElmaNetwork browser client — protocol work

This folder contains first-party browser-side protocol code written for this project.

## Current module

- `protocol-status.js`: Minecraft Java status handshake, status request, and ping/pong over a secure WebSocket TCP bridge.
- Target server: `ElmaNetwork.Mcsh.io:25565`.
- The status handshake uses protocol version `-1` so the server can report its supported version.

## What this does not do yet

This is **not a playable Minecraft client**. It only asks the server for its status and measures latency. It does not implement login/session authentication, encryption, compression, chunk/world packets, entity movement, inventory, or rendering. Do not display a successful status ping as proof that gameplay works.

## Required deployment

1. Deploy the Node.js service in `backend/` on a host supporting persistent WebSockets.
2. Set `ALLOWED_ORIGIN` to the exact GitHub Pages origin.
3. Use its secure `wss://` URL in the browser client.
4. Check `/health` before attempting a status ping.

GitHub Pages serves the static browser files only; it cannot host the TCP bridge.
