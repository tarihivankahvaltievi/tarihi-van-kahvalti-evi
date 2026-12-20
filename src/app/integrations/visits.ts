import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import type { Reservation } from "../reservations/reservation-storage";

const day = 86400000;
const idPattern = /^[A-Za-z0-9_][A-Za-z0-9_-]{7,511}$/;
function key(purpose: string) {
  const master = process.env.VISIT_INTEGRATION_SECRET;
  if (!master || master.length < 40) return;
  return createHmac("sha256", master).update(purpose).digest();
}
export const feedPassword = () => key("ads-file-v1")?.toString("hex");
export const verifyToken = () => key("meta-verify-v1")?.toString("hex");

export function consentRecord(id: unknown, optIn: unknown, now = new Date()) {
  const secret = key("click-v1");
  if (!secret || optIn !== true || typeof id !== "string" || !idPattern.test(id)) return;
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secret, nonce);
  const consentAt = now.toISOString();
  cipher.setAAD(Buffer.from(consentAt));
  const encrypted = Buffer.concat([cipher.update(id), cipher.final()]);
  return { consentAt, version: 1, sealed: Buffer.concat([nonce, cipher.getAuthTag(), encrypted]).toString("base64") };
}

export function visitFile(rows: Reservation[], now = Date.now()) {
  const lines = ["Google Click ID,Conversion Name,Conversion Time,Order ID,RecordType"];
  const secret = key("click-v1");
  const order = key("visit-order");
  if (!secret || !order) throw Error("Integration disabled");
  for (const r of rows) {
    const data = r.offline;
    if (!data || data.version !== 1 || !r.arrivedAt || r.status !== "confirmed" ||
        r.attendance !== "arrived" || r.source !== "website") continue;
    const at = Date.parse(r.arrivedAt), consent = Date.parse(data.consentAt);
    if (!(consent <= at && at <= now && now - consent < 30 * day && now - at < 14 * day)) continue;
    try {
      const bytes = Buffer.from(data.sealed, "base64");
      const decipher = createDecipheriv("aes-256-gcm", secret, bytes.subarray(0,12));
      decipher.setAuthTag(bytes.subarray(12,28));
      decipher.setAAD(Buffer.from(data.consentAt));
      const id = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString();
      if (!idPattern.test(id)) continue;
      const time = new Date(at).toISOString().slice(0,19).replace("T"," ") + "+00:00";
      const token = createHmac("sha256", order).update(r.id).digest("hex").slice(0,32);
      lines.push([id, "VKE - Gelen Masa", time, token, "visit"].join(","));
    } catch { /* Invalid or rotated records are never exported. */ }
  }
  // Data Manager needs a nonempty source to read the columns. No click,
  // event, time or order exists on the empty-feed status line.
  if (lines.length === 1) lines.push(",,,,empty");
  return lines.join("\r\n") + "\r\n";
}
