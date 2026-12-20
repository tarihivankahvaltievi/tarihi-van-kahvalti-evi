import { isAdminAuthenticated } from "@/app/admin/auth-helper";
import { feedPassword, verifyToken } from "@/app/integrations/visits";

// No master key, customer information or Meta app secret is returned.
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin" || !(await isAdminAuthenticated()))
    return new Response(null, {status: 403});
  const kind = request.headers.get("x-integration");
  const token = kind === "ads" ? feedPassword() : kind === "meta" ? verifyToken() : undefined;
  if (!token) return new Response(null, {status: 404});
  return new Response(token, {headers: {"Cache-Control": "private, no-store", "Content-Type": "text/plain"}});
}
