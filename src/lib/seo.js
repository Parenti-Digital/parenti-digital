import { BRAND, serviceGroups } from "@/lib/services-data";

export const SITE_URL = "https://parentidigital.com";
const LOGO =
  "https://media.base44.com/images/public/6b024dc75191b06f08c1b92c/b47251466_logo.png";
const SHARE_IMAGE =
  "https://media.base44.com/images/public/6b024dc75191b06f08c1b92c/3d7ab75c4_generated_image.png/v1/fill/w_1200,h_630,al_c,q_85/3d7ab75c4_generated_image.jpg";

const ORGANIZATION = { "@id": `${SITE_URL}/#organization` };

export const noIndex = { name: "robots", content: "noindex, nofollow" };

// head() for a public page: search tags, link previews, preferred address and structured data.
export function pageHead({ title, description, path, schema = [] }) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: BRAND.name },
      { property: "og:locale", content: "en_US" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Modern website interface on a monitor in a dark studio" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SHARE_IMAGE },
      { "script:ld+json": { "@context": "https://schema.org", "@graph": [organization, ...schema] } },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

const organization = {
  "@type": "Organization",
  ...ORGANIZATION,
  name: BRAND.name,
  legalName: "Parenti Digital LLC",
  description:
    "Media company founded by Michael Parenti, providing digital solutions, web design, livestream and broadcast systems, audio engineering, and training.",
  knowsAbout: serviceGroups.map((group) => group.title),
  url: `${SITE_URL}/`,
  logo: LOGO,
  email: BRAND.email,
  telephone: "+1-630-352-8910",
  founder: {
    "@type": "Person",
    "@id": `${SITE_URL}/about#michael-parenti`,
    name: BRAND.owner,
    url: `${SITE_URL}/about`,
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: BRAND.email,
    telephone: "+1-630-352-8910",
    availableLanguage: "English",
  },
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: BRAND.name,
  url: `${SITE_URL}/`,
  inLanguage: "en-US",
  publisher: ORGANIZATION,
};

export const ownerSchema = {
  "@type": "Person",
  "@id": `${SITE_URL}/about#michael-parenti`,
  name: BRAND.owner,
  jobTitle: "CEO & Founder",
  url: `${SITE_URL}/about`,
  image:
    "https://media.base44.com/images/public/6b024dc75191b06f08c1b92c/0e0f403e78433d43db2bdb705764d5c5_michael-parenti.png",
  description: "Audio, systems, and software engineer, and founder of the media company Parenti Digital.",
  // Shares a name with the late political scientist, so say plainly who this is.
  disambiguatingDescription:
    "Audio and web engineer who founded Parenti Digital, not the political scientist and author Michael Parenti (1933-2026).",
  knowsAbout: ["Audio engineering", "Livestreaming", "Audiovisual integration", "Web development"],
  worksFor: ORGANIZATION,
  sameAs: ["https://www.linkedin.com/in/msparenti"],
};

export const pageSchema = (type, name, path) => ({
  "@type": type,
  name,
  url: `${SITE_URL}${path}`,
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: ORGANIZATION,
});

export const breadcrumbSchema = (name, path) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

export const servicesSchema = serviceGroups.map((group) => ({
  "@type": "Service",
  name: group.title,
  description: group.short,
  url: `${SITE_URL}/services#${group.id}`,
  provider: ORGANIZATION,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: group.title,
    itemListElement: group.items.map((item) => ({
      "@type": "Offer",
      // Only single published prices, never ranges or quoted work.
      ...(/^\$[\d,]+$/.test(item.price)
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: Number(item.price.replace(/[$,]/g, "")),
              priceCurrency: "USD",
              ...(item.unit === "per month" ? { unitCode: "MON" } : {}),
            },
          }
        : {}),
      itemOffered: { "@type": "Service", name: item.name, description: item.description },
    })),
  },
}));