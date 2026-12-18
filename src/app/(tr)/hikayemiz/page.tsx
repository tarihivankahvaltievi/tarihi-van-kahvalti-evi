import type { Metadata } from "next";
import ClientPage from "../../client-page";
import { AnimatedFooter } from "../../components/animated-footer";
import { StoryExperience } from "../../hikayemiz/story-experience";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildRestaurantJsonLd,
  jsonLd,
  siteName,
  siteUrl,
  storyUrl,
} from "../../seo";

const storyTitle = "Hikâyemiz (1978) | Tarihi Van Kahvaltı Evi, Beyoğlu";
const storyDescription =
  "Tarihi Van Kahvaltı Evi'nin 1978'e uzanan aile yolculuğu; Beyoğlu Zambak Sokak'taki mekân, Van kahvaltısı geleneği ve sofra kültürümüzü keşfedin.";

export const metadata: Metadata = {
  title: { absolute: storyTitle },
  description: storyDescription,
  alternates: { canonical: storyUrl },
  openGraph: {
    title: storyTitle,
    description: storyDescription,
    url: storyUrl,
    siteName,
    locale: "tr_TR",
    type: "article",
    images: [
      {
        url: absoluteUrl("/images/historic-mirror.webp"),
        width: 1200,
        height: 800,
        alt: "Tarihi Van Kahvaltı Evi'nin oymalı aynası ve tarihi iç mekânı",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: storyTitle,
    description: storyDescription,
    images: [absoluteUrl("/images/historic-mirror.webp")],
  },
};

export default function StoryPage() {
  const storyJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildRestaurantJsonLd(false),
      {
        "@type": "AboutPage",
        "@id": `${storyUrl}#webpage`,
        url: storyUrl,
        name: storyTitle,
        description: storyDescription,
        inLanguage: "tr-TR",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#restaurant` },
        mainEntity: { "@id": `${siteUrl}/#restaurant` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl("/images/historic-mirror.webp"),
        },
      },
      buildBreadcrumbJsonLd(storyUrl, "Hikâyemiz", false),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(storyJsonLd) }} />
      <ClientPage>
        <StoryExperience />
        <AnimatedFooter />
      </ClientPage>
    </>
  );
}
