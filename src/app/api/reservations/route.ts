import { readJsonObject, RequestError } from "@/app/api/request-security";
import { consentRecord } from "@/app/integrations/visits";
import { parseReference, sourceCode } from "@/app/booking-source";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/app/admin/auth-helper";
import {
  getReservationData,
  addReservation,
  type ServiceType,
} from "@/app/reservations/reservation-storage";
import { isFutureReservation } from "@/app/rezervasyon/reservation-time";
import { displayAddress, displayPhone, siteUrl } from "@/app/seo";

export async function GET() {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 401 });
    }

    const data = await getReservationData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Reservations GET API error:", error);
    return NextResponse.json(
      { error: "Rezervasyon verileri alınamadı" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request, 16 * 1024);
    const {
      customerName,
      customerPhone,
      customerEmail,
      date,
      time,
      guests,
      serviceType,
      note,
      honeypot,
      locale,
    } = body;

    // Spam honeypot protection
    if (honeypot) {
      return NextResponse.json({ success: true, message: "İşlem tamamlandı" });
    }

    const normalizedName = String(customerName ?? "").trim();
    const normalizedPhone = String(customerPhone ?? "").trim();
    const normalizedDate = String(date ?? "").trim();
    const normalizedTime = String(time ?? "").trim();
    const phoneDigits = normalizedPhone.replace(/\D/g, "");
    // Validate server-side as well as in the browser. This protects the admin
    // calendar from malformed or past entries sent directly to the endpoint.
    if (
      typeof customerName !== "string" || typeof customerPhone !== "string" ||
      typeof date !== "string" || typeof time !== "string" ||
      (customerEmail !== undefined && customerEmail !== "" && (typeof customerEmail !== "string" || customerEmail.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))) ||
      (note !== undefined && (typeof note !== "string" || note.length > 300)) ||
      normalizedName.length < 2 ||
      normalizedName.length > 70 ||
      phoneDigits.length < 10 ||
      phoneDigits.length > 15 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate) ||
      !/^\d{2}:\d{2}$/.test(normalizedTime)
    ) {
      return NextResponse.json(
        { error: "Ad, telefon, tarih veya saat bilgisi geçersiz." },
        { status: 400 }
      );
    }

    if (!isFutureReservation(normalizedDate, normalizedTime)) {
      return NextResponse.json(
        { error: "Lütfen İstanbul saatine göre gelecekteki bir tarih ve çalışma saatleri içinde bir saat seçin." },
        { status: 400 },
      );
    }

    const guestCount = Math.max(1, Math.min(40, Math.trunc(Number(guests) || 2)));
    const validServiceType: ServiceType =
      serviceType === "cafe" ? "cafe" : "breakfast";
    const createdByStaff = body.manualEntry === true && await isAdminAuthenticated();
    if (body.manualEntry && !createdByStaff) return NextResponse.json({ error: "Oturum açın" }, { status: 401 });
    const reference = createdByStaff ? parseReference(body.reference) : undefined;
    if (createdByStaff && body.reference && !reference) {
      return NextResponse.json({ error: "VKE kodunu kontrol edin. van- ile başlayan talepleri önce listede arayın." }, { status: 400 });
    }

    const newReservation = await addReservation({
      customerName: normalizedName,
      customerPhone: normalizedPhone,
      customerEmail: customerEmail ? String(customerEmail).trim().slice(0, 100) : undefined,
      date: normalizedDate,
      time: normalizedTime,
      guests: guestCount,
      serviceType: validServiceType,
      note: note ? String(note).trim().slice(0, 300) : undefined,
      status: createdByStaff && body.status === "confirmed" ? "confirmed" : "pending",
      offline: !createdByStaff && process.env.NEXT_PUBLIC_VISIT_OPT_IN === "1"
        ? consentRecord(body.adClick, body.visitConsent) : undefined,
      campaign: reference?.campaign ?? sourceCode(body.campaign),
      reference: reference?.reference,
      whatsappReceived: createdByStaff && (Boolean(reference) || body.whatsappReceived === true),
      source: createdByStaff ? "staff" : "website",
    });

    const baseUrl = siteUrl || "https://www.tarihivankahvaltievi.com";
    const isEn = locale === "en";
    const icsUrl = `${baseUrl}/api/reservations/${newReservation.id}/ics${isEn ? "?locale=en" : ""}`;
    const calendarPageUrl = `${baseUrl}${isEn ? "/en" : ""}/rezervasyon/takvim/${newReservation.id}`;

    // Google Calendar direct template link
    const [reservationYear, reservationMonth, reservationDay] = newReservation.date.split("-");
    const [hour, min] = newReservation.time.split(":");
    const startStr = `${reservationYear}${reservationMonth}${reservationDay}T${hour}${min}00`;
    // 2 hours end
    const startDate = new Date(
      Number(reservationYear),
      Number(reservationMonth) - 1,
      Number(reservationDay),
      Number(hour),
      Number(min),
    );
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, "0");
    const endStr = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

    const gCalTitle = encodeURIComponent(
      isEn ? "Tarihi Van Breakfast House - table request" : "Tarihi Van Kahvaltı Evi - masa talebi"
    );
    const serviceLabel =
      newReservation.serviceType === "cafe"
        ? "Kafka Cafe"
        : isEn
        ? "Van Traditional Breakfast"
        : "Van Kahvaltısı";
    const gCalDetails = encodeURIComponent(
      isEn
        ? `Table request for ${newReservation.guests} guests. Service: ${serviceLabel}. Await restaurant confirmation.\n${displayAddress}\n${displayPhone}`
        : `${newReservation.guests} kişilik masa talebi. Hizmet: ${serviceLabel}. İşletme teyidini bekleyin.\n${displayAddress}\n${displayPhone}`
    );
    const gCalLocation = encodeURIComponent(`Tarihi Van Kahvaltı Evi, ${displayAddress}`);
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gCalTitle}&dates=${startStr}/${endStr}&details=${gCalDetails}&location=${gCalLocation}&ctz=Europe/Istanbul`;

    return NextResponse.json({
      success: true,
      reservation: { ...newReservation, offline: undefined },
      icsUrl,
      calendarPageUrl,
      googleCalendarUrl,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "DUPLICATE_REFERENCE") {
      return NextResponse.json({ error: "Bu kod zaten kayıtlı. Mevcut kaydı arayın." }, { status: 409 });
    }
    if (error instanceof RequestError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Reservation POST API error:", error);
    return NextResponse.json(
      { error: "Rezervasyon oluşturulurken bir hata oluştu" },
      { status: 500 }
    );
  }
}
