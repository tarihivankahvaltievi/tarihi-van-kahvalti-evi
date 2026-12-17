"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Navigation } from "lucide-react";
import { mapsUrl } from "../seo";
import styles from "./mobile-action-bar.module.css";

interface MobileActionBarProps {
  locale: string;
  pathname: string;
  hidden?: boolean;
}

export function MobileActionBar({ locale, pathname, hidden }: MobileActionBarProps) {
  const isHome = pathname === "/" || pathname === "/en";
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const actions = document.querySelector(".hero-actions");
    if (!actions) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(entry.boundingClientRect.bottom <= 70);
    }, { rootMargin: "-70px 0px 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, [isHome, pathname]);

  if (hidden || pathname.startsWith("/admin") || (isHome && !pastHero)) return null;

  const isTr = locale === "tr";
  const isBooking = pathname === "/rezervasyon" || pathname === "/en/rezervasyon";
  const href = (isTr ? "" : "/en") + (isBooking ? "/menu" : "/rezervasyon");

  return (
    <nav
      className={styles.bar}
      aria-label={isTr ? "Hızlı bağlantılar" : "Quick links"}
      data-analytics-surface="sticky_mobile_bar"
    >
      <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
        <Navigation size={16} strokeWidth={1.6} aria-hidden="true" />
        {isTr ? "Yol Tarifi" : "Directions"}
      </a>
      <Image src="/images/brand-icon-small.png" width={34} height={34} alt="" />
      <Link href={href}>
        {isBooking ? (isTr ? "Menü" : "Menu") : (isTr ? "Rezervasyon" : "Book a table")}
        <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true" />
      </Link>
    </nav>
  );
}
