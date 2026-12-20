"use client";

import { useRef, useState } from "react";
import { sourceCode, sources } from "../booking-source";
import type { Reservation } from "../reservations/reservation-storage";

export default function BookingReport({ records }: { records: Reservation[] }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [wa, setWa] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef<{ code: string; expires: number } | null>(null);
  const [manual, setManual] = useState(false);
  async function copyKey(kind: "meta" | "ads") {
    pending.current = null;
    setManual(false);
    try {
      const response = await fetch("/api/admin/integration-key", { method: "POST", headers: { "X-Integration": kind } });
      if (!response.ok) throw new Error();
      const code = await response.text();
      if (!/^[a-f0-9]{64}$/.test(code)) throw new Error();
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        const item = { code, expires: Date.now() + 30000 };
        pending.current = item;
        setManual(true);
        setMessage("30 saniye içinde aşağıdaki alanı seçip ⌘C veya Ctrl+C ile kopyalayın.");
        setTimeout(() => {
          if (pending.current !== item) return;
          pending.current = null;
          setManual(false);
          setMessage("Kopyalama süresi doldu.");
        }, 30000);
        return;
      }
      setMessage("Panoya kopyalandı. Yalnız ilgili sağlayıcının kurulum ekranına yapıştırın.");
    } catch { setMessage("Kopyalanamadı. Oturumunuzu, bağlantı ayarlarını ve pano iznini kontrol edin."); }
  }
  const rows = records.filter(r => (!from || r.date >= from) && (!to || r.date <= to) && (!wa || r.whatsappReceived));
  return <details className="rounded-lg border border-gray-200 p-4 text-sm text-gray-800">
    <summary className="cursor-pointer font-semibold">Kampanya ve WhatsApp sonuçları</summary>
    <div className="my-3 flex flex-wrap items-center gap-4">
      <label>İlk masa tarihi <input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
      <label>Son masa tarihi <input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
      <label><input type="checkbox" checked={wa} onChange={e => setWa(e.target.checked)} /> Yalnız WhatsApp mesajı alınanlar</label>
    </div>
    {to && from > to ? <p>Tarih aralığını düzeltin.</p> : <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left">
        <thead><tr>{["Kaynak", "Kayıt", "WhatsApp", "Onaylı", "Geldi", "Gelmedi", "İptal"].map(h => <th className="p-2" key={h}>{h}</th>)}</tr></thead>
        <tbody>{[...Object.entries(sources), ["all", "Toplam"]].map(([code, label]) => {
          const group = rows.filter(r => code === "all" || sourceCode(r.campaign) === code);
          if (!group.length && code !== "all") return null;
          const confirmed = group.filter(r => r.status === "confirmed");
          return <tr key={code} className="border-t"><th className="p-2">{label}</th>
            {[group.length, group.filter(r => r.whatsappReceived).length, confirmed.length,
              confirmed.filter(r => r.attendance === "arrived").length,
              confirmed.filter(r => r.attendance === "no_show").length,
              group.filter(r => r.status === "cancelled").length].map((n,i) => <td className="p-2" key={i}>{n}</td>)}
          </tr>;
        })}</tbody>
      </table>
    </div>}
    <p className="mt-2">Her kayıt bir masa talebidir. Aynı masa birden fazla sütunda yer alabilir. WhatsApp sütunu işletmenin aldığı ve işaretlediği mesajları gösterir. Kaynak, bağlantı veya mesajdaki koda dayanır. Tarihler boşsa tüm kayıtlar dahildir.</p>
    <details className="mt-4">
      <summary className="cursor-pointer">Bağlantı kurulumu</summary>
      <p className="my-2">Bu bilgiler yalnız yönetici içindir. Kopyalamak bağlantıyı etkinleştirmez.</p>
      <p className="break-all">Google Ads HTTPS · vke-ads · https://www.tarihivankahvaltievi.com/api/integrations/visits.csv</p>
      <button type="button" className="underline py-2" onClick={() => copyKey("ads")}>Dosya parolasını kopyala</button>
      <p className="break-all">Meta · https://www.tarihivankahvaltievi.com/api/integrations/whatsapp</p>
      <button type="button" className="underline py-2" onClick={() => copyKey("meta")}>Doğrulama kodunu kopyala</button>
      <p role="status">{message}</p>
      {manual && <input readOnly aria-label="Tek seferlik kopyalama alanı" value="Kopyalamak için seçin"
        className="border rounded p-2 w-full" onClick={e => e.currentTarget.select()}
        onCopy={e => {
          e.preventDefault();
          const item = pending.current;
          if (!item || Date.now() >= item.expires) return;
          e.clipboardData.setData("text/plain", item.code);
          pending.current = null;
          setManual(false);
          setMessage("Panoya kopyalandı. Yalnız ilgili sağlayıcının kurulum ekranına yapıştırın.");
        }} />}
    </details>
  </details>;
}
