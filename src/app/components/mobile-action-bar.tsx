"use client";

import Link from "next/link";
import { CalendarCheck2, MapPin, MessageCircle, Phone, UtensilsCrossed } from "lucide-react";
import { mapsUrl, telUrl, whatsappUrlFor } from "../seo";
import styles from "./mobile-action-bar.module.css";

interface MobileActionBarProps {
  locale: string;
  pathname: string;
  hidden?: boolean;
}

export function MobileActionBar({ locale, pathname, hidden = false }: MobileActionBarProps) {
  if (hidden || pathname.startsWith("/admin")) {
    return null;
  }

  const isTr = locale === "tr";
  const isReservationPage = pathname === "/rezervasyon" || pathname === "/en/rezervasyon";
  const fourthHref = isReservationPage
    ? isTr
      ? "/menu"
      : "/en/menu"
    : isTr
      ? "/rezervasyon"
      : "/en/rezervasyon";
  const fourthLabel = isReservationPage
    ? isTr
      ? "Menü"
      : "Menu"
    : isTr
      ? "Masa İste"
      : "Book";

  return (
    <nav
      className={styles.bar}
      aria-label={isTr ? "Hızlı iletişim ve rezervasyon" : "Quick contact and booking"}
      data-analytics-surface="sticky_mobile_bar"
    >
      <a
        href={whatsappUrlFor(locale)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.item} ${styles.whatsapp}`}
        aria-label={isTr ? "WhatsApp üzerinden mesaj gönderin" : "Message on WhatsApp"}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      <a
        href={telUrl}
        className={styles.item}
        aria-label={isTr ? "Restoranı telefonla arayın" : "Call the restaurant"}
      >
        <Phone size={17} aria-hidden="true" />
        <span>{isTr ? "Ara" : "Call"}</span>
      </a>

      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.item}
        aria-label={isTr ? "Google Haritalar yol tarifi" : "Google Maps directions"}
      >
        <MapPin size={17} aria-hidden="true" />
        <span>{isTr ? "Yol Tarifi" : "Directions"}</span>
      </a>

      <Link
        href={fourthHref}
        className={`${styles.item} ${styles.primary}`}
        aria-label={
          isReservationPage
            ? isTr
              ? "Güncel menüyü görüntüleyin"
              : "View current menu"
            : isTr
              ? "Masa rezervasyon talebi gönderin"
              : "Request a table"
        }
      >
        {isReservationPage ? (
          <UtensilsCrossed size={17} aria-hidden="true" />
        ) : (
          <CalendarCheck2 size={17} aria-hidden="true" />
        )}
        <span>{fourthLabel}</span>
      </Link>
    </nav>
  );
}
