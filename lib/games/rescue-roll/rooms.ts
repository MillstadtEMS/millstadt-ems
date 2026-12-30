import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomInt } from "node:crypto";
import { sql } from "@/lib/neon";
import { z } from "zod";

// Only pairing messages go through this short-lived mailbox. Gameplay is
// direct. Do not store scores, player names, cookies or addresses here.
const code = z.string().regex(/^[1-9]\d{5}$/);
const token = z.string().regex(/^[a-f0-9]{48}$/);
function packet(prefix: string) {
  return z.string().min(128).max(12288).refine(value => {
    if (!value.startsWith(prefix) || !/^[\w+/]+={0,2}$/.test(value.slice(4))) return false;
    const sdp = Buffer.from(value.slice(4), "base64").toString("ascii");
    return sdp.startsWith("v=0\r\n") &&
      /^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/m.test(sdp) &&
      /^a=candidate:.* typ host\b/m.test(sdp) && !/^m=(audio|video)/im.test(sdp);
  });
}
export const request = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("create"), offer: packet("RR1-") }),
  z.strictObject({ action: z.literal("join"), code }),
  z.strictObject({ action: z.literal("answer"), code, token, answer: packet("RR2-") }),
  z.strictObject({ action: z.literal("poll"), code, token }),
  z.strictObject({ action: z.literal("cancel"), code, token }),
]);
type Message = z.infer<typeof request>;
type Room = { host: string; guest?: string; offer: string; answer?: string; until: number };
const ticket = () => randomBytes(24).toString("hex");
const number = () => String(randomInt(100000, 1000000));

// Never touch Neon from tests, local builds, or preview deployments.
const rooms = new Map<string, Room>();
export function localPair(message: Message, now = Date.now()) {
  for (const [id, room] of rooms) if (now >= room.until) rooms.delete(id);
  if (message.action === "create") {
    if (rooms.size >= 256) throw new Error("Room capacity");
    let code = number();
    while (rooms.has(code)) code = number();
    const host = ticket();
    rooms.set(code, { host, offer: message.offer, until: now + 120000 });
    return { code, token: host };
  }
  const room = rooms.get(message.code);
  if (!room) return null;
  if (message.action === "join") {
    if (room.guest) return null;
    room.guest = ticket();
    return { offer: room.offer, token: room.guest };
  }
  if (message.action === "answer") {
    if (room.guest !== message.token || room.answer) return null;
    room.answer = message.answer;
    return {};
  }
  if (room.host !== message.token) return null;
  if (message.action === "cancel" || room.answer) rooms.delete(message.code);
  return message.action === "cancel" ? {} : { answer: room.answer ?? null };
}

let schema: Promise<void> | undefined;
async function ensureSchema(db: ReturnType<typeof sql>) {
  await db`
    CREATE TABLE IF NOT EXISTS rescue_roll_rooms (
      code TEXT PRIMARY KEY,
      host TEXT NOT NULL,
      guest TEXT,
      packet TEXT NOT NULL,
      answered BOOLEAN NOT NULL DEFAULT FALSE,
      expires TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '2 minutes')
    )
  `;
}

// ICE descriptions can contain temporary local addresses. Keep them encrypted
// in shared storage, authenticate their room and direction, and expire access
// even if a room was abandoned. Prune abandoned rows on the next creation.
export async function pair(message: Message, secret: string) {
  const db = sql();
  schema ??= ensureSchema(db).catch(error => { schema = undefined; throw error; });
  await schema;
  const key = createHmac("sha256", secret).update("rescue-roll-rooms-v1").digest();
  function seal(context: string, text: string) {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(Buffer.from(context));
    return Buffer.concat([iv, cipher.update(text), cipher.final(), cipher.getAuthTag()]).toString("base64");
  }
  function open(context: string, packet: string) {
    const bytes = Buffer.from(packet, "base64");
    const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    cipher.setAAD(Buffer.from(context));
    cipher.setAuthTag(bytes.subarray(-16));
    return Buffer.concat([cipher.update(bytes.subarray(12, -16)), cipher.final()]).toString();
  }

  if (message.action === "create") {
    await db`DELETE FROM rescue_roll_rooms WHERE expires <= NOW()`;
    const token = ticket();
    for (let i = 0; i < 4; i++) {
      const code = number();
      const rows = await db`
        INSERT INTO rescue_roll_rooms (code, host, packet)
        VALUES (${code}, ${token}, ${seal("offer/" + code, message.offer)})
        ON CONFLICT DO NOTHING RETURNING code
      `;
      if (rows.length) return { code, token };
    }
    throw new Error("Room capacity");
  }
  const id = message.code;
  if (message.action === "join") {
    const token = ticket();
    const [row] = await db`
      UPDATE rescue_roll_rooms SET guest = ${token}
      WHERE code = ${id} AND guest IS NULL AND expires > NOW() RETURNING packet
    `;
    return row ? { offer: open("offer/" + id, row.packet), token } : null;
  }
  const credential = message.token;
  if (message.action === "answer") {
    const rows = await db`
      UPDATE rescue_roll_rooms SET packet = ${seal("answer/" + id, message.answer)}, answered = TRUE
      WHERE code = ${id} AND guest = ${credential} AND NOT answered AND expires > NOW() RETURNING code
    `;
    return rows.length ? {} : null;
  }
  if (message.action === "cancel") {
    const rows = await db`DELETE FROM rescue_roll_rooms WHERE code = ${id} AND host = ${credential} RETURNING code`;
    return rows.length ? {} : null;
  }
  const [row] = await db`
    WITH claimed AS (
      DELETE FROM rescue_roll_rooms
      WHERE code = ${id} AND host = ${credential} AND answered AND expires > NOW() RETURNING packet
    )
    SELECT packet FROM claimed UNION ALL
    SELECT NULL AS packet FROM rescue_roll_rooms
    WHERE code = ${id} AND host = ${credential} AND NOT answered AND expires > NOW()
  `;
  return row ? { answer: row.packet ? open("answer/" + id, row.packet) : null } : null;
}
