import { safeEqual } from "@/app/admin/session";
import { getReservationData } from "@/app/reservations/reservation-storage";
import { feedPassword, visitFile } from "@/app/integrations/visits";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  const auth = request.headers.get("authorization") || "";
  const secret = feedPassword();
  if (!secret) return new Response(null, { status: 404, headers });
  const expected = "Basic " + Buffer.from("vke-ads:" + secret).toString("base64");
  if (!safeEqual(auth, expected)) {
    return new Response(null, { status: 401, headers: { ...headers, "WWW-Authenticate": 'Basic realm="Visits"' } });
  }
  const data = await getReservationData();
  return new Response(visitFile(data.reservations), {
    headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" },
  });
}
