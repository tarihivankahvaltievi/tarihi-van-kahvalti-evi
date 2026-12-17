"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Navigation } from "lucide-react";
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

  const [scrollingUp, setScrollingUp] = useState(false);

  useEffect(() => {
    // Clamp rubber-band overscroll on iOS and ignore small direction changes.
    const position = () => Math.max(0, Math.min(window.scrollY,
      document.documentElement.scrollHeight - window.innerHeight));
    let anchor = position();
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = position();
      if (Math.abs(y - anchor) < 14 && y !== 0) return;
      setScrollingUp(y < anchor && y > 0);
      anchor = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  if (hidden || pathname.startsWith("/admin")) return null;
  const visible = (!isHome || pastHero) && !scrollingUp;

  const isTr = locale === "tr";
  const isBooking = pathname === "/rezervasyon" || pathname === "/en/rezervasyon";
  const href = (isTr ? "" : "/en") + (isBooking ? "/menu" : "/rezervasyon");

  return (
    <nav
      className={styles.bar}
      data-visible={visible}
      inert={!visible}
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
      </Link>
    </nav>
  );
}
