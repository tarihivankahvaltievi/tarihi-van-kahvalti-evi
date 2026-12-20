import { createHmac, timingSafeEqual } from "node:crypto";
export function verifySignature(bytes: Buffer, header: string, secret: string) {
  if (!secret || !/^sha256=[a-f0-9]{64}$/.test(header)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(bytes).digest(), Buffer.from(header.slice(7), "hex"));
}

type Payload = {
  object?: string;
  entry?: { changes?: { field?: string; value?: {
    metadata?: { phone_number_id?: string };
    messages?: { from?: string; type?: string; text?: { body?: string } }[];
  } }[] }[];
};
export function receivedRefs(body: Payload, phoneId: string) {
  const refs = new Set<string>();
  if (!phoneId || body?.object !== "whatsapp_business_account") return refs;
  for (const entry of body.entry || []) for (const change of entry.changes || []) {
    const v = change.value;
    if (change.field !== "messages" || v?.metadata?.phone_number_id !== phoneId) continue;
    for (const m of v.messages || []) {
      if (m.type !== "text" || !m.from || !m.text?.body) continue;
      const ref = m.text.body.match(/(?:Request Reference|Talep Referansı):\s*#(van-\d{8}-[a-f0-9]{24})\b/);
      if (ref) refs.add(ref[1]);
    }
  }
  return refs;
}
