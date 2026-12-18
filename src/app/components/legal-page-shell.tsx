import Link from "next/link";
import type { Metadata } from "next";
import { buildBreadcrumbJsonLd, defaultOgImage, displayAddress, displayPhone, email, jsonLd, siteName, siteUrl, telUrl } from "../seo";
import styles from "./legal-page.module.css";

export function legalPageMetadata(title: string, description: string, url: string): Metadata {
  const fullTitle = `${title} | ${siteName}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle, description, url, siteName, locale: "tr_TR", type: "website",
      images: [{ url: defaultOgImage, width: 1200, height: 630, alt: siteName }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [defaultOgImage] },
  };
}

export function LegalPageShell({
  eyebrow,
  title,
  description,
  url,
  lastUpdated = "19 Temmuz 2026",
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  url?: string;
  lastUpdated?: string;
  children: React.ReactNode;
}) {
  const schema = url ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${title} | ${siteName}`,
        description,
        inLanguage: "tr-TR",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#restaurant` },
      },
      buildBreadcrumbJsonLd(url, title, false),
    ],
  } : null;

  return (
    <div className={styles.page}>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />}
      <header className={styles.header}>
        <Link href="/">{siteName}</Link>
        <nav aria-label="Yasal sayfalar menüsü">
          <Link href="/gizlilik">Gizlilik</Link>
          <Link href="/cerez-politikasi">Çerezler</Link>
          <Link href="/menu">Menü</Link>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.updated}>Son güncelleme: {lastUpdated}</p>
        <div className={styles.content}>{children}</div>
        <aside className={styles.contact} aria-label="İletişim bilgileri">
          <h2>İletişim</h2>
          <address>{siteName}<br />{displayAddress}<br />Türkiye</address>
          <a href={telUrl}>{displayPhone}</a>
          <a href={`mailto:${email}`}>{email}</a>
        </aside>
      </main>
      <footer className={styles.footer}>
        <Link href="/">Ana sayfaya dön</Link>
        <span>© 2026 {siteName}</span>
      </footer>
    </div>
  );
}
