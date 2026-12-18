"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { messagesFor, type SiteLocale } from "../home-localization";
import { Star } from "lucide-react";
import { googleMapsSnapshot } from "../seo";

type HeroSlide = {
  image: string;
  altTr: string;
  altEn: string;
};

const heroSlides: HeroSlide[] = [
  {
    image: "/images/terrace-tea.webp",
    altTr: "Beyoğlu’nda çiçekli balkonda çay ve Van kahvaltısı",
    altEn: "Tea and Van breakfast on the flower-lined balcony",
  },
  {
    image: "/images/breakfast-spread.webp",
    altTr: "Geleneksel Van serpme kahvaltısı, otlu peynir, bal kaymak ve taze çay",
    altEn: "Traditional Van breakfast spread with regional cheese, honey and clotted cream",
  },
  {
    image: "/images/hands-table.webp",
    altTr: "Kahvaltı sofrasında paylaşılan yöresel lezzetler",
    altEn: "Regional dishes shared across the breakfast table",
  },
  {
    image: "/images/hero-parallax/sucuk-egg-action.webp",
    altTr: "Bakır sahanda cızırdayan taze tereyağlı sucuklu yumurta",
    altEn: "Sizzling Turkish sucuk and eggs in traditional copper pan",
  },
  {
    image: "/images/hero-parallax/terrace-table.webp",
    altTr: "Tarihi Van Kahvaltı Evi sıcak sofra atmosferi",
    altEn: "Warm historic dining atmosphere at Tarihi Van Kahvaltı Evi",
  },
];

export function VanHeroParallax({ locale = "tr" }: { locale?: SiteLocale }) {
  const messages = messagesFor(locale);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState<number | null>(null);
  const [readySlide, setReadySlide] = useState(0);
  useEffect(() => {
    if (previousSlide === null || readySlide !== currentSlide) return;
    const timer = setTimeout(() => setPreviousSlide(null), 1500);
    return () => clearTimeout(timer);
  }, [currentSlide, readySlide, previousSlide]);

  const handleSelectSlide = (index: number) => {
    if (index === currentSlide) return;
    // Keep the last decoded photograph visible on a slow connection.
    setPreviousSlide(index === readySlide ? null : readySlide);
    setCurrentSlide(index);
  };

  return (
    <section className="hero-section hero-cinematic" aria-label={messages.hero.aria}>
      {/* Inactive photographs stay out of the DOM until selected. Lazy images
          stacked inside the viewport can still download and compete with LCP. */}
      {heroSlides.map((slide, index) => {
        const isActive = index === readySlide;
        const isExiting = index === previousSlide && readySlide === currentSlide;
        if (!isActive && index !== previousSlide && index !== currentSlide) return null;

        return (
          <div
            key={slide.image}
            className={`hero-slide hero-slide-${(index % 3) + 1} ${index === 0 ? "is-initial" : ""} ${isActive ? "is-active" : ""} ${isExiting ? "is-exiting" : ""}`}
            aria-hidden={!isActive}
          >
            <Image
              src={slide.image}
              alt={locale === "en" ? slide.altEn : slide.altTr}
              fill
              sizes="(max-width: 1440px) 100vw, 1440px"
              quality={75}
              loading="eager"
              fetchPriority={index === 0 ? "high" : undefined}
              onLoad={() => {
                if (index === currentSlide) setReadySlide(index);
              }}
              onError={() => {
                if (index !== currentSlide || index === readySlide) return;
                setCurrentSlide(readySlide);
                setPreviousSlide(null);
              }}
              className="hero-slide-image"
            />
          </div>
        );
      })}

      <div className="hero-overlay" aria-hidden="true" />

      <div className="container hero-content">
        <div className="hero-content-inner animate-fade-in">
          {locale === "en" ? (
            <div className="hero-title hero-title-en">
              <p className="hero-title-en-eyebrow">A Family Story Since 1978 · Beyoğlu</p>
              <h1 className="hero-title-en-main">
                Traditional Turkish Breakfast
                <span className="sr-only"> near Taksim — Tarihi Van Kahvaltı Evi</span>
              </h1>
              <p className="hero-title-en-sub">Tarihi Van Kahvaltı Evi · Near Taksim Square</p>
            </div>
          ) : (
            <h1 className="hero-title hero-title-visual">
              <span className="sr-only">Taksim’de serpme kahvaltı · Tarihi Van Kahvaltı Evi</span>
              <Image
                src="/images/hero-title-lockup-heritage.webp"
                alt=""
                width={1200}
                height={431}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 768px) 352px, 624px"
                className="hero-title-lockup-image"
              />
            </h1>
          )}
          <div className="hero-actions">
            <Link href={messages.menuHref} className="btn btn-primary" data-analytics-surface="home_hero">
              {locale === "en" ? "MENU" : "MENÜ"}
            </Link>
            <Link
              href={locale === "en" ? "/en/rezervasyon" : "/rezervasyon"}
              className="btn btn-secondary-hero"
              data-analytics-surface="home_hero"
            >
              {locale === "en" ? "RESERVATIONS" : "REZERVASYON"}
            </Link>
          </div>
          <a
            className="hero-review-source"
            href={googleMapsSnapshot.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-surface="home_review_source"
            data-analytics-purpose="review_source"
          >
            <Image src="/icons/google-maps.svg" width={15} height={22} alt="" />
            Google Maps
            <Star size={16} fill="#fbbc04" color="#fbbc04" aria-hidden="true" />
            <strong>{googleMapsSnapshot.rating.toFixed(1)}/5</strong>
          </a>
        </div>
      </div>

      <div className="carousel-indicators" role="group" aria-label={locale === "en" ? "Hero photographs" : "Hero fotoğrafları"}>
        {heroSlides.map((_, index) => (
          <button
            key={index}
            type="button"
            className={`indicator-dot ${index === currentSlide ? "active" : ""}`}
            onClick={() => handleSelectSlide(index)}
            aria-label={locale === "en" ? `Show photograph ${index + 1}` : `${index + 1}. fotoğrafı göster`}
            aria-current={index === currentSlide ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
