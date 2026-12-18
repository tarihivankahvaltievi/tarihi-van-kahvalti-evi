import Image from "next/image";
import Link from "next/link";
import { CalendarCheck2, MapPin, MessageCircle, Phone } from "lucide-react";
import { displayPhone, mapsUrl, openingHours, telUrl, whatsappUrlFor } from "../seo";
import styles from "./animated-footer.module.css";

export function AnimatedFooter({ locale = "tr" }: { locale?: string }) {
  const isEn = locale === "en";

  return (
    <footer className={styles.footer} id="hamour-footer">
      <div className={styles.container}>
        {/* Flower Vector Emblem */}
        <div
          className={styles.footerVector}
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-anchor-placement="top-bottom"
          data-aos-delay="100"
        >
          <Link href={isEn ? "/en" : "/"} aria-label="Tarihi Van Kahvaltı Evi">
            <Image
              src="/images/brand-emblem-colored.png"
              alt="Tarihi Van Kahvaltı Evi"
              width={75}
              height={51}
              className={styles.vectorImg}
            />
          </Link>
        </div>

        {/* Brand Typography Logo */}
        <div
          className={styles.footerLogo}
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-anchor-placement="top-bottom"
          data-aos-delay="100"
        >
          <Link href={isEn ? "/en" : "/"} className={styles.brandTitleLink}>
            <span className={styles.brandName}>TARİHİ VAN KAHVALTI EVİ</span>
          </Link>
        </div>

        {/* Text Section */}
        <div
          className={styles.footerText}
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-anchor-placement="top-bottom"
          data-aos-delay="100"
        >
          <h2 className={styles.textTitle}>
            {isEn
              ? "The Longed-for Flavors Are at Van Kahvaltı Evi!"
              : "Van Kahvaltı Evi’nde Özlenen O Lezzetler Var!"}
          </h2>
          <p className={styles.textParagraph}>
            {isEn
              ? "Tarihi Van Kahvaltı Evi was born with the passion of bringing together warm pişi, the flavours of herb cheese, and the generous spirit of a family table in Beyoğlu. This family tradition has become a welcoming place where guests feel at home and discover Van breakfast traditions."
              : "Tarihi Van Kahvaltı Evi, sıcacık pişi kokusunu, otlu peynirin lezzetini ve paylaşmalı bir aile sofrasının sıcaklığını Beyoğlu'na taşıma hayaliyle doğdu. Büyük bir tutkuyla sahiplendiğimiz bu aile mirası, misafirlerimizin kendilerini Beyoğlu'nun tarihi dokusunda sıcacık bir Van evinde hissedecekleri ve kadim kahvaltı lezzetlerini keşfedecekleri bir mekana dönüştü!"}
          </p>
        </div>

        {/* Direct Conversion & Visit Bar */}
        <div className={styles.footerContactBar} data-analytics-surface="footer">
          <p className={styles.footerVisitMeta}>
            {isEn
              ? `Zambak St. No:8, Beyoğlu, Istanbul · Open daily ${openingHours.opens}–${openingHours.closes}`
              : `Zambak Sk. No:8, Beyoğlu, İstanbul · Her gün ${openingHours.opens}–${openingHours.closes}`}
          </p>
          <div className={styles.footerActionRow}>
            <a
              href={whatsappUrlFor(locale)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.footerActionBtn} ${styles.footerWhatsappBtn}`}
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a href={telUrl} className={styles.footerActionBtn}>
              <Phone size={15} aria-hidden="true" />
              <span>{displayPhone}</span>
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerActionBtn}
            >
              <MapPin size={15} aria-hidden="true" />
              <span>{isEn ? "Directions" : "Yol Tarifi"}</span>
            </a>
            <Link
              href={isEn ? "/en/rezervasyon" : "/rezervasyon"}
              className={`${styles.footerActionBtn} ${styles.footerReserveBtn}`}
            >
              <CalendarCheck2 size={15} aria-hidden="true" />
              <span>{isEn ? "Request a Table" : "Masa Talebi"}</span>
            </Link>
          </div>
        </div>

        {/* Social Icons */}
        <div className={styles.footerSocial}>
          <ul className={styles.socialList}>
            <li
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-anchor-placement="top-bottom"
              data-aos-delay="100"
            >
              <a
                href="https://www.instagram.com/tarihivankahvaltievi/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Image
                  src="/hamour/instagram.png"
                  alt="Instagram"
                  width={42}
                  height={42}
                />
              </a>
            </li>
            <li
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-anchor-placement="top-bottom"
              data-aos-delay="200"
            >
              <a
                href="https://www.facebook.com/tarihivankahvaltievi/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Image
                  src="/hamour/facebook.png"
                  alt="Facebook"
                  width={42}
                  height={42}
                />
              </a>
            </li>
          </ul>
        </div>

        {/* Navigation Menu */}
        <div className={styles.footerMenu}>
          <nav
            className={styles.nav}
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-anchor-placement="top-bottom"
            data-aos-delay="100"
          >
            <Link href={isEn ? "/en#story" : "/hikayemiz"}>{isEn ? "Our Story" : "Hikayemiz"}</Link>
            <Link href={isEn ? "/en/menu" : "/menu"}>{isEn ? "Menu" : "Menü"}</Link>
            <Link href={isEn ? "/en/blog/turkish-breakfast-istanbul" : "/van-kahvaltisi"}>{isEn ? "Breakfast Guide" : "Van Kahvaltısı"}</Link>
            {isEn && <Link href="/en/blog/classic-turkish-breakfast">Classic Turkish Breakfast</Link>}
            {isEn && <Link href="/en/blog/simit-turkish-bagel">Simit Guide</Link>}
            <Link href="/es" hrefLang="es" prefetch={false}>Español</Link>
            <Link href="/ko" hrefLang="ko" prefetch={false}>한국어</Link>
            <Link href="/zh-cn" hrefLang="zh-CN" prefetch={false}>中文</Link>
            <Link href={isEn ? "/en/coffee-taksim" : "/taksim-kafe"}>{isEn ? "Coffee near Taksim" : "Kahve Molası"}</Link>
            {!isEn && <Link href="/van-kahvaltisi-nedir">Van Kahvaltısı Nedir?</Link>}
            <Link href={isEn ? "/en/location" : "/konum"}>{isEn ? "Contact" : "İletişim"}</Link>
          </nav>
        </div>

        {/* Bottom Legal / Copyright */}
        <div
          className={styles.footerBot}
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-anchor-placement="top-bottom"
          data-aos-delay="100"
        >
          <span>{isEn ? "2026 © All rights reserved." : "2026 © Tüm hakları saklıdır."}</span>
          <Link href="/gizlilik">{isEn ? "Privacy Policy" : "Gizlilik Politikası"}</Link>
          <Link href="/cerez-politikasi">{isEn ? "Cookie Policy" : "Çerez Politikası"}</Link>
        </div>
      </div>
    </footer>
  );
}
