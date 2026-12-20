import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export type ReservationStatus = "pending" | "confirmed" | "cancelled";
export type ServiceType = "breakfast" | "cafe";

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (e.g. "10:30")
  guests: number;
  serviceType: ServiceType;
  note?: string;
  status: ReservationStatus;
  // Legacy records stay unknown until staff verifies them; confirmation alone
  // is never evidence that a guest visited the restaurant.
  campaign?: import("../booking-source").SourceCode;
  whatsappReceived?: boolean;
  arrivedAt?: string;
  offline?: { consentAt: string; sealed: string; version: number };
  reference?: string;
  source?: "website" | "staff";
  attendance?: "arrived" | "no_show" | null;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface ReservationData {
  reservations: Reservation[];
  lastUpdated: string;
}

const getLocalFilePath = () =>
  process.env.RESERVATION_DATA_FILE
    ? path.resolve(process.env.RESERVATION_DATA_FILE)
    : path.join(process.cwd(), "src/app/reservations/reservations-data.json");

// Helper to check if Supabase is configured
export function isSupabaseConfigured() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

// Generate default calendar feed token
export function getCalendarFeedToken(): string {
  const secret = process.env.CALENDAR_FEED_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("CALENDAR_FEED_SECRET veya ADMIN_PASSWORD tanımlanmalıdır.");
  }
  const tokenSecret = secret || "development-only-calendar-secret";
  return crypto.createHash("sha256").update(`calendar-feed-${tokenSecret}`).digest("hex").slice(0, 24);
}

// Validate calendar feed token
export function isValidCalendarFeedToken(token?: string | null): boolean {
  if (!token) return false;
  const expected = getCalendarFeedToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

async function readLocalReservationData(): Promise<ReservationData> {
  try {
    const rawData = await fs.readFile(getLocalFilePath(), "utf-8");
    return JSON.parse(rawData) as ReservationData;
  } catch {
    // If file doesn't exist yet or fails to parse, return empty structure
    return { reservations: [], lastUpdated: new Date().toISOString() };
  }
}

// Fetch from Supabase Rest API (stored in menu_state with id: 2 for cross-lambda persistence)
async function fetchFromSupabase(): Promise<ReservationData | null> {
  const url = `${process.env.SUPABASE_URL}/rest/v1/menu_state?id=eq.2&select=data&limit=1`;
  try {
    const res = await fetch(url, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      next: { revalidate: 0 },
    });
    if (!res.ok) {
      return null;
    }
    const list = await res.json();
    if (list && list.length > 0 && list[0]?.data?.reservations) {
      return list[0].data as ReservationData;
    }
  } catch (error) {
    console.error("Error fetching reservations from Supabase:", error);
  }
  return null;
}

// Save to Supabase Rest API (Upsert into menu_state with id: 2)
async function saveToSupabase(data: ReservationData): Promise<boolean> {
  const url = `${process.env.SUPABASE_URL}/rest/v1/menu_state`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({ id: 2, data }),
    });
    if (!res.ok) {
      console.error("Supabase reservation upsert failed", res.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error saving reservations to Supabase:", error);
    return false;
  }
}

// In-memory fallback for serverless environments where filesystem is read-only
let memoryReservations: Reservation[] = [];

export async function getReservationData(): Promise<ReservationData> {
  if (isSupabaseConfigured()) {
    const data = await fetchFromSupabase();
    if (data && data.reservations) {
      return data;
    }
  }
  const localData = await readLocalReservationData();
  if (localData && localData.reservations && localData.reservations.length > 0) {
    return localData;
  }
  return {
    reservations: memoryReservations,
    lastUpdated: new Date().toISOString(),
  };
}

export async function saveReservationData(data: ReservationData): Promise<boolean> {
  const cutoff = Date.now() - 30 * 86400000;
  for (const r of data.reservations) {
    if (r.offline && (r.status === "cancelled" || Date.parse(r.offline.consentAt) <= cutoff)) delete r.offline;
  }
  data.lastUpdated = new Date().toISOString();

  if (isSupabaseConfigured()) {
    if (await saveToSupabase(data)) {
      memoryReservations = [...data.reservations];
      return true;
    }
    if (process.env.NODE_ENV === "production") return false;
  }

  try {
    const filePath = getLocalFilePath();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
    memoryReservations = [...data.reservations];
    return true;
  } catch {
    // An ephemeral serverless instance cannot confirm a durable reservation.
    if (process.env.NODE_ENV === "production") return false;
    memoryReservations = [...data.reservations];
    return true;
  }
}

export async function addReservation(
  reservationInput: Omit<Reservation, "id" | "createdAt" | "updatedAt">
): Promise<Reservation> {
  const data = await getReservationData();
  if (reservationInput.reference && data.reservations.some(r => r.reference === reservationInput.reference)) {
    throw new Error("DUPLICATE_REFERENCE");
  }
  const now = new Date().toISOString();

  // Format unique friendly ID e.g. "van-20261015-842"
  const dateCompact = (reservationInput.date || "").replace(/-/g, "");
  const randomSuffix = crypto.randomBytes(12).toString("hex");
  const id = `van-${dateCompact || Date.now()}-${randomSuffix}`;

  const newReservation: Reservation = {
    ...reservationInput,
    id,
    createdAt: now,
    updatedAt: now,
  };

  // Add to top of list
  data.reservations = [newReservation, ...data.reservations];
  if (!(await saveReservationData(data))) {
    throw new Error("Rezervasyon kalıcı depolamaya kaydedilemedi");
  }
  return newReservation;
}

export async function updateReservation(
  id: string,
  updates: Partial<Omit<Reservation, "id" | "createdAt">>
): Promise<Reservation | null> {
  const data = await getReservationData();
  const index = data.reservations.findIndex((r) => r.id === id);
  if (index === -1) return null;

  const updatedReservation: Reservation = {
    ...data.reservations[index],
    ...updates,
    ...(updates.attendance === "arrived" && !data.reservations[index].arrivedAt
      ? { arrivedAt: new Date().toISOString() } : {}),
    updatedAt: new Date().toISOString(),
    ...(updates.status && updates.status !== "confirmed" ? { attendance: null } : {}),
  };

  data.reservations[index] = updatedReservation;
  if (!(await saveReservationData(data))) return null;
  return updatedReservation;
}

export async function deleteReservation(id: string): Promise<boolean> {
  const data = await getReservationData();
  const initialLength = data.reservations.length;
  data.reservations = data.reservations.filter((r) => r.id !== id);
  if (data.reservations.length === initialLength) return false;

  return saveReservationData(data);
}

export async function getReservationById(id: string): Promise<Reservation | null> {
  const data = await getReservationData();
  return data.reservations.find((r) => r.id === id) || null;
}

// Only merge exact saved request IDs. Never create a table from free-form chat.
// A conflicting write causes a retry from Meta rather than replacing newer data.
export async function markInbound(refs: Set<string>) {
  const remote = isSupabaseConfigured();
  const data = remote ? await fetchFromSupabase() : await getReservationData();
  if (!data) return false;
  const matches = data.reservations.filter(r => !r.whatsappReceived && r.source === "website" && refs.has(r.id));
  if (!matches.length) return true;
  const previous = data.lastUpdated;
  const now = new Date().toISOString();
  for (const r of matches) {
    r.whatsappReceived = true;
    r.updatedAt = now;
  }
  if (!remote) return saveReservationData(data);
  if (!previous) return false;
  data.lastUpdated = now;
  const role = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const response = await fetch(process.env.SUPABASE_URL + "/rest/v1/menu_state?id=eq.2&data->>lastUpdated=eq." + encodeURIComponent(previous) + "&select=id", {
    method: "PATCH", headers: { apikey: role, Authorization: "Bearer " + role,
      "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ data }),
  });
  return response.ok && (await response.json()).length === 1;
}
