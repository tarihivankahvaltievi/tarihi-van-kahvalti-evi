"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarCheck2, ChevronDown, ChevronRight, MapPin, MessageCircle, Phone, Search, X } from "lucide-react";
import styles from "./menu.module.css";
import type { MenuCategory, MenuItem } from "./menu-data";
import { localizeMenuDate, type MenuLocale } from "./menu-localization";
import { getMenuOrderNote } from "./menu-rules";
import { getOrderingQuestions } from "./ordering-questions";
import { OrderingGuide } from "../components/ordering-guide";
import { trackEvent } from "../analytics";
import { address, mapsUrl, openingHours, telUrl, whatsappUrlFor } from "../seo";

export type HamourChapter = {
  id: string;
  label: { tr: string; en: string };
  iconWhite: string;
  iconDark: string;
  sections: {
    title: { tr: string; en: string };
    categories: string[];
  }[];
  heroImageFallback: string;
};

const HAMOUR_CHAPTERS: HamourChapter[] = [
  {
    id: "serpme-kahvalti",
    label: { tr: "Serpme Kahvaltı", en: "Serpme Breakfast" },
    iconWhite: "/hamour/mi_tab-input-4-img-1.png",
    iconDark: "/hamour/mi_tab-input-4-img-2_1.png",
    sections: [
      {
        title: { tr: "KAHVALTI MENÜLERİ", en: "BREAKFAST MENUS" },
        categories: ["kahvalti-menuleri"],
      },
      {
        title: { tr: "GÖZLEMELER & PİŞİ", en: "FLATBREADS & PİŞİ" },
        categories: ["gozlemeler"],
      },
    ],
    heroImageFallback: "/images/menu-products/serpme-fix-menu.webp",
  },
  {
    id: "sahandan-sicaklar",
    label: { tr: "Sahandan Sıcaklar", en: "Hot Pan Dishes" },
    iconWhite: "/hamour/mi_tab-input-3-img-1.png",
    iconDark: "/hamour/mi_tab-input-3-img-2.png",
    sections: [
      {
        title: { tr: "MENEMENLER", en: "MENEMEN SPECIALTIES" },
        categories: ["menemenler"],
      },
      {
        title: { tr: "OMLETLER", en: "OMELETTES" },
        categories: ["omletler"],
      },
      {
        title: { tr: "SAHANDA YUMURTALAR", en: "FRIED EGGS" },
        categories: ["yumurtalar"],
      },
      {
        title: { tr: "SAHAN LEZZETLERİ & KUYMAK", en: "PAN SPECIALTIES & KUYMAK" },
        categories: ["sahanlar"],
      },
    ],
    heroImageFallback: "/images/menu-products/sucuklu-menemen.webp",
  },
  {
    id: "yoresel-tatlar",
    label: { tr: "Yöresel Lezzetler", en: "Heritage Flavors" },
    iconWhite: "/hamour/mi_tab-input-1-img-1.png",
    iconDark: "/hamour/mi_tab-input-1-img-2.png",
    sections: [
      {
        title: { tr: "VAN MİRASI LEZZETLER", en: "VAN HERITAGE DELIGHTS" },
        categories: ["yoresel-tatlar"],
      },
    ],
    heroImageFallback: "/images/menu-products/tereyagli-cevizli-murtuga.webp",
  },
  {
    id: "peynirler-soguklar",
    label: { tr: "Peynir & Soğuklar", en: "Cheeses & Cold" },
    iconWhite: "/hamour/mi_patisseria-beyaz_1.png",
    iconDark: "/hamour/mi_patisseria.png",
    sections: [
      {
        title: { tr: "GELENEKSEL VAN PEYNİRLERİ", en: "TRADITIONAL VAN CHEESES" },
        categories: ["peynirler"],
      },
      {
        title: { tr: "ZEYTİNLER & SÖĞÜŞ", en: "OLIVES & FRESH SALAD" },
        categories: ["zeytinler"],
      },
    ],
    heroImageFallback: "/images/menu-products/otlu-peynir.webp",
  },
  {
    id: "receller-ballar",
    label: { tr: "Reçeller & Ballar", en: "Jams & Honeys" },
    iconWhite: "/hamour/mi_pasta-beyaz.png",
    iconDark: "/hamour/mi_pasta.png",
    sections: [
      {
        title: { tr: "BALLAR & KAHVALTILIK TATLILAR", en: "HONEYS & BREAKFAST SWEETS" },
        categories: ["ballar"],
      },
      {
        title: { tr: "TARİHİ ANNE REÇELLERİ", en: "HISTORICAL MOTHER'S JAMS" },
        categories: ["receller"],
      },
    ],
    heroImageFallback: "/images/menu-products/bal-kaymak.webp",
  },
  {
    id: "icecekler",
    label: { tr: "Çay, Kahve & İçecek", en: "Drinks & Coffee" },
    iconWhite: "/hamour/mi_tab-input-2-img-1.png",
    iconDark: "/hamour/mi_tab-input-2-img-2.png",
    sections: [
      {
        title: { tr: "SICAK ÇAYLAR & İÇECEKLER", en: "HOT TEAS & BEVERAGES" },
        categories: ["sicak-icecekler"],
      },
      {
        title: { tr: "TÜRK KAHVESİ & KAHVELER", en: "TURKISH COFFEE & SPECIALTY" },
        categories: ["sicak-kahveler"],
      },
      {
        title: { tr: "DOĞAL BİTKİ ÇAYLARI", en: "NATURAL HERBAL TEAS" },
        categories: ["bitki-caylari"],
      },
      {
        title: { tr: "SOĞUK KAHVELER", en: "ICED COFFEES" },
        categories: ["soguk-kahveler"],
      },
      {
        title: { tr: "SOĞUK VE TAZE İÇECEKLER", en: "COLD & FRESH BEVERAGES" },
        categories: ["soft-icecekler", "soguk-icecekler"],
      },
      {
        title: { tr: "SMOOTHIE & MILKSHAKE", en: "SMOOTHIES & MILKSHAKES" },
        categories: ["milkshake-frozen-smoothie"],
      },
    ],
    heroImageFallback: "/images/menu-products/turk-kahvesi.webp",
  },
];

const categoryFallbacks: Record<string, string> = {
  "kahvalti-menuleri": "/images/menu-products/serpme-fix-menu.webp",
  gozlemeler: "/images/menu-products/gozleme.webp",
  peynirler: "/images/menu-products/otlu-peynir.webp",
  zeytinler: "/images/menu-products/karisik-zeytin.webp",
  "yoresel-tatlar": "/images/menu-products/tereyagli-cevizli-murtuga.webp",
  receller: "/images/menu-products/ceviz-receli.webp",
  ballar: "/images/menu-products/bal-kaymak.webp",
  omletler: "/images/menu-products/et-karisik-omlet.webp",
  menemenler: "/images/menu-products/sucuklu-menemen.webp",
  yumurtalar: "/images/menu-products/sahanda-sucuk.webp",
  sahanlar: "/images/menu-products/sahanda-kavurma.webp",
  "sicak-icecekler": "/images/tea-service.webp",
  "bitki-caylari": "/images/tea-service.webp",
  "soft-icecekler": "/images/menu-products/milkshake.webp",
  "soguk-icecekler": "/images/menu-products/milkshake.webp",
  "sicak-kahveler": "/images/menu-products/turk-kahvesi.webp",
  "soguk-kahveler": "/images/menu-products/ice-latte.webp",
  "milkshake-frozen-smoothie": "/images/menu-products/milkshake.webp",
};

export function getItemImage(item: MenuItem, fallback: string): string {
  if (item.image && item.image.trim() !== "") {
    return item.image;
  }
  return categoryFallbacks[item.category] || fallback;
}

// Accept both Turkish keyboards and unaccented searches such as "pisi".
function searchKey(text: string) {
  return text.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "");
}

interface MenuExperienceProps {
  initialItems: MenuItem[];
  initialCategories: MenuCategory[];
  lastUpdated: string;
  locale?: MenuLocale;
}

export function MenuExperience({
  initialItems,
  initialCategories,
  lastUpdated,
  locale = "tr",
}: MenuExperienceProps) {
  const isEn = locale === "en";
  // Every category and item is rendered once. Navigation scrolls to existing
  // HTML rather than mounting products only after a category click.
  const orderedCategories = useMemo(() => {
    const chapterOrder = HAMOUR_CHAPTERS.flatMap((chapter) =>
      chapter.sections.flatMap((section) => section.categories),
    );
    const order = (id: string) => {
      const index = chapterOrder.indexOf(id);
      return index === -1 ? chapterOrder.length : index;
    };
    return [...initialCategories].sort((a, b) => order(a.id) - order(b.id));
  }, [initialCategories]);

  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const availableCategories = useMemo(() => orderedCategories.filter((category) =>
    initialItems.some((item) => item.category === category.id)), [orderedCategories, initialItems]);
  // Shared boilerplate belongs in the details, not beside every drink price.
  const repeatedDescriptions = useMemo(() => {
    const seen = new Set<string>();
    const repeated = new Set<string>();
    for (const item of initialItems) {
      if (seen.has(item.description)) repeated.add(item.description);
      seen.add(item.description);
    }
    return repeated;
  }, [initialItems]);
  const term = searchKey(query.trim());
  const results = useMemo(() => {
    if (!term) return initialItems;
    const matchingCategories = new Set(availableCategories
      .filter((category) => searchKey(category.label).includes(term))
      .map((category) => category.id));
    return initialItems.filter((item) => matchingCategories.has(item.category)
      || searchKey(item.name).includes(term) || searchKey(item.id.replaceAll("-", " ")).includes(term));
  }, [initialItems, availableCategories, term]);

  function changeSearch(value: string) {
    setQuery(value);
    listRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 993px)");
    const reset = () => { if (desktop.matches) setQuery(""); };
    desktop.addEventListener("change", reset);
    return () => desktop.removeEventListener("change", reset);
  }, []);

  // Active Chapter
  const [activeChapterId, setActiveChapterId] = useState<string>("serpme-kahvalti");
  const activeChapter = useMemo(() => {
    return (
      HAMOUR_CHAPTERS.find((ch) => ch.id === activeChapterId) || HAMOUR_CHAPTERS[0]
    );
  }, [activeChapterId]);

  // Chapter Items
  const chapterItems = useMemo(() => {
    const validCatIds = new Set(
      activeChapter.sections.flatMap((sec) => sec.categories),
    );
    return initialItems.filter((it) => validCatIds.has(it.category));
  }, [activeChapter, initialItems]);

  // Active item for desktop preview
  const [activeItemId, setActiveItemId] = useState<string>("");

  useEffect(() => {
    const revealHashTarget = () => {
      let targetId: string;
      try {
        targetId = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return; // Ignore malformed fragments without breaking menu interaction.
      }
      if (!targetId) return;

      const targetItem = initialItems.find((item) => item.id === targetId);
      const targetCategory = initialCategories.find((category) => category.id === targetId);
      const categoryId = targetItem?.category ?? targetCategory?.id;
      if (!categoryId) return;
      setQuery("");
      const targetChapter = HAMOUR_CHAPTERS.find((chapter) =>
        chapter.sections.some((section) => section.categories.includes(categoryId)),
      );
      if (targetChapter) setActiveChapterId(targetChapter.id);
      setActiveItemId(targetItem?.id ?? initialItems.find((item) => item.category === categoryId)?.id ?? "");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.getElementById(targetId)?.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    };

    const frame = window.requestAnimationFrame(revealHashTarget);
    window.addEventListener("hashchange", revealHashTarget);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", revealHashTarget);
    };
  }, [initialItems, initialCategories]);

  const activeItem = useMemo(() => {
    return initialItems.find((it) => it.id === activeItemId) || chapterItems[0] || null;
  }, [chapterItems, activeItemId, initialItems]);

  // Modal Item (for mobile click & desktop detail view)
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  const handleOpenModal = useCallback((item: MenuItem) => {
    modalTriggerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setModalItem(item);
    trackEvent("menu_item_view", { locale, item_id: item.id, surface: "menu_details" });
  }, [locale]);

  const handleCloseModal = useCallback(() => {
    setModalItem(null);
  }, []);

  useEffect(() => {
    if (!modalItem) return;

    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleCloseModal();
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      modalTriggerRef.current?.focus({ preventScroll: true });
    };
  }, [handleCloseModal, modalItem]);

  const activePreviewImage = activeItem
    ? getItemImage(activeItem, activeChapter.heroImageFallback)
    : activeChapter.heroImageFallback;

  return (
    <main id="main-content" tabIndex={-1} className={styles.menuContainer} lang={isEn ? "en" : "tr"}>
      {/* ====================================================================
          1. BANNER SECTION (.banner)
          ==================================================================== */}
      <section className={styles.banner}>
        <div className={styles.bannerImg}>
          <Image
            src="/images/breakfast-spread.webp"
            alt={isEn ? "Tarihi Van Kahvaltı Evi Menu" : "Tarihi Van Kahvaltı Evi Menü"}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 1440px) 100vw, 1440px"
            quality={75}
          />
        </div>

        <div className={styles.bannerText}>
          <h1 className={styles.bannerTitle}>
            {isEn ? "Menu & Prices" : "Menü ve Fiyatlar"}
          </h1>
          <p className={styles.bannerHours}>
            {isEn ? "Open daily" : "Her gün"} {openingHours.opens}–{openingHours.closes}
          </p>
        </div>

      </section>

      {/* ====================================================================
          2. SECTION-3: TABS & MENU ITEMS (.section-3)
          ==================================================================== */}
      <section className={styles.section3}>
        {/* Arch Vector Emblem */}
        <div className={styles.logoVectorImg} aria-hidden="true">
          <Image
            src="/hamour/main-logo-vector-2.png"
            alt="Vector Logo"
            width={80}
            height={55}
          />
        </div>

        <div className={styles.container}>
          <div className={styles.menuQuickBar} data-analytics-surface="menu_top_bar">
            <p className={styles.menuQuickMeta}>
              {isEn
                ? `Zambak St. No:8, Beyoğlu · Open daily ${openingHours.opens}–${openingHours.closes}`
                : `Zambak Sk. No:8, Beyoğlu · Her gün ${openingHours.opens}–${openingHours.closes}`}
            </p>
            <div className={styles.menuQuickActions}>
              <a
                href={whatsappUrlFor(locale)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.menuQuickBtn} ${styles.menuQuickWhatsapp}`}
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.menuQuickBtn}
              >
                <MapPin size={15} aria-hidden="true" />
                <span>{isEn ? "Directions" : "Yol Tarifi"}</span>
              </a>
              <Link
                href={isEn ? "/en/rezervasyon" : "/rezervasyon"}
                className={`${styles.menuQuickBtn} ${styles.menuQuickPrimary}`}
              >
                <CalendarCheck2 size={15} aria-hidden="true" />
                <span>{isEn ? "Request a Table" : "Masa Talebi"}</span>
              </Link>
              <a href={telUrl} className={styles.menuQuickBtn}>
                <Phone size={15} aria-hidden="true" />
                <span>{isEn ? "Call Us" : "Bizi Ara"}</span>
              </a>
            </div>
          </div>

          {/* CATEGORY TABS (.nav-pills) */}
          <p className={styles.menuIntro}>
            {isEn ? "All dishes and prices are listed below in Turkish lira (TRY). Choose a category to jump to it." : "Tüm ürünler ve Türk lirası (TL) fiyatları aşağıda listelenir. İlgili bölüme gitmek için bir kategori seçin."}
          </p>
          <nav aria-label={isEn ? "Menu categories" : "Menü kategorileri"}>
          <ul className={styles.navPills}>
            {HAMOUR_CHAPTERS.map((chapter) => {
              const isActive = chapter.id === activeChapterId;
              const categoryIds = chapter.sections.flatMap((section) => section.categories);
              const firstCategory = orderedCategories.find((category) => categoryIds.includes(category.id));
              if (!firstCategory) return null;
              return (
                <li key={chapter.id} className={styles.navItem}>
                  <a
                    href={`#${firstCategory.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
                    onClick={() => {
                      setActiveChapterId(chapter.id);
                      setActiveItemId(initialItems.find((item) => categoryIds.includes(item.category))?.id ?? "");
                      trackEvent("menu_category_select", { locale, category_id: chapter.id, surface: "menu_categories" });
                    }}
                  >
                    <span className={styles.navLinkIcon} aria-hidden="true">
                      <Image
                        src={isActive ? chapter.iconWhite : chapter.iconDark}
                        alt=""
                        width={64}
                        height={52}
                      />
                    </span>
                    <span className={styles.navLinkText}>
                      {isEn ? chapter.label.en : chapter.label.tr}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          </nav>

          <div className={styles.discovery}>
            <label className={styles.categoryPicker}>
              {isEn ? "Categories" : "Kategoriler"} <ChevronDown size={18} aria-hidden="true" />
              <select value="" aria-label={isEn ? "Jump to category" : "Kategoriye git"}
                onChange={(event) => {
                  const id = event.target.value;
                  setQuery("");
                  trackEvent("menu_category_select", { locale, category_id: id, surface: "menu_categories" });
                  if (window.location.hash === "#" + id) {
                    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
                  } else {
                    window.location.hash = id;
                  }
                }}>
                <option value="" disabled>{isEn ? "Categories" : "Kategoriler"}</option>
                {availableCategories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <div className={styles.search} role="search">
              <Search size={18} aria-hidden="true" />
              <input type="search" ref={searchRef} value={query}
                placeholder={isEn ? "Search menu" : "Menüde ara"}
                aria-label={isEn ? "Search menu" : "Menüde ara"}
                enterKeyHint="search"
                onChange={(event) => changeSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                  if (event.key === "Escape") changeSearch("");
                }} />
              {query && (
                <button type="button" aria-label={isEn ? "Clear search" : "Aramayı temizle"}
                  onClick={() => { changeSearch(""); searchRef.current?.focus({ preventScroll: true }); }}>
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          {/* MENU LIST ARTICLE (.menu-list-article) */}
          <div
            ref={listRef}
            className={styles.menuListArticle}
            aria-label={isEn ? "Complete menu" : "Tam menü"}
          >
            {/* Desktop Left Image Preview (.menu-img-animate) */}
            <div className={styles.menuImgAnimate}>
              <div className={styles.menuImg}>
                <div
                  key={activeItem?.id || activeChapter.id}
                  className={styles.previewFade}
                >
                  <Image
                    src={activePreviewImage}
                    alt={activeItem?.name || "Menu item"}
                    fill
                    sizes="(max-width: 1440px) 50vw, 720px"
                    quality={80}
                    style={{ objectFit: "cover" }}
                  />
                </div>

                {activeItem && (
                  <div className={styles.menuImgBadge}>
                    <div>
                      <div className={styles.menuImgBadgeTitle}>
                        {isEn && activeItem.translations?.en?.name
                          ? activeItem.translations.en.name
                          : activeItem.name}
                      </div>
                    </div>
                    <div className={styles.menuImgBadgePrice}>
                      {activeItem.price}
                      {activeItem.priceNote && <small className={styles.priceNote}>{activeItem.priceNote}</small>}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Scrollable Menu Article (.menu-article) */}
            <div className={styles.menuArticle}>
              <div className={styles.menuArticleScroll}>
                <div role="status" className={styles.resultSummary}>
                  {term && (isEn ? `${results.length} results` : `${results.length} sonuç`)}
                  {term && !results.length && (
                    <button type="button" onClick={() => changeSearch("")}>
                      {isEn ? "Show full menu" : "Tüm menüyü göster"}
                    </button>
                  )}
                </div>
                {availableCategories.map((category, categoryIndex) => {
                  const itemsInSection = results.filter((item) => item.category === category.id);

                  if (itemsInSection.length === 0) return null;
                  const isDeferred = categoryIndex > 0;

                  return (
                    <section key={category.id} id={category.id} className={`${styles.subSection} ${isDeferred ? styles.subSectionDeferred : ""}`} aria-labelledby={`category-title-${category.id}`}>
                      <h2 id={`category-title-${category.id}`} className={styles.subCategoryTitle}>{category.label}</h2>
                      <p className={styles.categoryDescription}>{category.description}</p>

                      {itemsInSection.map((item) => {
                        const isCurrentActive = activeItem?.id === item.id;
                        const itemImg = getItemImage(
                          item,
                          activeChapter.heroImageFallback,
                        );
                        const displayName =
                          isEn && item.translations?.en?.name
                            ? item.translations.en.name
                            : item.name;
                        const displayDesc =
                          isEn && item.translations?.en?.description
                            ? item.translations.en.description
                            : item.description;

                        return (
                          <article
                            data-menu-item="true"
                            data-compact={repeatedDescriptions.has(displayDesc) || undefined}
                            key={item.id}
                            id={item.id}
                            className={`${styles.menuItem} ${isCurrentActive ? styles.menuItemActive : ""}`}
                            onMouseEnter={() => setActiveItemId(item.id)}
                          >
                            {/* Mobile Thumbnail */}
                            {item.image && <div className={styles.menuItemThumb}>
                              <Image
                                src={itemImg}
                                alt=""
                                width={160}
                                height={160}
                                loading={isDeferred ? "lazy" : undefined}
                              />
                            </div>}

                            <div className={styles.menuItemContent} data-breakfast={item.category === "kahvalti-menuleri"}>
                              <div className={styles.menuItemHeader}>
                                <h3 className={styles.menuItemTitle}>
                                  <button type="button" className={styles.itemDetailsButton}
                                    onFocus={() => setActiveItemId(item.id)}
                                    onClick={() => { setActiveItemId(item.id); handleOpenModal(item); }}
                                    aria-label={isEn ? `View details: ${displayName}` : `Ayrıntıları gör: ${displayName}`}>
                                    {displayName}
                                  </button>
                                </h3>
                                <span className={styles.menuItemPrice}>
                                  {item.price}
                                  {item.priceNote && <small className={styles.priceNote}>{item.priceNote}</small>}
                                </span>
                              </div>

                              {displayDesc && (
                                <p className={styles.menuItemDesc}>
                                  {displayDesc}
                                </p>
                              )}

                              {getMenuOrderNote(item.id, locale) && <p className={styles.orderNote}>{getMenuOrderNote(item.id, locale)}</p>}
                              {item.category === "kahvalti-menuleri" && item.details.length > 0 && (
                                <ul className={styles.servingDetails}>
                                  {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                                </ul>
                              )}
                              {item.category === "kahvalti-menuleri" && (
                                <span className={styles.detailHint} aria-hidden="true">
                                  {isEn ? "View details" : "İçeriği gör"} <ChevronRight size={14} />
                                </span>
                              )}
                              {item.tags && item.tags.length > 0 && (
                                <div className={styles.menuItemTags}>
                                  {item.tags.map((tag, idx) => (
                                    <span key={idx} className={styles.menuItemTag}>
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </section>
                  );
                })}
              </div>
            </div>
          </div>
          {lastUpdated && <p className={styles.menuUpdated}>{isEn ? "Prices updated" : "Fiyat güncellemesi"} · {localizeMenuDate(locale, lastUpdated)}</p>}
          <OrderingGuide questions={getOrderingQuestions(locale, initialItems)} locale={locale} />
        </div>
      </section>

      {/* ====================================================================
          3. SECTION-4: VENUE ATMOSPHERE (.section-4)
          ==================================================================== */}
      <section className={styles.section4}>
        {/* Top Pointed Anchor Notch */}
        <div className={styles.topAnchor} aria-hidden="true">
          <Image
            src="/hamour/anchor-1_1.png"
            alt=""
            width={74}
            height={41}
          />
        </div>

        <div className={styles.section4Bg} aria-hidden="true">
          <Image
            src="/images/balcony-breakfast.webp"
            alt="Tarihi Van Kahvaltı Evi Atmosferi"
            fill
            sizes="(max-width: 1440px) 100vw, 1440px"
            quality={80}
          />
        </div>

        <div className={styles.section4Container}>
          <div className={styles.section4Row}>
            <div className={styles.section4Head}>
              <h2 className={styles.section4Title}>
                {isEn ? "Zambak Street No. 8" : "Zambak Sokak No. 8"}
              </h2>
              <p className={styles.section4Subtitle}>
                {address.neighborhood}, {address.locality}
              </p>
            </div>

            <div className={styles.section4Article}>
              <p className={styles.section4Text}>
                {isEn ? "Open daily" : "Her gün"} {openingHours.opens}–{openingHours.closes}
              </p>

              <div className={styles.section4Actions} data-analytics-surface="menu_footer_cta">
                <a href={telUrl} className={styles.section4Btn}>
                  {isEn ? "Call Us" : "Bizi Ara"}
                </a>
                <a
                  href={whatsappUrlFor(locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.section4Btn} ${styles.section4BtnWhatsapp}`}
                >
                  WhatsApp
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.section4Btn}
                >
                  {isEn ? "Directions" : "Yol Tarifi"}
                </a>
                <Link
                  href={isEn ? "/en/rezervasyon" : "/rezervasyon"}
                  className={styles.section4Btn}
                >
                  {isEn ? "Request a Table" : "Masa Talebi"}
                </Link>
              </div>
            </div>
          </div>
        </div>


      </section>

      {/* ====================================================================
          4. PRODUCT DETAIL MODAL SHEET (Mobile / Click Lightbox)
          ==================================================================== */}
      {modalItem && (
        <div className={styles.sheetOverlay}>
          <div
            className={`${styles.sheetBackdrop} ${styles.sheetBackdropAnimate}`}
            onClick={handleCloseModal}
          />

          <div
            className={`${styles.sheetDialog} ${styles.sheetDialogAnimate}`}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-detail-title"
          >
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.sheetCloseBtn}
                onClick={handleCloseModal}
                aria-label={isEn ? "Close" : "Kapat"}
              >
                <X size={20} />
              </button>

              {modalItem.image && <div className={styles.sheetMedia}>
                <Image
                  src={getItemImage(modalItem, activeChapter.heroImageFallback)}
                  alt={modalItem.name}
                  fill
                  style={{ objectFit: "cover" }}
                  sizes="(max-width: 600px) 100vw, 540px"
                />
              </div>}

              <div className={styles.sheetBody}>
                <div className={styles.sheetTitleRow}>
                  <h3 className={styles.sheetTitle} id="menu-detail-title">
                    {isEn && modalItem.translations?.en?.name
                      ? modalItem.translations.en.name
                      : modalItem.name}
                  </h3>
                  <span className={styles.sheetPrice}>{modalItem.price}{modalItem.priceNote && <small className={styles.priceNote}>{modalItem.priceNote}</small>}</span>
                </div>

                <p className={styles.sheetDesc}>
                  {isEn && modalItem.translations?.en?.description
                    ? modalItem.translations.en.description
                    : modalItem.description}
                </p>

                {getMenuOrderNote(modalItem.id, locale) && <p className={styles.orderNote}>{getMenuOrderNote(modalItem.id, locale)}</p>}
                {modalItem.details.length > 0 && <ul className={styles.servingDetails}>{modalItem.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}
                {modalItem.tags && modalItem.tags.length > 0 && (
                  <div className={styles.sheetTags}>
                    {modalItem.tags.map((tag, i) => (
                      <span key={i} className={styles.sheetTag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <Link
                  href={isEn ? "/en/rezervasyon" : "/rezervasyon"}
                  className={styles.sheetActionBtn}
                  data-analytics-surface="menu_details"
                  onClick={handleCloseModal}
                >
                  {isEn ? "Request a Table" : "Masa Talebi Gönder"}
                </Link>
              </div>
            </div>
          </div>
        )}
    </main>
  );
}
