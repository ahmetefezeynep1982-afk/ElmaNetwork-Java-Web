// Minimal Minecraft Java status protocol over the ElmaNetwork WebSocket TCP bridge.
// This module deliberately implements status ping only; it does not fake gameplay or login.
const te = new TextEncoder();
const td = new TextDecoder();

export function encodeVarInt(value) {
  const out = [];
  let v = value >>> 0;
  while ((v & 0xffffff80) !== 0) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v & 0x7f);
  return Uint8Array.from(out);
}

export function decodeVarInt(bytes, offset = 0) {
  let value = 0, position = 0, cursor = offset;
  while (cursor < bytes.length) {
    const b = bytes[cursor++];
    value |= (b & 0x7f) << position;
    if ((b & 0x80) === 0) return { value, next: cursor };
    position += 7;
    if (position >= 35) throw new Error("VarInt çok uzun");
  }
  return null;
}

function stringBytes(value) {
  const bytes = te.encode(value);
  return concat(encodeVarInt(bytes.length), bytes);
}
function concat(...parts) {
  const size = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}
function frame(packet) { return concat(encodeVarInt(packet.length), packet); }

export function makeStatusHandshake(host = "ElmaNetwork.Mcsh.io", port = 25565) {
  // Protocol -1 is conventionally used by status-only clients to request any version.
  const portBytes = Uint8Array.of((port >>> 8) & 255, port & 255);
  const packet = concat(
    encodeVarInt(0), encodeVarInt(-1), stringBytes(host), portBytes, encodeVarInt(1)
  );
  return frame(packet);
}
export function makeStatusRequest() { return frame(encodeVarInt(0)); }

export function parseStatusFrame(bytes) {
  const length = decodeVarInt(bytes);
  if (!length) return null;
  const end = length.next + length.value;
  if (bytes.length < end) return null;
  const packetId = decodeVarInt(bytes, length.next);
  if (!packetId) return null;
  if (packetId.value !== 0) return { packetId: packetId.value, payload: bytes.slice(packetId.next, end) };
  const jsonLength = decodeVarInt(bytes, packetId.next);
  if (!jsonLength || jsonLength.next + jsonLength.value > end) return null;
  const json = td.decode(bytes.slice(jsonLength.next, jsonLength.next + jsonLength.value));
  return { packetId: 0, status: JSON.parse(json) };
}

export async function pingMinecraftStatus(wsUrl, {
  host = "ElmaNetwork.Mcsh.io", port = 25565, timeoutMs = 8000
} = {}) {
  if (!wsUrl || !/^wss:\/\//i.test(wsUrl)) {
    throw new Error("Güvenli WebSocket adresi (wss://) girilmelidir.");
  }
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";
    let timer, settled = false, phase = "open", pingStarted = 0;
    const finish = (err, result) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      try { ws.close(); } catch {}
      err ? reject(err) : resolve(result);
    };
    timer = setTimeout(() => finish(new Error("Sunucu yanıt vermedi (zaman aşımı).")), timeoutMs);
    ws.onerror = () => finish(new Error("WebSocket köprüsüne bağlanılamadı."));
    ws.onopen = () => {
      try {
        ws.send(makeStatusHandshake(host, port));
        ws.send(makeStatusRequest());
        phase = "status";
      } catch (e) { finish(e); }
    };
    ws.onmessage = event => {
      if (!(event.data instanceof ArrayBuffer)) return finish(new Error("Köprü ikili veri göndermedi."));
      try {
        const packet = parseStatusFrame(new Uint8Array(event.data));
        if (!packet) return;
        if (phase === "status" && packet.packetId === 0 && packet.status) {
          const payload = encodeVarInt(Date.now());
          ws.send(frame(concat(encodeVarInt(1), payload)));
          pingStarted = Date.now();
          phase = "ping";
          // Keep the status result while waiting for the server's pong.
          ws.statusResult = packet.status;
        } else if (phase === "ping" && packet.packetId === 1) {
          finish(null, { status: ws.statusResult, latencyMs: Date.now() - pingStarted });
        }
      } catch (e) { finish(new Error("Minecraft durum paketi çözümlenemedi: " + e.message)); }
    };
    ws.onclose = () => {
      if (!settled) finish(new Error("Bağlantı kapandı. Köprü veya Minecraft sunucusu erişilemiyor."));
    };
  });
}
