"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./about-story.module.css";

export function AboutStory({ locale = "tr" }: { locale?: string }) {
  const isEn = locale === "en";
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section1} ${inView ? styles.inView : ""}`}
      id={isEn ? "story" : "hakkimizda"}
    >
      <div className={styles.container}>
        <div className={styles.article}>
          <div className={`${styles.crestMini} ${styles.revealCrest}`}>
            <Image
              src="/images/brand-emblem-colored.png"
              alt="Tarihi Van Kahvaltı Evi"
              width={52}
              height={36}
              className={styles.crestMiniImg}
            />
          </div>

          <h2 className={styles.title}>
            <span className={`${styles.titleLine} ${styles.revealItem}`} style={{ transitionDelay: "80ms" }}>
              {isEn ? "The Warmth of a Van Table" : "Van Sofrasının Sıcaklığı"}
            </span>
            <span className={`${styles.titleLineAccent} ${styles.revealItem}`} style={{ transitionDelay: "160ms" }}>
              {isEn ? "in the Heart of Beyoğlu" : "Beyoğlu'nun Kalbinde"}
            </span>
          </h2>

          <div className={`${styles.intro} ${styles.revealItem}`} style={{ transitionDelay: "240ms" }}>
            <p>
              {isEn ? (
                <>
                  A generous breakfast, warm pişi and unhurried conversation—this is
                  our invitation to gather around the table.
                </>
              ) : (
                <>
                  Taze ürünler, sıcacık pişi ve uzun sohbetler için kurulan cömert bir
                  sofra. Bizim kahvaltı anlayışımız bu kadar yalın.
                </>
              )}
            </p>
          </div>

          <div className={styles.richtext}>
            <p className={styles.revealItem} style={{ transitionDelay: "300ms" }}>
              <span>
                {isEn
                  ? "Our family story begins in 1978. Today, we bring Van breakfast to Zambak Street in Beyoğlu, near Taksim. The carved mirrors, brickwork and shared tables frame a relaxed morning together."
                  : "Aile hikâyemizin başlangıcı 1978’e uzanıyor. Bugün Van kahvaltısını Taksim yakınında, Beyoğlu Zambak Sokak’taki soframızda sunuyoruz. Oymalı aynalar, tuğla duvarlar ve birlikte kurulan masalar, telaşsız bir sabahın atmosferini tamamlıyor."}
              </span>
            </p>
            <p className={styles.revealItem} style={{ transitionDelay: "360ms" }}>
              <span>
                {isEn
                  ? "Otlu peynir, honey and kaymak share the table with murtuğa, kavut and Turkish tea. Choose a shared breakfast or an individual plate from the menu, where the current dishes and their included items are listed."
                  : "Otlu peynir, bal ve kaymak; murtuğa, kavut ve demli çayla aynı sofrada buluşuyor. Paylaşmalı kahvaltı ya da bireysel tabak seçiminizi, güncel ürünlerin ve dahil içeriklerin listelendiği menüden yapabilirsiniz."}
              </span>
            </p>
          </div>

          <div className={`${styles.btnWrapper} ${styles.revealItem}`} style={{ transitionDelay: "420ms" }}>
            <Link href={isEn ? "/en/blog/turkish-breakfast-istanbul" : "/hikayemiz"} className={styles.btn}>
              <span className={styles.btnLabel}>
                {isEn ? "Read Our Breakfast Guide" : "Hikâyemizi Keşfedin"}
              </span>
              <span className={styles.btnIconWrap} aria-hidden="true">
                <ArrowRight className={styles.btnArrow} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
