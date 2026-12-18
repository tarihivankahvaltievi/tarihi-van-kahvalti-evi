"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MessageCircle } from "lucide-react";
import { whatsappUrlFor } from "./seo";
import { messagesFor, type SiteLocale } from "./home-localization";
import { MobileActionBar } from "./components/mobile-action-bar";

export type PageNavigation = {
  language: string;
  homeHref: string;
  open: string;
  close: string;
  languageLabel: string;
  items: { href: string; label: string }[];
  languages: { href: string; label: string; language: string }[];
};

export default function ClientPage({ children, locale = "tr", navigation }: {
  children: ReactNode; locale?: SiteLocale; navigation?: PageNavigation;
}) {
  const messages = messagesFor(locale);
  const openLabel = navigation?.open ?? messages.nav.open;
  const closeLabel = navigation?.close ?? messages.nav.close;
  const router = useRouter();
  const pathname = usePathname();
  const isMenuPage = pathname === "/menu" || pathname === "/en/menu";
  const isLocationPage = pathname === "/konum" || pathname === "/en/location";
  const isReservationPage = pathname === "/rezervasyon" || pathname === "/en/rezervasyon";
  const alternateHref = isMenuPage
    ? locale === "en" ? "/menu" : "/en/menu"
    : isReservationPage
    ? locale === "en" ? "/rezervasyon" : "/en/rezervasyon"
    : isLocationPage
    ? locale === "en" ? "/konum" : "/en/location"
    : messages.alternateHref;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const scrollFrame = useRef<number | null>(null);
  const scrolledRef = useRef(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateScrollState = () => {
      scrollFrame.current = null;
      const currentScrollY = Math.max(window.scrollY, 0);
      const nextScrolled = currentScrollY > 20;

      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }
      lastScrollY.current = currentScrollY;
    };

    const handleScroll = () => {
      if (scrollFrame.current === null) {
        scrollFrame.current = window.requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    lastScrollY.current = Math.max(window.scrollY, 0);
    updateScrollState();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollFrame.current !== null) {
        window.cancelAnimationFrame(scrollFrame.current);
      }
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );

    const observeNewElements = (root: ParentNode) => {
      if (root instanceof Element && root.matches("[data-aos]:not(.aos-animate)")) {
        observer.observe(root);
      }
      root.querySelectorAll("[data-aos]:not(.aos-animate)").forEach((el) => observer.observe(el));
    };

    observeNewElements(document);

    const mutationObserver = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element) observeNewElements(node);
        }
      }
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);


  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }

      if (event.key === "Tab") {
        const focusable = Array.from(
          menuPanelRef.current?.querySelectorAll<HTMLElement>(
            "[data-menu-title], a[href], button:not([disabled])",
          ) ?? [],
        );

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const menuButton = menuButtonRef.current;
    const focusFrame = window.requestAnimationFrame(() => {
      menuPanelRef.current?.querySelector<HTMLElement>("[data-menu-title]")?.focus();
    });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      menuButton?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleBookingRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ itemTitle?: string; category?: string }>).detail;
      const targetPath = locale === "en" ? "/en/rezervasyon" : "/rezervasyon";
      const params = new URLSearchParams();
      if (detail?.category) {
        params.set("service", detail.category.toLowerCase().includes("cafe") ? "cafe" : "breakfast");
      }
      if (detail?.itemTitle) {
        params.set("item", detail.itemTitle);
      }
      const queryStr = params.toString() ? `?${params.toString()}` : "";
      router.push(`${targetPath}${queryStr}`);
    };

    window.addEventListener("open-booking", handleBookingRequest);
    return () => window.removeEventListener("open-booking", handleBookingRequest);
  }, [locale, router]);



  return (
    <>
      <div id="top" lang={navigation?.language ?? messages.documentLanguage} className={`site-shell theme-breakfast ${isMenuPage ? "menu-page-shell" : ""} ${navigation ? "coffee-page-shell" : ""}`}>
        <header className={`header-wrapper ${scrolled ? "is-scrolled" : ""}`}>
          <nav className="glass-nav">
            <div className="nav-container">
              <Link
                className="nav-logo"
                href={navigation?.homeHref ?? messages.homeHref}
                dir="ltr"
                onClick={(e) => {
                  setMenuOpen(false);
                  if (pathname === "/" || pathname === "/en") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
                  }
                }}
              >
                <div className="nav-logo-emblem" aria-hidden="true">
                  <Image
                    src="/images/brand-icon-small.png"
                    alt="Tarihi Van Kahvaltı Evi"
                    width={38}
                    height={48}
                    loading="eager"
                    className="brand-logo-image"
                    style={{ width: "100%", height: "auto" }}
                  />
                </div>
                <div className="nav-logo-text">
                  <span className="nav-logo-provenance">1978 · BEYOĞLU</span>
                  <Image className="nav-logo-main" src="/icons/tarihi-van.svg" width={134} height={20} alt="Tarihi Van" loading="eager" />
                  <span className="nav-logo-sub">KAHVALTI EVİ</span>
                </div>
              </Link>

              <ul className="nav-links">
                {navigation ? navigation.items.map((item) => (
                  <li key={item.href}><Link href={item.href} className={`nav-link ${pathname === item.href ? "active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link></li>
                )) : <>
                <li>
                  <Link
                    href={messages.homeHref}
                    className={`nav-link ${pathname === "/" || pathname === "/en" ? "active" : ""}`}
                  >
                    {locale === "en" ? "HOME" : "ANA SAYFA"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.aboutHref}
                    className={`nav-link ${pathname === "/hikayemiz" ? "active" : ""}`}
                  >
                    {locale === "en" ? "ABOUT US" : "HİKAYEMİZ"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.menuHref}
                    className={`nav-link ${isMenuPage ? "active" : ""}`}
                  >
                    {locale === "en" ? "MENU" : "MENÜ"}
                  </Link>
                </li>
                {(locale === "tr" || locale === "en") && (
                  <li>
                    <Link href={locale === "en" ? "/en/coffee-taksim" : "/taksim-kafe"} className={`nav-link ${pathname.endsWith("coffee-taksim") || pathname === "/taksim-kafe" ? "active" : ""}`}>
                      {locale === "en" ? "COFFEE" : "KAHVE"}
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    href={locale === "en" ? "/en/rezervasyon" : "/rezervasyon"}
                    className={`nav-link ${isReservationPage ? "active" : ""}`}
                  >
                    {locale === "en" ? "RESERVATION" : "REZERVASYON"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.galleryHref}
                    className="nav-link"
                  >
                    {locale === "en" ? "GALLERY" : "GALERİ"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.faqHref}
                    className="nav-link"
                  >
                    {locale === "en" ? "FAQ" : "SSS"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={locale === "en" ? "/en/location" : "/konum"}
                    className={`nav-link ${isLocationPage ? "active" : ""}`}
                  >
                    {locale === "en" ? "LOCATION" : "KONUM"}
                  </Link>
                </li>
                <li className="nav-lang-item">
                  <Link
                    className="nav-language"
                    href={alternateHref}
                    hrefLang={locale === "en" ? "tr" : "en"}
                    lang={locale === "en" ? "tr" : "en"}
                    aria-label={locale === "en" ? "TR — Türkçe" : "EN — English"}
                  >
                    {locale === "en" ? "TR" : "EN"}
                  </Link>
                </li>
                </>}
              </ul>

              <div className="nav-actions-mobile">
                {!navigation && (
                  <Link
                    className="nav-language-mobile"
                    href={alternateHref}
                    hrefLang={locale === "en" ? "tr" : "en"}
                    lang={locale === "en" ? "tr" : "en"}
                    aria-label={locale === "en" ? "TR — Türkçe" : "EN — English"}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "TR" : "EN"}
                  </Link>
                )}
                <button
                  ref={menuButtonRef}
                  type="button"
                  className={`mobile-toggle ${menuOpen ? "open" : ""}`}
                  aria-label={menuOpen ? closeLabel : openLabel}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-drawer-menu"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <span className="toggle-bar top-bar" />
                  <span className="toggle-bar mid-bar" />
                  <span className="toggle-bar bot-bar" />
                </button>
              </div>
            </div>

            <div
              id="mobile-drawer-menu"
              ref={menuPanelRef}
              className={`mobile-drawer ${menuOpen ? "open" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-hidden={!menuOpen}
            >
              <ul className="mobile-links">
                {navigation ? navigation.items.map((item) => (
                  <li key={item.href}><Link href={item.href} className={`mobile-link ${pathname === item.href ? "active" : ""}`} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link></li>
                )) : <>
                <li>
                  <Link
                    href={messages.homeHref}
                    className={`mobile-link ${pathname === "/" || pathname === "/en" ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "HOME" : "ANA SAYFA"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.aboutHref}
                    className={`mobile-link ${pathname === "/hikayemiz" ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "OUR STORY" : "HİKAYEMİZ"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.menuHref}
                    className={`mobile-link ${isMenuPage ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "MENU" : "MENÜ"}
                  </Link>
                </li>
                {(locale === "tr" || locale === "en") && (
                  <li>
                    <Link
                      href={locale === "en" ? "/en/coffee-taksim" : "/taksim-kafe"}
                      className={`mobile-link ${pathname === "/taksim-kafe" ? "active" : ""}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {locale === "en" ? "COFFEE" : "KAHVE"}
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    href={locale === "en" ? "/en/rezervasyon" : "/rezervasyon"}
                    className={`mobile-link ${isReservationPage ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "RESERVATION" : "REZERVASYON"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.galleryHref}
                    className="mobile-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "GALLERY" : "GALERİ"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={messages.faqHref}
                    className="mobile-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "FAQ" : "SSS"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={locale === "en" ? "/en/location" : "/konum"}
                    className={`mobile-link ${isLocationPage ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {locale === "en" ? "LOCATION" : "KONUM"}
                  </Link>
                </li>
                </>}
              </ul>
              <div className="mobile-drawer-actions">
                {navigation ? <nav aria-label={navigation.languageLabel} className="mobile-drawer-intl-list">
                  {navigation.languages.map((item) => <Link key={item.href} href={item.href} hrefLang={item.language} lang={item.language} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
                </nav> : <>
                <Link
                  className="mobile-drawer-lang-btn"
                  href={alternateHref}
                  hrefLang={locale === "en" ? "tr" : "en"}
                  lang={locale === "en" ? "tr" : "en"}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{locale === "en" ? "Türkçe versiyona geç (TR)" : "Switch to English (EN)"}</span>
                </Link>
                <a
                  href={whatsappUrlFor(locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-drawer-whatsapp-btn"
                  data-analytics-surface="mobile_drawer"
                  onClick={() => {
                    setMenuOpen(false);
                  }}
                >
                  <MessageCircle size={16} />
                  <span>{locale === "en" ? "WhatsApp Reservation" : "WhatsApp Rezervasyon"}</span>
                </a>
                <div className="mobile-drawer-intl-list">
                  <Link href="/en/blog/turkish-breakfast-istanbul" hrefLang="en" prefetch={false} onClick={() => setMenuOpen(false)}>English Guide</Link>
                  <Link href="/ru/blog/turetskiy-zavtrak-stambul" hrefLang="ru" prefetch={false} onClick={() => setMenuOpen(false)}>Русский гид</Link>
                  <Link href="/ar/blog/turkish-breakfast-istanbul" hrefLang="ar" prefetch={false} onClick={() => setMenuOpen(false)}>دليل تركي</Link>
                  <Link href="/ko" hrefLang="ko" prefetch={false} onClick={() => setMenuOpen(false)}>한국어 안내</Link>
                  <Link href="/ja/blog/istanbul-bal-kaymak" hrefLang="ja" prefetch={false} onClick={() => setMenuOpen(false)}>日本語ガイド</Link>
                  <Link href="/zh-cn" hrefLang="zh-CN" prefetch={false} onClick={() => setMenuOpen(false)}>中文指南</Link>
                  <Link href="/es" hrefLang="es" prefetch={false} onClick={() => setMenuOpen(false)}>Español</Link>
                </div>                </>}

              </div>
            </div>
          </nav>
        </header>

        <button
          type="button"
          className={`mobile-drawer-backdrop ${menuOpen ? "open" : ""}`}
          aria-label={closeLabel}
          tabIndex={-1}
          onClick={() => setMenuOpen(false)}
        />

        {children}

        <MobileActionBar
          key={pathname}
          locale={navigation?.language ?? locale}
          pathname={pathname}
          hidden={menuOpen}
        />
      </div>
    </>
  );
}
