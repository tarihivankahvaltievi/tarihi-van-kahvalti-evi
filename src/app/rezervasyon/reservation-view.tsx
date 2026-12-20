"use client";

import { bookingSource } from "../booking-source";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { breakfastSubtotal } from "../menu/menu-price";
import type { MenuItem } from "../menu/menu-data";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { displayAddress, displayPhone, mapsUrl, openingHours, phoneE164, siteUrl, telUrl, whatsappUrlFor } from "../seo";
import type { SiteLocale } from "../home-localization";
import { trackBookingLead, trackEvent } from "../analytics";
import { englishReservationFaqItems, reservationFaqItems } from "./reservation-content";
import { getDefaultReservation, getIstanbulDate, isFutureReservation, reservationTimes } from "./reservation-time";
import styles from "./reservation.module.css";
import { OrderingGuide } from "../components/ordering-guide";
import type { OrderingQuestion } from "../menu/ordering-questions";

interface ReservationViewProps {
  locale?: SiteLocale;
  orderingQuestions: OrderingQuestion[];
  breakfastChoices?: Pick<MenuItem, "id" | "name" | "price" | "priceNote">[];
  initialService?: "breakfast" | "cafe";
  initialItem?: string;
}

interface SubmittedBooking {
  id: string;
  saved: boolean;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  guests: number;
  serviceType: string;
  seatingArea: string;
  icsUrl?: string;
  calendarPageUrl?: string;
  googleCalendarUrl?: string;
  whatsappUrl: string;
}

const venuePhotos = [
  {
    src: "/images/hero-parallax/historic-corner.webp",
    badge: "1978'den Beri",
    badgeEn: "Since 1978",
    title: "Tarihi İç Salon",
    titleEn: "Historic Dining Hall",
  },
  {
    src: "/images/hero-parallax/balcony-full.webp",
    badge: "Beyoğlu Dokusu",
    badgeEn: "Beyoğlu Vibe",
    title: "Zambak Sokak Balkonu",
    titleEn: "Zambak Street Balcony",
  },
  {
    src: "/images/hero-parallax/spread-close.webp",
    badge: "Günlük Taze",
    badgeEn: "Daily Fresh",
    title: "Serpme Van Sofrası",
    titleEn: "Van Breakfast Feast",
  },
  {
    src: "/images/hero-parallax/table-pisi.webp",
    badge: "Sıcak & Çıtır",
    badgeEn: "Hot & Crisp",
    title: "Pişi & Bakır Sahanlar",
    titleEn: "Fried Dough & Copper Pans",
  },
  {
    src: "/images/hero-parallax/terrace-table.webp",
    badge: "Güneş Alan",
    badgeEn: "Sunlit",
    title: "Teras Masaları",
    titleEn: "Terrace Tables",
  },
];

export function ReservationView({
  locale = "tr",
  initialService,
  initialItem,
  orderingQuestions,
  breakfastChoices = [],
}: ReservationViewProps) {
  const isEnglish = locale === "en";

  const [serviceType, setServiceType] = useState<"breakfast" | "cafe">(() =>
    initialService ? initialService : "breakfast",
  );

  const [seatingArea, setSeatingArea] = useState<"indoor" | "street" | "balcony">("indoor");
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [guests, setGuests] = useState(2);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState(() =>
    initialItem ? `${isEnglish ? "Item" : "Seçim"}: ${initialItem}` : "",
  );
  const [visitConsent, setVisitConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [formError, setFormError] = useState("");
  const [clockNow, setClockNow] = useState<Date | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<SubmittedBooking | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const now = new Date();
      const initial = getDefaultReservation(now);
      setDate(initial.date);
      setTime(initial.time);
      setMinDate(initial.minDate);
      setClockNow(now);
    }, 0);
    const interval = setInterval(() => {
      const now = new Date();
      setClockNow(now);
      setMinDate(getIstanbulDate(now));
    }, 30_000);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, []);

  const seatingLabels: Record<"indoor" | "street" | "balcony", { tr: string; en: string }> = {
    indoor: {
      tr: "İç Salon (Mekân İçi)",
      en: "Indoor Dining",
    },
    street: {
      tr: "Zambak Sokak (Dış)",
      en: "Outdoor Street",
    },
    balcony: {
      tr: "Teras / Cam Kenarı",
      en: "Terrace / Window",
    },
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (honeypot || isSubmitting) {
      return;
    }

    setFormError("");
    if (!isFutureReservation(date, time)) {
      setFormError(isEnglish
        ? "Choose a future date and time in Istanbul local time."
        : "İstanbul saatine göre gelecekteki bir tarih ve saat seçin.");
      return;
    }
    setIsSubmitting(true);

    const formattedDate = date ? date.split("-").reverse().join(".") : "";
    const serviceLabel =
      serviceType === "cafe"
        ? "Kafka Cafe"
        : isEnglish
        ? "Van Breakfast"
        : "Van Kahvaltısı";

    const seatingLabel = seatingLabels[seatingArea][isEnglish ? "en" : "tr"];

    let createdId = "";
    let icsDownloadUrl = "";
    let calendarPageUrl = "";
    let gCalUrl = "";

    try {
      const fullNote = note ? `${seatingLabel} | ${note}` : seatingLabel;

      const campaign = bookingSource();
      const res = await fetch("/api/reservations", {
        method: "POST",
        signal: AbortSignal.timeout(12_000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          date,
          time,
          guests,
          serviceType,
          note: fullNote,
          campaign,
          ...(visitConsent ? { visitConsent, adClick: consentedClick() } : {}),
          honeypot,
          locale: isEnglish ? "en" : "tr",
        }),
      });

      if (res.status === 400) {
        setFormError(isEnglish
          ? "Check your name, phone, date and time. Please choose a future time in Istanbul."
          : "Ad, telefon, tarih ve saati kontrol edin. İstanbul saatine göre gelecekteki bir saat seçin.");
        setIsSubmitting(false);
        return;
      }
      if (res.ok) {
        const json = await res.json();
        if (json.reservation) {
          createdId = json.reservation.id;
          icsDownloadUrl = json.icsUrl || `/api/reservations/${createdId}/ics`;
          calendarPageUrl = json.calendarPageUrl || `${siteUrl}/rezervasyon/takvim/${createdId}`;
          gCalUrl = json.googleCalendarUrl || "";
        }
      }
    } catch (err) {
      console.error("Booking submission error:", err);
    }

    // A WhatsApp handoff alone does not prove that the request was saved.
    if (createdId) {
      await trackBookingLead({
        locale,
        service_type: serviceType,
        reservation_id: createdId,
      }).catch(() => {
        // A measurement failure must not interrupt a successfully saved request.
      });
    }

    trackEvent("booking_whatsapp_handoff", {
      locale,
      service_type: serviceType,
      reservation_saved: Boolean(createdId),
    });

    // Keep a reference for WhatsApp even if the request could not be saved.
    const bookingCode =
      createdId ||
      `van-${(date || "").replace(/-/g, "") || Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const calendarTargetUrl = createdId
      ? calendarPageUrl || `${siteUrl}${isEnglish ? "/en" : ""}/rezervasyon/takvim/${createdId}`
      : "";

    const calendarLine = calendarTargetUrl
      ? isEnglish
        ? `\n\n📅 Add to iPhone / Calendar:\n${calendarTargetUrl}`
        : `\n\n📅 iPhone / Takvime Ekle:\n${calendarTargetUrl}`
      : "";

    const originCode = bookingSource();
    const message = isEnglish
      ? `Hello, I'd like to book a table at Tarihi Van Kahvaltı Evi:

📋 Request Reference: #${bookingCode} [${originCode}]
👤 Name: ${customerName}
📞 Phone: ${customerPhone}
📅 Date: ${formattedDate}
⏰ Time: ${time}
👥 Guests: ${guests} Person(s)
🍳 Option: ${serviceLabel}
🪑 Area: ${seatingLabel}
📝 Note: ${note || "None"}${calendarLine}

Could you please confirm table availability? Thank you.`
      : `Merhaba, Tarihi Van Kahvaltı Evi için masa rezervasyonu talebi:

📋 Talep Referansı: #${bookingCode} [${originCode}]
👤 Ad Soyad: ${customerName}
📞 Telefon: ${customerPhone}
📅 Tarih: ${formattedDate}
⏰ Saat: ${time}
👥 Kişi Sayısı: ${guests} Kişi
🍳 Tercih: ${serviceLabel}
🪑 Alan: ${seatingLabel}
📝 Not: ${note || "Yok"}${calendarLine}

Müsaitlik durumunu teyit edebilir misiniz? Teşekkürler.`;

    const cleanPhone = phoneE164.replace("+", "");
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    const finalIcsUrl = createdId ? icsDownloadUrl || `/api/reservations/${createdId}/ics` : "";

    setSubmittedData({
      id: bookingCode,
      saved: Boolean(createdId),
      customerName,
      customerPhone,
      date: formattedDate,
      time,
      guests,
      serviceType: serviceLabel,
      seatingArea: seatingLabel,
      icsUrl: finalIcsUrl,
      calendarPageUrl: calendarTargetUrl,
      googleCalendarUrl: gCalUrl || undefined,
      whatsappUrl,
    });

    setIsSubmitting(false);

    // Paint the confirmation state first so returning guests see their reference
    // and calendar links, then hand off directly without opening a blank white tab.
    setTimeout(() => {
      window.location.assign(whatsappUrl);
    }, 180);
  };

  return (
    <div className={styles.container}>
      <section className={styles.glassCard} aria-labelledby="form-heading">
          <div className={styles.introPanel}>
            <Image
              src="/images/hero-parallax/historic-corner.webp"
              alt={
                isEnglish
                  ? "The historic dining room at Tarihi Van Kahvaltı Evi"
                  : "Tarihi Van Kahvaltı Evi'nin tarihi iç salonu"
              }
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 760px) 100vw, 420px"
              className={styles.introImage}
            />
            <div className={styles.introShade} />
            <div className={styles.introContent}>
              <p className={styles.introLocation}>
                <MapPin size={15} aria-hidden="true" />
                {isEnglish ? "Zambak Street, Beyoğlu" : "Zambak Sokak, Beyoğlu"}
              </p>
              <h1 id="form-heading" className={styles.brandTitle}>
                {isEnglish ? "Let’s plan your table." : "Sofrada yerinizi planlayalım."}
              </h1>
              <p className={styles.introText}>
                {isEnglish
                  ? "Choose a time and send your request. We confirm availability personally on WhatsApp."
                  : "Günü ve saati seçin; müsaitliği WhatsApp üzerinden bizzat teyit edelim."}
              </p>
              <div className={styles.introFacts} aria-label={isEnglish ? "Reservation details" : "Rezervasyon bilgileri"}>
                <span>{isEnglish ? "Since 1978" : "1978'den beri"}</span>
                <span>{isEnglish ? "No payment in this form" : "Formda ödeme alınmaz"}</span>
              </div>
            </div>
          </div>

          <div className={styles.bookingPanel}>
          <div className={styles.cardHeader}>
            <div className={styles.brandWrap}>
              <h2 className={styles.formTitle}>
                {isEnglish ? "Table reservation" : "Masa rezervasyonu"}
              </h2>
              <p className={styles.formHint}>
                {isEnglish ? "Confirmed after the restaurant replies" : "İşletmenin yanıtıyla teyit edilir"}
              </p>
            </div>

            <div
              className={styles.serviceToggle}
              role="radiogroup"
              aria-label={isEnglish ? "Service preference" : "Hizmet tercihi"}
            >
              <button
                type="button"
                role="radio"
                aria-checked={serviceType === "breakfast"}
                className={`${styles.serviceTab} ${serviceType === "breakfast" ? styles.serviceTabActive : ""}`}
                onClick={() => setServiceType("breakfast")}
              >
                <UtensilsCrossed size={14} />
                <span>{isEnglish ? "Breakfast" : "Van Kahvaltısı"}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={serviceType === "cafe"}
                className={`${styles.serviceTab} ${serviceType === "cafe" ? styles.serviceTabActive : ""}`}
                onClick={() => setServiceType("cafe")}
              >
                <Coffee size={14} />
                <span>Kafka Cafe</span>
              </button>
            </div>
          </div>

          <div className={styles.quickContactStrip} data-analytics-surface="reservation_quick_bar">
            <a
              href={whatsappUrlFor(locale)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.quickContactBtn} ${styles.quickContactWhatsapp}`}
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>{isEnglish ? "Ask on WhatsApp" : "WhatsApp'tan Sor"}</span>
            </a>
            <a href={telUrl} className={styles.quickContactBtn}>
              <Phone size={15} aria-hidden="true" />
              <span>{isEnglish ? "Call Now" : "Hemen Ara"}</span>
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.quickContactBtn}
            >
              <MapPin size={15} aria-hidden="true" />
              <span>{isEnglish ? "Directions" : "Yol Tarifi"}</span>
            </a>
          </div>

          {submittedData ? (
            <div className={styles.successCard} role="status" aria-live="polite">
              <div className={styles.successIcon} aria-hidden="true">
                <CheckCircle2 size={28} />
              </div>

              <h2 className={styles.successHeading}>
                {isEnglish ? "Send your request on WhatsApp" : "Talebinizi WhatsApp'ta gönderin"}
              </h2>

              <p className={styles.successText}>
                {submittedData.saved
                  ? isEnglish
                    ? "Your request was saved. Send the WhatsApp message and wait for the restaurant to confirm your table."
                    : "Talebiniz kaydedildi. WhatsApp mesajını gönderin ve masa için işletmenin teyidini bekleyin."
                  : isEnglish
                    ? "Automatic saving could not be confirmed. Send the WhatsApp message to reach the restaurant, then wait for confirmation."
                    : "Talebin otomatik kaydı teyit edilemedi. İşletmeye ulaşmak için WhatsApp mesajını gönderin ve teyit bekleyin."}
              </p>

              <a href={submittedData.whatsappUrl} target="_blank" rel="noopener noreferrer"
                className={styles.appleBtn} data-analytics-surface="reservation_recovery"
                data-analytics-skip-whatsapp-conversion="true">
                <MessageCircle size={18} aria-hidden="true" />
                {isEnglish ? "Open my WhatsApp request" : "WhatsApp talebimi aç"}
              </a>
              <p className={styles.formHint}>
                {isEnglish ? "WhatsApp did not open? Use the button above, or call us below." : "WhatsApp açılmadıysa yukarıdaki düğmeyi kullanın veya aşağıdan bizi arayın."}
              </p>

              <dl className={styles.summaryBox}>
                <div className={styles.summaryRow}>
                  <dt>{isEnglish ? "Reference" : "Referans"}</dt>
                  <dd>#{submittedData.id}</dd>
                </div>
                <div className={styles.summaryRow}>
                  <dt>{isEnglish ? "Guest" : "Misafir"}</dt>
                  <dd>{submittedData.customerName}</dd>
                </div>
                <div className={styles.summaryRow}>
                  <dt>{isEnglish ? "Date & Time" : "Tarih & Saat"}</dt>
                  <dd>{submittedData.date} — {submittedData.time}</dd>
                </div>
                <div className={styles.summaryRow}>
                  <dt>{isEnglish ? "Details" : "Detay"}</dt>
                  <dd>{submittedData.guests} {isEnglish ? "Guests" : "Kişi"} • {submittedData.serviceType}</dd>
                </div>
              </dl>

              {submittedData.icsUrl ? (
                <>
                  <div className={styles.calButtons}>
                    <a
                      href={submittedData.icsUrl}
                      className={styles.appleBtn}
                      title={isEnglish ? "Add to iPhone / Apple Calendar" : "iPhone / Apple Takvimine Ekle"}
                    >
                      <span aria-hidden="true">🍏</span>
                      {isEnglish ? "iPhone / Apple Calendar" : "iPhone / Apple Takvimi"}
                    </a>

                    {submittedData.googleCalendarUrl ? (
                      <a
                        href={submittedData.googleCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.googleBtn}
                      >
                        <span aria-hidden="true">📅</span>
                        Google Calendar
                      </a>
                    ) : null}
                  </div>

                  <p className={styles.calendarNotice}>
                    {isEnglish
                      ? "💡 Tap the Apple Calendar button to open iPhone Calendar with your name, phone, party size, and map location."
                      : "💡 iPhone Takvimi butonuna dokunduğunuzda randevunuz (Ad Soyad, Telefon, Kişi Sayısı ve Konum) otomatik eklenir."}
                  </p>

                  {submittedData.calendarPageUrl ? (
                    <a
                      href={submittedData.calendarPageUrl}
                      className={styles.calendarPageLink}
                    >
                      {isEnglish ? "View Booking & Calendar Page →" : "Rezervasyon & Takvim Detay Sayfası →"}
                    </a>
                  ) : null}
                </>
              ) : (
                <p className={styles.calendarNotice}>
                  {isEnglish
                    ? "WhatsApp is ready. Calendar links appear after the booking is saved successfully."
                    : "WhatsApp hazır. Takvim bağlantıları rezervasyon kaydı başarıyla oluştuğunda gösterilir."}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setSubmittedData(null);
                  setNote("");
                }}
                className={styles.anotherBtn}
              >
                <RotateCcw size={13} style={{ display: "inline-block", marginRight: "5px", verticalAlign: "middle" }} />
                {isEnglish ? "New Reservation" : "Yeni Rezervasyon Yap"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.cardForm}>
              {serviceType === "breakfast" && breakfastChoices.length > 0 && (
                <aside className={styles.breakfastPrices} aria-label={isEnglish ? "Breakfast prices" : "Kahvaltı fiyatları"} data-analytics-surface="reservation_prices">
                  {breakfastChoices.map((item) => {
                    const amount = item.id === "serpme-fix-menu" ? breakfastSubtotal(item, guests) : undefined;
                    return <div key={item.id}>
                      <p><strong>{item.name}</strong> · {item.price} {item.priceNote}</p>
                      {item.id === "serpme-fix-menu" && <p>{isEnglish ? "Minimum order: 2 people." : "En az 2 kişilik sipariş."}{amount !== undefined && <> {isEnglish ? `Serpme subtotal for ${guests}: ` : `${guests} kişilik serpme ara toplamı: `}{new Intl.NumberFormat(isEnglish ? "en-GB" : "tr-TR", { style: "currency", currency: "TRY" }).format(Number(amount))}</>}</p>}
                    </div>;
                  })}
                  <Link href={isEnglish ? "/en/menu#serpme-fix-menu" : "/menu#serpme-fix-menu"}>{isEnglish ? "Compare contents & included drinks" : "İçerikleri ve dahil içecekleri karşılaştır"} →</Link>
                  <p>{isEnglish ? "All current TRY prices are listed transparently on our live menu; extras are ordered separately." : "Güncel TL fiyatları menüde şeffafça listelenir; ekstralar ayrıca sipariş edilir."}</p>
                </aside>
              )}
              {formError && <p role="alert" className={styles.formHint}>{formError}</p>}
              {/* Honeypot */}
              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="hp_check">Leave empty</label>
                <input
                  id="hp_check"
                  type="text"
                  name="hp_check"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Row 1: Name and Phone (Side-by-side) */}
              <div className={styles.gridRow}>
                <div className={styles.field}>
                  <label htmlFor="form-guest-name" className={styles.label}>
                    <span>{isEnglish ? "Full Name" : "Ad Soyad"}</span>
                  </label>
                  <input
                    id="form-guest-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    minLength={2}
                    maxLength={70}
                    placeholder={isEnglish ? "e.g. Ahmet Yılmaz" : "örn. Ahmet Yılmaz"}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="form-guest-phone" className={styles.label}>
                    <span>{isEnglish ? "Phone" : "Telefon"}</span>
                  </label>
                  <input
                    id="form-guest-phone"
                    name="tel"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    minLength={10}
                    maxLength={25}
                    pattern="[0-9+()\s-]{10,25}"
                    title={isEnglish ? "Enter a valid phone number" : "Geçerli bir telefon numarası girin"}
                    placeholder={isEnglish ? "+90 5XX XXX XX XX" : "05XX XXX XX XX"}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>

              {/* Row 2: Date and Time (Side-by-side) */}
              <div className={styles.gridRow}>
                <div className={styles.field}>
                  <label htmlFor="form-guest-date" className={styles.label}>
                    <Calendar size={13} />
                    <span>{isEnglish ? "Date" : "Tarih"}</span>
                  </label>
                  <input
                    id="form-guest-date"
                    name="reservation-date"
                    type="date"
                    required
                    value={date}
                    min={minDate}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setDate(nextDate);
                      const now = new Date();
                      if (!isFutureReservation(nextDate, time, now)) {
                        setTime(reservationTimes.find((slot) => isFutureReservation(nextDate, slot, now)) ?? "");
                      }
                    }}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="form-guest-time" className={styles.label}>
                    <Clock size={13} />
                    <span>{isEnglish ? "Time (Istanbul)" : "Saat (İstanbul)"}</span>
                  </label>
                  <select
                    id="form-guest-time"
                    name="reservation-time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className={styles.select}
                  >
                    <option value="" disabled>{isEnglish ? "Choose a time" : "Saat seçin"}</option>
                    {reservationTimes.map((slot) => (
                      <option key={slot} value={slot} disabled={Boolean(clockNow && !isFutureReservation(date, slot, clockNow))}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Party Size & Seating Area (Side-by-side) */}
              <div className={styles.gridRow}>
                <div className={styles.field}>
                  <label className={styles.label}>
                    <span>{isEnglish ? "Party Size" : "Kişi Sayısı"}</span>
                  </label>
                  <div
                    className={styles.counterWrap}
                    role="group"
                    aria-label={isEnglish ? "Party size" : "Kişi sayısı"}
                  >
                    <button
                      type="button"
                      disabled={guests <= 1}
                      aria-label={isEnglish ? "Decrease guests" : "Kişi sayısını azalt"}
                      onClick={() => setGuests((c) => Math.max(1, c - 1))}
                      className={styles.counterBtn}
                    >
                      <Minus size={15} />
                    </button>
                    <div className={styles.counterValue}>
                      <strong>{guests}</strong>
                      <span>{isEnglish ? "guests" : "kişi"}</span>
                    </div>
                    <button
                      type="button"
                      disabled={guests >= 40}
                      aria-label={isEnglish ? "Increase guests" : "Kişi sayısını artır"}
                      onClick={() => setGuests((c) => Math.min(40, c + 1))}
                      className={styles.counterBtn}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="form-guest-area" className={styles.label}>
                    <span>{isEnglish ? "Seating Area" : "Masa Tercihi"}</span>
                  </label>
                  <select
                    id="form-guest-area"
                    name="seating-area"
                    value={seatingArea}
                    onChange={(e) => setSeatingArea(e.target.value as "indoor" | "street" | "balcony")}
                    className={styles.select}
                  >
                    <option value="indoor">{isEnglish ? "Indoor Dining Room" : "İç Salon (Varsayılan)"}</option>
                    <option value="street">{isEnglish ? "Zambak Street (Outdoor)" : "Zambak Sokak (Dış)"}</option>
                    <option value="balcony">{isEnglish ? "Terrace / Window" : "Teras / Cam Kenarı"}</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Note (Single line compact) */}
              <div className={styles.field}>
                <label htmlFor="form-guest-note" className={styles.label}>
                  <span>{isEnglish ? "Special Request" : "Özel Not"}</span>
                  <small>({isEnglish ? "optional" : "isteğe bağlı"})</small>
                </label>
                <input
                  id="form-guest-note"
                  name="note"
                  type="text"
                  maxLength={140}
                  placeholder={
                    isEnglish
                      ? "e.g. High chair, window side, celebration..."
                      : "örn. Bebek sandalyesi, kutlama vb."
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className={styles.input}
                />
              </div>

              {process.env.NEXT_PUBLIC_VISIT_OPT_IN === "1" && (
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14, lineHeight: 1.5 }}>
                  <input type="checkbox" checked={visitConsent} onChange={e => setVisitConsent(e.target.checked)} />
                  <span>{isEnglish
                    ? "Optional. I agree to share my Google ad click ID, a pseudonymous reference and my recorded visit time with Google Ads to measure visits. No name or phone number is included. I can withdraw through the restaurant."
                    : "İsteğe bağlı. Reklam ölçümü için Google reklam tıklama kimliğimin, takma bir referansın ve kaydedilen ziyaret saatimin Google Ads ile paylaşılmasına izin veriyorum. Adım ve telefonum aktarılmaz. İznimi işletmeye ulaşarak geri çekebilirim."}
                    {" "}<a href="/gizlilik" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>{isEnglish ? "Privacy (TR)" : "Gizlilik"}</a>
                  </span>
                </label>
              )}
              {/* Row 5: Action Button & Micro-Assurance */}
              <div className={styles.submitBlock}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className={styles.submitBtn}
                >
                  <MessageCircle size={18} />
                  <span>
                    {isSubmitting
                      ? isEnglish ? "Processing..." : "Hazırlanıyor..."
                      : isEnglish ? "Request a table on WhatsApp →" : "WhatsApp'ta Masa Talep Et →"}
                  </span>
                </button>

                <p className={styles.microNotice}>
                  <ShieldCheck size={13} style={{ color: "#237829", flex: "none" }} />
                  <span>
                    {isEnglish
                      ? "No payment in this form • Wait for confirmation"
                      : "Formda ödeme alınmaz • Teyit bekleyin"}
                  </span>
                </p>
              </div>
            </form>
          )}
          </div>
        </section>

      <section className={styles.venueGallerySection} aria-labelledby="venue-heading">
        <div className={styles.galleryHeader}>
          <div>
            <h2 id="venue-heading" className={styles.galleryTitle}>
              {isEnglish ? "Choose your corner" : "Köşenizi seçin"}
            </h2>
            <p className={styles.galleryHint}>
              {isEnglish ? "A table for every pace of Beyoğlu" : "Beyoğlu'nun her ritmine uygun bir masa"}
            </p>
          </div>
          <span className={styles.galleryMeta}>
            {isEnglish ? "Our tables on Zambak Street" : "Zambak Sokak’taki masalarımız"}
          </span>
        </div>

        <div className={styles.photoStrip}>
          {venuePhotos.map((photo) => (
            <figure key={photo.src} className={styles.photoCard}>
              <Image
                src={photo.src}
                alt={isEnglish ? photo.titleEn : photo.title}
                fill
                sizes="(max-width: 580px) 145px, 160px"
                className={styles.photoImg}
              />
              <div className={styles.photoOverlay}>
                <span className={styles.photoBadge}>
                  {isEnglish ? photo.badgeEn : photo.badge}
                </span>
                <h3 className={styles.photoTitle}>
                  {isEnglish ? photo.titleEn : photo.title}
                </h3>
              </div>
            </figure>
          ))}
        </div>
      </section>

      <div className={styles.quickInfoBar}>
        <a
          href={telUrl}
          className={styles.infoPill}
          data-analytics-surface="reservation_page"
        >
          <Phone size={13} />
          <span>{displayPhone}</span>
        </a>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.infoPill}
          data-analytics-surface="reservation_page"
        >
          <MapPin size={13} />
          <span>{displayAddress}</span>
        </a>
        <div className={styles.infoPill} aria-label={isEnglish ? "Opening hours" : "Çalışma saatleri"}>
          <Clock size={13} />
          <span>{openingHours.short}</span>
        </div>
      </div>

      <section className={styles.bookingGuide} aria-labelledby="booking-guide-heading">
        <div className={styles.guideIntro}>
          <h2 id="booking-guide-heading" className={styles.guideTitle}>
            {isEnglish ? "Plan your visit" : "Ziyaretinizi planlayın"}
          </h2>
          <p className={styles.guideLead}>
            {isEnglish
              ? "Tarihi Van Kahvaltı Evi is on Zambak Street in Beyoğlu, within walking distance of Taksim Square and İstiklal Avenue. Breakfast and Kafka Cafe tables are available every day."
              : "Tarihi Van Kahvaltı Evi, Beyoğlu Zambak Sokak'ta; Taksim Meydanı ve İstiklal Caddesi'ne yürüme mesafesindedir. Van kahvaltısı ve Kafka Cafe için haftanın her günü masa talebi oluşturabilirsiniz."}
          </p>
        </div>

        <dl className={styles.visitFacts}>
          <div>
            <dt>{isEnglish ? "Confirmation" : "Teyit"}</dt>
            <dd>{isEnglish ? "After the restaurant replies on WhatsApp" : "İşletmenin WhatsApp yanıtından sonra"}</dd>
          </div>
          <div>
            <dt>{isEnglish ? "Hours" : "Saatler"}</dt>
            <dd>{isEnglish ? "Every day, 07:00–22:00" : openingHours.short}</dd>
          </div>
          <div>
            <dt>{isEnglish ? "Address" : "Adres"}</dt>
            <dd>{displayAddress}</dd>
          </div>
        </dl>

        <div className={styles.guideLinks}>
          <a href={isEnglish ? "/en/menu" : "/menu"}>{isEnglish ? "See the live menu and prices" : "Güncel menü ve fiyatları görün"}</a>
          <a href={isEnglish ? "/en#location" : "/konum"}>{isEnglish ? "Open address and directions" : "Yol tarifi ve ulaşım bilgilerini açın"}</a>
        </div>

        <div className={styles.reservationFaq} aria-labelledby="reservation-faq-heading">
          <h2 id="reservation-faq-heading" className={styles.faqTitle}>
            {isEnglish ? "Reservation questions" : "Rezervasyon hakkında sık sorulanlar"}
          </h2>
          {(isEnglish ? englishReservationFaqItems : reservationFaqItems).map((item) => (
            <details key={item.question} className={styles.faqItem}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
      <OrderingGuide questions={orderingQuestions} locale={locale} />
    </div>
  );
}

// Do not read the existing ad click cookie until the visitor opts in.
function consentedClick() {
  try {
    const direct = new URL(window.location.href).searchParams.get("gclid");
    if (direct) return direct;
    const match = document.cookie.match(/(?:^|;\s*)_gcl_aw=GCL\.(\d{10})\.([A-Za-z0-9_-]{8,512})(?:;|$)/);
    if (!match || !["TR","MK","EN","AD","KF"].includes(bookingSource())) return;
    const age = Date.now() - Number(match[1]) * 1000;
    if (age >= 0 && age <= 1800000) return match[2];
  } catch { /* Missing attribution must never interrupt a reservation. */ }
}
