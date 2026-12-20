import { safeEqual } from "@/app/admin/session";
import { readBoundedBody, RequestError } from "@/app/api/request-security";
import { verifyToken } from "@/app/integrations/visits";
import { verifySignature, receivedRefs } from "@/app/integrations/whatsapp";
import { markInbound } from "@/app/reservations/reservation-storage";

export function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const token = verifyToken();
  const challenge = q.get("hub.challenge") || "";
  if (!token || q.get("hub.mode") !== "subscribe" || !safeEqual(q.get("hub.verify_token") || "", token)
    || !/^\d{1,64}$/.test(challenge)) return new Response(null, { status: 403 });
  return new Response(challenge, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const secret = process.env.META_APP_SECRET, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!secret || !phoneId) return new Response(null, { status: 404 });
  try {
    const bytes = await readBoundedBody(request, 1024 * 1024);
    if (!verifySignature(bytes, request.headers.get("x-hub-signature-256") || "", secret))
      return new Response(null, { status: 403 });
    const refs = receivedRefs(JSON.parse(bytes.toString("utf8")), phoneId);
    if (refs.size && !await markInbound(refs)) return new Response(null, { status: 503 });
    return new Response("OK");
  } catch (err) {
    return new Response(null, { status: err instanceof RequestError ? err.status : err instanceof SyntaxError ? 400 : 503 });
  }
}
