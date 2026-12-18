"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./signature-showcase.module.css";

interface TabData {
  id: string;
  name: string;
  nameEn: string;
  iconActive: string;
  plateImg: string;
  title: string;
  titleEn: string;
  desc: string;
  descEn: string;
  btnText: string;
  btnTextEn: string;
  anchor: string;
}

const TABS: TabData[] = [
  {
    id: "omletler",
    name: "Omletler",
    nameEn: "Omelettes",
    iconActive: "/images/tab-icons/icon-omletler.png",
    plateImg: "/hamour/van_plate_royal.webp",
    title: "Güne Van Usulü Sahanda Omletle Başla!",
    titleEn: "Start the Day with Van Omelette!",
    desc: "Tarihi Van Kahvaltı Evi'nin tereyağlı, sucuklu ve yumurtalarla hazırlanan enfes sahanda omletleri ile güne lezzet dolu ve doyurucu bir başlangıç yapın.",
    descEn: "Start your day delightfully with Tarihi Van Kahvaltı Evi's butter-fried, sucuk-infused omelettes prepared with eggs.",
    btnText: "Menüyü İncele",
    btnTextEn: "View Menu",
    anchor: "omletler",
  },
  {
    id: "sahanlar",
    name: "Sahanlar",
    nameEn: "Pan Dishes",
    iconActive: "/images/tab-icons/icon-sahanlar.png",
    plateImg: "/hamour/van_plate_menemen.webp",
    title: "Bakır Sahanda Geleneksel Van Lezzetleri!",
    titleEn: "Traditional Van Delights in Copper Pans!",
    desc: "Köz tadında taze domatesler, çıtır biberler ve yumurtaların bakır sahanda buluştuğu efsanevi Van menemeni ve sıcak sahan lezzetlerimiz masanızda tütüyor.",
    descEn: "Our legendary Van menemen and sizzling pan delicacies, combining fresh tomatoes, peppers, and eggs in a traditional copper sahan.",
    btnText: "Menüyü İncele",
    btnTextEn: "View Menu",
    anchor: "sahanlar",
  },
  {
    id: "icecekler",
    name: "İçecekler",
    nameEn: "Beverages",
    iconActive: "/images/tab-icons/icon-icecekler.png",
    plateImg: "/hamour/van_plate_coffee.webp",
    title: "Van Kedisi Özel Latte & Semaver Keyfi!",
    titleEn: "Special Van Cat Latte & Samovar Delight!",
    desc: "Tarihi Van Kahvaltı Evi'nin imza lezzeti Van Kedisi latte artlı taze çekirdek kahveleri ve gün boyu tüten geleneksel semaver çayıyla kahvaltı keyfinizi taçlandırın.",
    descEn: "Crown your breakfast experience with Tarihi Van Kahvaltı Evi's signature freshly brewed coffee featuring authentic Van Cat latte art, and our traditional samovar tea brewing all day.",
    btnText: "Menüyü İncele",
    btnTextEn: "View Menu",
    anchor: "sicak-kahveler",
  },
];

export function SignatureShowcase({ locale = "tr" }: { locale?: string }) {
  const isEn = locale === "en";
  const [activeTab, setActiveTab] = useState(0);
  const [inView, setInView] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setIsVisible(visible);
        if (visible) setInView(true);
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const safeTabIdx = Math.max(0, Math.min(activeTab, TABS.length - 1));
  const current = TABS[safeTabIdx] || TABS[0];

  return (
    <section ref={sectionRef} className={styles.section3} id="menumuz">
      <div className={styles.container}>
        {/* Category Tabs: 3 Luxury Buttons */}
        <div className={styles.tabNavWrapper}>
          <div className={styles.tabNav} role="tablist" aria-label={isEn ? "Menu categories" : "Menü Kategorileri"}>
            {TABS.map((tab, idx) => {
              const isActive = idx === safeTabIdx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  aria-controls="signature-menu-panel"
                  id={`signature-menu-tab-${tab.id}`}
                  className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ""}`}
                  onClick={() => setActiveTab(idx)}
                  onKeyDown={(event) => {
                    let next: number;
                    if (event.key === "ArrowRight") next = (idx + 1) % TABS.length;
                    else if (event.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
                    else if (event.key === "Home") next = 0;
                    else if (event.key === "End") next = TABS.length - 1;
                    else return;
                    event.preventDefault();
                    setActiveTab(next);
                    document.getElementById(`signature-menu-tab-${TABS[next].id}`)?.focus();
                  }}
                >
                  {isActive && <div className={styles.activePill} aria-hidden="true" />}

                  <span className={styles.iconWrapper}>
                    <Image
                      src={tab.iconActive}
                      alt=""
                      width={56}
                      height={56}
                      className={styles.iconImg}
                    />
                  </span>
                  <span className={styles.tabText}>{isEn ? tab.nameEn : tab.name}</span>

                  {isActive && <span className={styles.activeIndicator} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Pane */}
        <div
          key={current.id}
          className={styles.tabContentPane}
          id="signature-menu-panel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`signature-menu-tab-${current.id}`}
        >
          <div className={styles.plateArea}>
            <div className={`${styles.plateWrapper} ${inView ? styles.plateWrapperInView : ""}`}>
              <div className={`${styles.plateFloating} ${isVisible ? styles.plateFloatingActive : ""}`}>
                <div className={styles.plateFloorShadow} aria-hidden="true" />
                <Image
                  src={current.plateImg}
                  alt={isEn ? current.titleEn : current.title}
                  width={520}
                  height={520}
                  className={styles.plateImg}
                  sizes="(max-width: 768px) 318px, 520px"
                />
              </div>
            </div>
          </div>

          <div className={styles.article}>
            <h3 className={styles.articleTitle}>
              {isEn ? current.titleEn : current.title}
            </h3>

            <p className={styles.articleDesc}>
              {isEn ? current.descEn : current.desc}
            </p>

            <div className={styles.btnWrapper}>
              <Link
                href={`${isEn ? "/en/menu" : "/menu"}#${current.anchor}`}
                className={styles.articleBtn}
              >
                <span className={styles.btnLabel}>
                  {isEn ? current.btnTextEn : current.btnText}
                </span>
                <span className={styles.btnIconWrap} aria-hidden="true">
                  <ArrowRight className={styles.btnArrow} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
