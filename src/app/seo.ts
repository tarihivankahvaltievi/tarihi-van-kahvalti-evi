import { siteLanguages } from "./site-languages.ts";

export const siteUrl = "https://www.tarihivankahvaltievi.com";
export const siteName = "Tarihi Van Kahvaltı Evi";
export const alternateName = "Tarihi Van Kahvaltı Evi 1978";
export const englishUrl = `${siteUrl}/en`;
export const koreanUrl = `${siteUrl}/ko`;
export const chineseUrl = `${siteUrl}/zh-cn`;
export const spanishUrl = `${siteUrl}/es`;
export const menuUrl = `${siteUrl}/menu`;
export const englishMenuUrl = `${englishUrl}/menu`;
export const englishBreakfastBlogUrl = `${siteUrl}/en/blog/turkish-breakfast-istanbul`;
export const englishClassicBreakfastBlogUrl = `${siteUrl}/en/blog/classic-turkish-breakfast`;
export const englishSimitBlogUrl = `${siteUrl}/en/blog/simit-turkish-bagel`;
export const spanishClassicBreakfastBlogUrl = `${siteUrl}/es/blog/desayuno-turco-clasico`;
export const spanishHoneyKaymakBlogUrl = `${siteUrl}/es/blog/bal-kaymak-estambul`;
export const russianBreakfastBlogUrl = `${siteUrl}/ru/blog/turetskiy-zavtrak-stambul`;
export const arabicBreakfastBlogUrl = `${siteUrl}/ar/blog/turkish-breakfast-istanbul`;
export const koreanHoneyKaymakBlogUrl = `${siteUrl}/ko/blog/istanbul-bal-kaymak`;
export const koreanKaymakExplainerUrl = `${siteUrl}/ko/blog/kaymak-nedir`;
export const koreanTurkishBreakfastBlogUrl = `${siteUrl}/ko/blog/turkish-breakfast-istanbul`;
export const koreanTourGuideBreakfastBlogUrl = `${siteUrl}/ko/blog/korean-tour-guide-van-breakfast`;
export const koreanTaksimBreakfastBlogUrl = `${siteUrl}/ko/blog/taksim-kahvalti-rehberi`;
export const chineseHoneyKaymakBlogUrl = `${siteUrl}/zh-cn/blog/istanbul-bal-kaymak`;
export const chineseTaksimBreakfastBlogUrl = `${siteUrl}/zh-cn/blog/taksim-turkish-breakfast`;
export const japaneseHoneyKaymakBlogUrl = `${siteUrl}/ja/blog/istanbul-bal-kaymak`;
export const englishLocationUrl = `${siteUrl}/en/location`;
export const locationUrl = `${siteUrl}/konum`;
export const reservationUrl = `${siteUrl}/rezervasyon`;
export const englishReservationUrl = `${englishUrl}/rezervasyon`;
export const breakfastGuideUrl = `${siteUrl}/van-kahvaltisi`;
export const breakfastCultureUrl = `${siteUrl}/van-kahvaltisi-nedir`;
export const storyUrl = `${siteUrl}/hikayemiz`;
export const privacyUrl = `${siteUrl}/gizlilik`;
export const cookiePolicyUrl = `${siteUrl}/cerez-politikasi`;

export const homeTitle = "Tarihi Van Kahvaltı Evi | Taksim Beyoğlu Serpme Kahvaltı";
export const homeDescription =
  "Taksim, Beyoğlu’nda serpme Van kahvaltısı ve tek kişilik tabaklar. Otlu peynir, murtuğa, bal-kaymak; her gün 07:00–22:00. Güncel menü, fiyat ve yol tarifi.";
export const homeOgDescription =
  "Beyoğlu, Taksim ve İstiklal Caddesi yakınında geleneksel Van kahvaltısı; güncel menü, çalışma saatleri, açık adres ve yol tarifi.";

export const displayPhone = "+90 541 525 2868";
export const phoneE164 = "+905415252868";
export const telUrl = `tel:${phoneE164}`;
export const email = "info@tarihivankahvaltievi.com";
export const defaultOgImagePath = "/images/og/home.jpg";
export const defaultOgImage = `${siteUrl}${defaultOgImagePath}`;

export const address = {
  streetAddress: "Zambak Sk. No:8",
  neighborhood: "Şehit Muhtar Mahallesi",
  locality: "Beyoğlu",
  region: "İstanbul",
  postalCode: "34421",
  country: "TR",
  countryName: "Türkiye",
};

export const displayAddress = `${address.streetAddress}, ${address.neighborhood}, ${address.locality}, ${address.region} ${address.postalCode}`;

// Avoid prescribing an unverified station exit or street sequence. The Maps
// business record supplies a walking route from the visitor's actual location.
export const taksimWalkingDirections =
  "M2 Taksim istasyonundan veya Taksim Meydanı'ndan Zambak Sokak No:8 adresine yürüyerek ulaşabilirsiniz. Çıkışınıza ve başlangıç noktanıza uygun güncel yaya rotasını Google Haritalar bağlantısından kontrol edin.";

export const coordinates = {
  latitude: 41.0367655,
  longitude: 28.9829478,
};

export const openingHours = {
  opens: "07:00",
  closes: "22:00",
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  short: "Her gün 07:00 - 22:00",
};

// Doğrudan doğrulanmış Google Maps işletme kaydı (CID), genel arama sonucu değil.
export const mapsUrl =
  "https://www.google.com/maps?cid=10380797280962926014";
// Dated public-profile observation, not a live feed or a review-rich-result claim.
// Recheck this exact CID before changing the values or the observation date.
export const googleMapsSnapshot = {
  rating: 4.9,
  reviewCount: 1763,
  checkedAt: "2026-11-09",
  sourceUrl: mapsUrl,
} as const;
// Yandex Business'ta doğrulanacak mevcut işletme kaydı. Site ile profilin
// adresi ve çalışma saatleri aynı tutulmalıdır.
export const yandexMapsUrl =
  "https://yandex.com.tr/maps/org/tarihi_van_kahvalti_evi/237523878781/";
// Address and phone match Zambak No:8; d2279958 belongs to another restaurant.
export const tripadvisorUrl =
  "https://www.tripadvisor.com.tr/Restaurant_Review-g293974-d34166952-Reviews-Tarihi_Van_KahvaltI_ve_Sarap_Evi-Istanbul.html";
export const whatsappUrl =
  "https://wa.me/905415252868?text=Merhaba%2C%20Tarihi%20Van%20Kahvalt%C4%B1%20Evi%20i%C3%A7in%20rezervasyon%20bilgisi%20almak%20istiyorum.";
export const whatsappUrlEn =
  "https://wa.me/905415252868?text=Hello%2C%20I%20would%20like%20to%20ask%20about%20a%20table%20at%20Tarihi%20Van%20Kahvalt%C4%B1%20Evi%20near%20Taksim.";
export function whatsappUrlFor(locale?: string) {
  return locale && locale !== "tr" ? whatsappUrlEn : whatsappUrl;
}
export const instagramUrl = "https://www.instagram.com/tarihivankahvaltievi/";

export const sameAsUrls = [
  mapsUrl,
  yandexMapsUrl,
  instagramUrl,
  tripadvisorUrl,
];

export const cuisine = [
  "Van kahvaltısı",
  "Serpme kahvaltı",
  "Geleneksel Türk kahvaltısı",
  "Van breakfast",
  "Traditional Turkish breakfast",
];

export const faqItems = [
  {
    question: "Beyoğlu'nda Van kahvaltısı nerede yenir?",
    answer: `${siteName}, ${displayAddress} adresinde hizmet veren bir Van kahvaltıcısıdır. Taksim Meydanı ve İstiklal Caddesi'nden yürüyerek ulaşılabilir.`,
  },
  {
    question: "Van kahvaltısı nedir ve neler içerir?",
    answer:
      "Van kahvaltısı, otlu peynir, murtuğa, kavut, cacık, kete, süzme bal, kaymak ve çay gibi yöresel ürünlerle hazırlanan zengin bir serpme kahvaltıdır.",
  },
  {
    question: "Tarihi Van Kahvaltı Evi nerede?",
    answer: `${siteName}, ${displayAddress} adresindedir; Taksim Meydanı ve İstiklal Caddesi'ne yürüme mesafesindedir.`,
  },
  {
    question: "Cihangir'deki Van Kahvaltı Evi kaydı bu adresi mi gösteriyor?",
    answer: "Bu web sitesinin menüsü ve masa talepleri Zambak Sokak No:8, Beyoğlu adresindeki Tarihi Van Kahvaltı Evi içindir. Cihangir'de Defterdar Yokuşu No:52/A adresini gösteren Van Kahvaltı Evi kaydı bu sitenin ziyaret adresi değildir. Yol tarifi alırken Zambak Sokak No:8 ve 0541 525 28 68 bilgilerini kontrol edin.",
  },
  {
    question: "Çalışma saatleri nedir?",
    answer: `${siteName} haftanın 7 günü 07:00 - 22:00 saatleri arasında hizmet verir.`,
  },
  {
    question: "Rezervasyon nasıl yapılır?",
    answer: `Rezervasyon ve güncel yoğunluk bilgisi için ${displayPhone} numarasını arayabilir veya WhatsApp üzerinden mesaj gönderebilirsiniz.`,
  },
  {
    question: "Serpme Van kahvaltısı fiyatı ne kadar?",
    answer:
      "Serpme Van kahvaltısı en az iki kişilik servis edilir. Güncel kişi başı fiyatı ve diğer ürün fiyatlarını, ziyaret öncesinde güncellenen menü sayfasından kontrol edebilirsiniz.",
  },
  {
    question: "Taksim metrodan nasıl gidilir?",
    answer: taksimWalkingDirections,
  },
  {
    question: "Serpme Van kahvaltısı en az kaç kişilik servis edilir?",
    answer:
      "Serpme Van kahvaltısı en az iki kişilik servis edilir. Kalabalık masa ve hafta sonu ziyaretleri için önceden telefon veya WhatsApp üzerinden bilgi almak önerilir.",
  },
  {
    question: "Aile ve kalabalık gruplar için uygun mu?",
    answer:
      "Aile kahvaltıları, arkadaş buluşmaları ve uzun sohbetli grup sofraları için uygundur. Kalabalık gruplarda masa uygunluğunu önceden teyit etmek iyi olur.",
  },
  {
    question: "Kafka Cafe nedir?",
    answer:
      "Kafka Cafe, Tarihi Van Kahvaltı Evi içinde yer alan kahve köşesidir; Türk kahvesi ve nitelikli kahve seçenekleri sunar.",
  },
  {
    question: "Kahvaltı yapmadan sadece kahve içmeye gelebilir miyim?",
    answer:
      "Evet. Tarihi Van Kahvaltı Evi'ne kahvaltı sipariş etmeden kahve molası için de gelebilirsiniz. Türk kahvesi, espresso bazlı ve soğuk kahvelerin güncel çeşitleri ve Türk lirası cinsinden fiyatları menümüzde yer alır.",
  },
  {
    question: "Wi-Fi, priz ve laptopla çalışma alanı var mı?",
    answer:
      "Evet. Beyoğlu Zambak Sokak No:8'deki mekânımızda Wi-Fi, priz ve laptopla çalışmaya uygun alanlar bulunur. Ziyaretinizde masa uygunluğunu ve kullanım koşullarını ekibimizden öğrenebilirsiniz.",
  },
] as const;

// Yalnız bilinen eski URL'ler en yakın gerçek içeriğe tek adımda taşınır.
// Bilinmeyen URL'ler gerçek 404 kalır; site geneli wildcard yönlendirme yapılmaz.
export const legacyRedirects = [
  { source: "/breakfast/taksim", destination: "/en" },
  { source: "/van-kahvaltisi/taksim", destination: "/van-kahvaltisi" },
  { source: "/istanbul-van-kahvaltisi", destination: "/van-kahvaltisi" },
  { source: "/serpme-van-kahvaltisi", destination: "/van-kahvaltisi" },
  { source: "/van-otlu-peynir", destination: "/van-kahvaltisi-nedir" },
  { source: "/murtuga-kavut", destination: "/van-kahvaltisi-nedir" },
  { source: "/tarihi-mekanda-kahvalti", destination: "/hikayemiz" },
  { source: "/kahvalti-fiyatlari", destination: "/menu" },
  { source: "/kahvalti-sonrasi-kahve", destination: "/menu" },
  { source: "/vejetaryen-kahvalti-beyoglu", destination: "/menu" },
  { source: "/kahvalti-yol-tarifi", destination: "/konum" },
  { source: "/zambak-sokak-kahvalti", destination: "/konum" },
  { source: "/siraselviler-kahvalti", destination: "/konum" },
  { source: "/beyoglu-kahvalti", destination: "/" },
  { source: "/taksim-kahvalti", destination: "/" },
  { source: "/serpme-kahvalti-beyoglu", destination: "/" },
  { source: "/istiklal-caddesi-kahvalti", destination: "/" },
  { source: "/cihangir-kahvalti", destination: "/" },
  { source: "/galata-kahvalti", destination: "/" },
  { source: "/aile-kahvaltisi-beyoglu", destination: "/" },
  { source: "/grup-kahvaltisi", destination: "/" },
  { source: "/hafta-sonu-kahvalti", destination: "/" },
  { source: "/kahvalti-rezervasyon", destination: "/rezervasyon" },
  { source: "/reservation", destination: "/rezervasyon" },
  { source: "/booking", destination: "/rezervasyon" },
  { source: "/masa-ayirt", destination: "/rezervasyon" },
  { source: "/en/reservation", destination: "/en/rezervasyon" },
  { source: "/en/booking", destination: "/en/rezervasyon" },
  { source: "/beyoglu-kahvalti-mekanlari", destination: "/" },
  { source: "/taksim-brunch-kahvalti", destination: "/" },
  { source: "/iletisim", destination: "/konum" },
  { source: "/sss", destination: "/#faq" },
  { source: "/kafka-cafe", destination: "/menu#turk-kahvesi" },
  { source: "/turkish-breakfast-istanbul", destination: "/en/blog/turkish-breakfast-istanbul" },
  { source: "/breakfast-near-taksim", destination: "/en" },
  // Çok dilli eski açılış URL'leri doğrudan ilgili dilin kanonik rehberine tek adımda kalıcı yönlendirilir.
  { source: "/zavtrak-taksim-stambul", destination: "/ru/blog/turetskiy-zavtrak-stambul" },
  { source: "/arabic-breakfast-taksim", destination: "/ar/blog/turkish-breakfast-istanbul" },
  { source: "/korean-bal-kaymak-istanbul", destination: "/ko/blog/istanbul-bal-kaymak" },
  { source: "/japanese-bal-kaymak-istanbul", destination: "/ja/blog/istanbul-bal-kaymak" },
];

export const wordpressRedirects = [
  { source: "/anasayfa", destination: "/" },
  { source: "/tarihi-van-kahvaltisi-evi-menu", destination: "/menu" },
  { source: "/van-kahvalti", destination: "/van-kahvaltisi" },
  { source: "/gercek-van-kahvaltisinda-neler-olur", destination: "/van-kahvaltisi-nedir" },
  { source: "/tarihi-van-kahvalti-evi-hikayemiz", destination: "/hikayemiz" },
  { source: "/galeri-van-kahvalti-evi-taksim", destination: "/" },
  { source: "/urun/van-serpme-kahvalti", destination: "/menu#serpme-fix-menu" },
  { source: "/urun/cift-kisilik-serpme-kahvalti", destination: "/menu#van-golu-tabagi" },
  { source: "/urun/turk-kahvesi", destination: "/menu#turk-kahvesi" },
];

export const allLegacyRedirects = [...legacyRedirects, ...wordpressRedirects];

export const localSeoFacts = [
  {
    label: "Açık adres",
    value: `${displayAddress}. Taksim Meydanı ve İstiklal Caddesi'nden yürüyerek ulaşılabilir.`,
    href: mapsUrl,
    linkLabel: "Google Haritalar'da aç",
  },
  {
    label: "Van kahvaltısı",
    value: "Otlu peynir, murtuğa, kavut, pişi, bal-kaymak, sıcak sahanlar ve çayla serpme sofra.",
    href: "/menu",
    linkLabel: "Menüyü gör",
  },
  {
    label: "Ziyaret saatleri",
    value: `${openingHours.short}; hafta sonu ve kalabalık gruplar için önceden bilgi almak önerilir.`,
    href: telUrl,
    linkLabel: "İşletmeyi ara",
  },
];

export function absoluteUrl(path = "") {
  if (!path) return siteUrl;
  if (path.startsWith("http")) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildWebsiteJsonLd(withContext = true) {
  const data = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteName,
    alternateName,
    description: homeDescription,
    url: siteUrl,
    inLanguage: Object.values(siteLanguages).map(({ lang }) => lang),
    publisher: { "@id": `${siteUrl}/#restaurant` },
  };
  return withContext ? { "@context": "https://schema.org", ...data } : data;
}

export function buildHomeWebPageJsonLd(withContext = true) {
  const data = {
    "@type": "WebPage",
    "@id": `${siteUrl}/#webpage`,
    url: siteUrl,
    name: homeTitle,
    description: homeOgDescription,
    inLanguage: "tr-TR",
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: { "@id": `${siteUrl}/#restaurant` },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "#hakkimizda", "#faq"],
    },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: defaultOgImage,
      width: 1200,
      height: 630,
      caption: `${siteName} serpme Van kahvaltısı`,
    },
  };
  return withContext ? { "@context": "https://schema.org", ...data } : data;
}

export function buildRestaurantJsonLd(withContext = true) {
  const menuEntityUrl = `${menuUrl}#menu`;
  const data = {
    "@type": "Restaurant",
    "@id": `${siteUrl}/#restaurant`,
    name: siteName,
    alternateName,
    url: siteUrl,
    logo: `${siteUrl}/icons/icon-512.png`,
    image: [
      {
        "@type": "ImageObject",
        url: defaultOgImage,
        width: 1200,
        height: 630,
        caption: `${siteName} serpme Van kahvaltısı`,
      },
      {
        "@type": "ImageObject",
        url: `${siteUrl}/images/hero-table.jpg`,
        width: 1202,
        height: 1800,
        caption: `${siteName} geleneksel Van kahvaltısı sofrası`,
      },
      {
        "@type": "ImageObject",
        url: `${siteUrl}/images/breakfast-spread.webp`,
        width: 1202,
        height: 1800,
        caption: "Otlu peynir, sıcak sahanlar ve çayla serpme Van kahvaltısı",
      },
      {
        "@type": "ImageObject",
        url: `${siteUrl}/images/balcony-breakfast.webp`,
        width: 1202,
        height: 1800,
        caption: "Beyoğlu'nda Van kahvaltısı sofrası",
      },
    ],
    description:
      "Beyoğlu Zambak Sokak No:8’de otlu peynir, murtuğa, kavut ve sıcak tabaklarla Van kahvaltısı sunan restoran; 1978’e uzanan aile anlatısı.",
    telephone: phoneE164,
    email,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: phoneE164,
      contactType: "reservations",
      availableLanguage: ["tr", "en"],
    },
    priceRange: "₺₺",
    acceptsReservations: true,
    // Değerlendirme puanı, işletmenin kendi sayfasında doğrulanabilir yorum
    // kaynağı olmadan işaretlemeye eklenmez. Böylece schema, kaynaklanamayan
    // üçüncü taraf puanlarını beyan etmez ve yerel işletme verisi güvenilir
    // kalır.
    servesCuisine: cuisine,
    knowsLanguage: ["tr", "en"],
    amenityFeature: ["Wi-Fi", "Power outlets", "Laptop work areas"].map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: `${address.locality}, ${address.region}`,
    },
    department: {
      "@type": "CafeOrCoffeeShop",
      "@id": `${siteUrl}/#kafka-cafe`,
      name: "Kafka Cafe",
      url: `${siteUrl}/taksim-kafe`,
      telephone: phoneE164,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${address.streetAddress}, ${address.neighborhood}`,
        addressLocality: address.locality,
        addressRegion: address.region,
        postalCode: address.postalCode,
        addressCountry: address.country,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: openingHours.days,
          opens: openingHours.opens,
          closes: openingHours.closes,
        },
      ],
    },
    areaServed: {
      "@type": "City",
      name: "İstanbul",
      containedInPlace: {
        "@type": "Country",
        name: address.countryName,
      },
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: `${address.streetAddress}, ${address.neighborhood}`,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    },
    hasMap: mapsUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: openingHours.days,
        opens: openingHours.opens,
        closes: openingHours.closes,
      },
    ],
    menu: menuEntityUrl,
    hasMenu: { "@id": menuEntityUrl },
    potentialAction: {
      "@type": "ReserveAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: reservationUrl,
        actionPlatform: [
          "https://schema.org/DesktopWebPlatform",
          "https://schema.org/MobileWebPlatform",
        ],
      },
      result: {
        "@type": "FoodEstablishmentReservation",
        name: `${siteName} masa rezervasyonu`,
      },
    },
    sameAs: sameAsUrls,
  };
  return withContext ? { "@context": "https://schema.org", ...data } : data;
}

export function buildFaqJsonLd(
  items: readonly { question: string; answer: string }[],
  pageUrl = siteUrl,
  withContext = true,
  inLanguage = "tr-TR",
) {
  const data = {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  return withContext ? { "@context": "https://schema.org", ...data } : data;
}

export function buildBreadcrumbJsonLd(
  pageUrl: string,
  currentPageName: string,
  withContext = true,
  homeName = "Ana sayfa",
  homeUrl = siteUrl,
) {
  const data = {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeName, item: homeUrl },
      { "@type": "ListItem", position: 2, name: currentPageName, item: pageUrl },
    ],
  };
  return withContext ? { "@context": "https://schema.org", ...data } : data;
}
