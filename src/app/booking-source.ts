// Campaign hints are editable, never proof of a paid click or a visit.
export const sources = {
  TR: "Yerel TR", EN: "Turistler EN", MK: "Marka", KF: "Kahve",
  AD: "Google reklam işareti", WEB: "Site • kampanya belirsiz", UN: "Kaynak bilinmiyor",
};
export type SourceCode = keyof typeof sources;
const campaigns = new Map<string, SourceCode>([
  ["24193310842", "TR"], ["24193264255", "EN"], ["24615373130", "MK"], ["24449646607", "KF"],
]);

export function sourceCode(value: unknown): SourceCode {
  return typeof value === "string" && Object.hasOwn(sources, value) ? value as SourceCode : "UN";
}

export function landingCode(url: URL): SourceCode | undefined {
  const q = url.searchParams;
  const code = campaigns.get(q.get("vke") || "") || campaigns.get(q.get("gad_campaignid") || "");
  if (code) return code;
  if (["gclid", "gbraid", "wbraid"].some(k => /^[a-zA-Z0-9_-]{8,512}$/.test(q.get(k) || ""))) return "AD";
  if (q.has("utm_source") || q.has("vke") || q.has("gad_campaignid")) return "WEB";
}

const key = "vke-source";
const lifetime = 30 * 60 * 1000;
let current: { code: SourceCode; until: number } | undefined;

export function captureSource() {
  const url = new URL(window.location.href);
  if (/^\/(admin|api)(\/|$)|\/rezervasyon\/takvim/.test(url.pathname)) return;
  const code = landingCode(url);
  try {
    if (!code && document.referrer && new URL(document.referrer).origin === url.origin) {
      const saved = JSON.parse(window.sessionStorage.getItem(key) || "null");
      if (saved?.until > Date.now() && saved.until <= Date.now() + lifetime) {
        current = { code: sourceCode(saved.code), until: saved.until };
        return;
      }
    }
  } catch { /* Storage may be blocked. */ }
  current = { code: code || "WEB", until: Date.now() + lifetime };
  try { window.sessionStorage.setItem(key, JSON.stringify(current)); } catch { /* Memory only. */ }
}

export function bookingSource(): SourceCode {
  return current && current.until > Date.now() ? current.code : "WEB";
}

export function parseReference(value: unknown) {
  if (typeof value !== "string") return;
  const match = /^VKE-(TR|EN|MK|KF|AD|WEB|UN)-[A-F0-9]{10}$/.exec(value.trim().toUpperCase());
  if (match) return { reference: match[0], campaign: sourceCode(match[1]) };
}

export function tagWhatsApp(url: URL, code: SourceCode) {
  if (url.origin !== "https://wa.me" || url.pathname !== "/905415252868") return;
  const message = url.searchParams.get("text") || "";
  if (message.includes("VKE-") || message.includes("#van-")) return;
  const token = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
  url.searchParams.set("text", message + "\nRef: VKE-" + code + "-" + token);
  return url.href;
}
