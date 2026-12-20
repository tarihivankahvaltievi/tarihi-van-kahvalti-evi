import { readJsonObject, RequestError } from "@/app/api/request-security";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/app/admin/auth-helper";
import {
  updateReservation,
  deleteReservation,
  getReservationById,
  type ReservationStatus,
  type Reservation,
} from "@/app/reservations/reservation-storage";
import { getIstanbulDate } from "@/app/rezervasyon/reservation-time";

export async function GET(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 401 });
    }

    const { id } = await props.params;
    const reservation = await getReservationById(id);
    if (!reservation) {
      return NextResponse.json({ error: "Rezervasyon bulunamadı" }, { status: 404 });
    }
    return NextResponse.json({ reservation });
  } catch (error) {
    console.error("Get reservation error:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 401 });
    }

    const { id } = await props.params;
    const body = await readJsonObject(request, 4096);
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        !Object.keys(body).length || Object.keys(body).some((key) => !["status", "attendance", "whatsappReceived", "withdraw"].includes(key)) ||
        ("withdraw" in body && body.withdraw !== true) ||
        ("whatsappReceived" in body && typeof body.whatsappReceived !== "boolean") ||
        ("status" in body && (typeof body.status !== "string" || !["pending", "confirmed", "cancelled"].includes(body.status))) ||
        ("attendance" in body && body.attendance !== null && (typeof body.attendance !== "string" || !["arrived", "no_show"].includes(body.attendance)))) {
      return NextResponse.json({ error: "Geçersiz durum veya ziyaret sonucu." }, { status: 400 });
    }
    const existing = await getReservationById(id);
    if (!existing) return NextResponse.json({ error: "Rezervasyon bulunamadı" }, { status: 404 });
    const status = (body.status ?? existing.status) as ReservationStatus;
    if (body.attendance && (status !== "confirmed" || existing.date > getIstanbulDate(new Date()) ||
        (body.attendance === "no_show" && Date.parse(`${existing.date}T${existing.time}:00+03:00`) > Date.now()))) {
      return NextResponse.json({ error: "Ziyaret sonucu yalnız tarihi gelmiş, onaylı bir kayıt için işlenebilir." }, { status: 400 });
    }
    const updated = await updateReservation(id, { status, ...(body.withdraw === true ? { offline: undefined } : {}), ...(typeof body.whatsappReceived === "boolean" ? { whatsappReceived: body.whatsappReceived } : {}), ...("attendance" in body ? { attendance: body.attendance as Reservation["attendance"] } : {}) });
    if (!updated) {
      return NextResponse.json({ error: "Rezervasyon bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({ success: true, reservation: updated });
  } catch (error) {
    if (error instanceof RequestError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Update reservation error:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 401 });
    }

    const { id } = await props.params;
    const deleted = await deleteReservation(id);
    if (!deleted) {
      return NextResponse.json({ error: "Rezervasyon bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete reservation error:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
