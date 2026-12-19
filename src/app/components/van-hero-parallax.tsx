"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { messagesFor, type SiteLocale } from "../home-localization";
import { Pause, Play, Star } from "lucide-react";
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
  const hero = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [readySlide, setReadySlide] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    if (hero.current) observer.observe(hero.current);
    const syncVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (previousSlide === null) return;
    const timer = setTimeout(() => setPreviousSlide(null), 1600);
    return () => clearTimeout(timer);
  }, [previousSlide]);

  const handleSelectSlide = (index: number) => {
    if (index === currentSlide) return;
    setCurrentSlide(index);
    // Returning to the outgoing photograph doesn't fire another image load.
    if (index === previousSlide) {
      const outgoing = hero.current?.querySelector(".is-exiting img");
      outgoing?.getAnimations().forEach((animation) => { animation.currentTime = 0; });
      setPreviousSlide(readySlide);
      setReadySlide(index);
    }
  };

  return (
    <section ref={hero} className="hero-section hero-cinematic" aria-label={messages.hero.aria}
      data-playing={loaded && inView && tabVisible && !paused}>
      {/* Inactive photographs stay out of the DOM until selected. Lazy images
          stacked inside the viewport can still download and compete with LCP. */}
      {heroSlides.map((slide, index) => {
        const isActive = index === readySlide;
        const isExiting = index === previousSlide;
        const arriving = isActive && previousSlide !== null;
        if (!isActive && index !== previousSlide && index !== currentSlide) return null;

        return (
          <div
            key={slide.image}
            className={`hero-slide hero-slide-${(index % 3) + 1} ${isActive ? "is-active" : ""} ${isExiting ? "is-exiting" : ""} ${arriving ? "is-arriving" : ""}`}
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
                if (index !== currentSlide) return;
                setLoaded(true);
                if (readySlide !== index) {
                  setPreviousSlide(readySlide);
                  setReadySlide(index);
                }
              }}
              onAnimationEnd={() => {
                // The zoom itself is the clock, so pause/resume keeps its position.
                if (isActive && currentSlide === index) {
                  handleSelectSlide((index + 1) % heroSlides.length);
                }
              }}
              onError={() => {
                if (index !== currentSlide) return;
                const next = (index + 1) % heroSlides.length;
                setCurrentSlide(next);
                if (next === readySlide) setPaused(true);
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
        <button
          className="hero-playback"
          type="button"
          aria-label={paused
            ? (locale === "en" ? "Resume slideshow" : "Fotoğraf geçişlerini sürdür")
            : (locale === "en" ? "Pause slideshow" : "Fotoğraf geçişlerini duraklat")}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
        </button>
      </div>
    </section>
  );
}
