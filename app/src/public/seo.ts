import { escapeHtml } from "../lib/html";
import type { PublicSitePayload } from "../lib/types";

const PRIMARY_CANONICAL_ORIGIN = "https://catarinaqueiroz.com.br";

export interface SeoSnapshot {
  canonicalUrl: string;
  canonicalHost: string;
  siteName: string;
  title: string;
  description: string;
  imageUrl: string;
  robots: string;
  iconLinks: string;
  verificationToken: string;
  structuredData: Record<string, unknown>;
}

function safeHttpUrl(value: unknown): string {
  const candidate = String(value ?? "").trim();
  if (!candidate) return "";
  if (/^\/(?!\/)/.test(candidate)) return `${PRIMARY_CANONICAL_ORIGIN}${candidate}`;
  try {
    const parsed = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function originFrom(value: unknown): string {
  const parsed = safeHttpUrl(value);
  if (!parsed) return "";
  return new URL(parsed).origin;
}

/** Foto que o WhatsApp e as redes mostram junto do link. */
function shareImage(data: PublicSitePayload): string {
  return safeHttpUrl(data.settings.hero.share_image_url) || `${PRIMARY_CANONICAL_ORIGIN}/og.jpg`;
}

/** Ícones do desenho, ou os enviados pelo painel quando houver. */
function renderIconLinks(data: PublicSitePayload): string {
  const uploaded = data.settings.favicon_url;
  if (!uploaded || uploaded === "/favicon.svg") {
    return [
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
      '<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">',
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    ].join("\n  ");
  }
  const touch = data.media_assets?.favicon.favicon_180 || uploaded;
  return [
    `<link rel="icon" href="${escapeHtml(uploaded)}">`,
    `<link rel="apple-touch-icon" href="${escapeHtml(touch)}">`,
  ].join("\n  ");
}

function buildStructuredData(data: PublicSitePayload, canonicalUrl: string): Record<string, unknown> {
  const settings = data.settings;
  const heroImage = shareImage(data);
  const logo = safeHttpUrl(settings.logo_url);
  const instagram = safeHttpUrl(settings.instagram_url);
  const map = safeHttpUrl(settings.maps_url);
  const businessId = `${canonicalUrl}#business`;
  const websiteId = `${canonicalUrl}#website`;
  const webpageId = `${canonicalUrl}#webpage`;

  const business: Record<string, unknown> = {
    "@type": ["BeautySalon", "LocalBusiness"],
    "@id": businessId,
    name: data.site.name || settings.professional_name,
    alternateName: settings.professional_name,
    url: canonicalUrl,
    description: settings.seo_description,
    telephone: settings.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      addressLocality: settings.city,
      addressRegion: settings.state,
      addressCountry: "BR",
    },
    areaServed: {
      "@type": "City",
      name: settings.city,
    },
  };

  if (settings.email) business.email = settings.email;
  if (logo) business.logo = logo;
  business.image = [heroImage];
  if (instagram) business.sameAs = [instagram];
  if (map) business.hasMap = map;
  if (data.procedures.length > 0) {
    business.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: "Procedimentos",
      itemListElement: data.procedures.map((procedure) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: procedure.name,
          description: procedure.short_description,
          serviceType: procedure.category,
          provider: { "@id": businessId },
        },
      })),
    };
  }

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": websiteId,
    url: canonicalUrl,
    name: data.site.name,
    inLanguage: "pt-BR",
    publisher: { "@id": businessId },
  };

  const webpage: Record<string, unknown> = {
    "@type": "WebPage",
    "@id": webpageId,
    url: canonicalUrl,
    name: settings.seo_title || data.site.name,
    description: settings.seo_description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": websiteId },
    about: { "@id": businessId },
  };
  webpage.primaryImageOfPage = { "@type": "ImageObject", url: heroImage };

  return {
    "@context": "https://schema.org",
    "@graph": [business, website, webpage],
  };
}

export function buildSeoSnapshot(
  data: PublicSitePayload,
  currentOrigin: string,
  verificationToken = "",
): SeoSnapshot {
  const currentOriginNormalized = originFrom(currentOrigin);
  const canonicalUrl = `${PRIMARY_CANONICAL_ORIGIN}/`;
  const canonicalHost = new URL(canonicalUrl).hostname.toLowerCase();
  const currentHost = currentOriginNormalized ? new URL(currentOriginNormalized).hostname.toLowerCase() : canonicalHost;
  const isPrimaryHost = currentHost === canonicalHost;
  const siteName = String(data.site.name || data.settings.professional_name).trim();
  const title = String(data.settings.seo_title || siteName).trim();
  const description = String(data.settings.seo_description || "").trim();
  const imageUrl = shareImage(data);

  return {
    canonicalUrl,
    canonicalHost,
    siteName,
    title,
    description,
    imageUrl,
    robots: isPrimaryHost
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow",
    iconLinks: renderIconLinks(data),
    verificationToken: verificationToken.trim(),
    structuredData: buildStructuredData(data, canonicalUrl),
  };
}

export function serializeStructuredData(value: Record<string, unknown>): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function renderSeoHead(snapshot: SeoSnapshot): string {
  const tags = [
    `<title>${escapeHtml(snapshot.title)}</title>`,
    `<meta name="description" content="${escapeHtml(snapshot.description)}">`,
    `<meta name="robots" content="${escapeHtml(snapshot.robots)}">`,
    `<meta name="googlebot" content="${escapeHtml(snapshot.robots)}">`,
    `<link rel="canonical" href="${escapeHtml(snapshot.canonicalUrl)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:site_name" content="${escapeHtml(snapshot.siteName)}">`,
    `<meta property="og:title" content="${escapeHtml(snapshot.title)}">`,
    `<meta property="og:description" content="${escapeHtml(snapshot.description)}">`,
    `<meta property="og:url" content="${escapeHtml(snapshot.canonicalUrl)}">`,
    `<meta name="twitter:card" content="${snapshot.imageUrl ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${escapeHtml(snapshot.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(snapshot.description)}">`,
  ];
  if (snapshot.imageUrl) {
    tags.push(`<meta property="og:image" content="${escapeHtml(snapshot.imageUrl)}">`);
    tags.push('<meta property="og:image:width" content="1200">');
    tags.push('<meta property="og:image:height" content="630">');
    tags.push(`<meta property="og:image:alt" content="${escapeHtml(snapshot.title)}">`);
    tags.push(`<meta name="twitter:image" content="${escapeHtml(snapshot.imageUrl)}">`);
  }
  if (snapshot.verificationToken) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtml(snapshot.verificationToken)}">`);
  }
  tags.push(snapshot.iconLinks);
  tags.push(`<script type="application/ld+json" data-cq-structured-data>${serializeStructuredData(snapshot.structuredData)}</script>`);
  return tags.join("\n  ");
}
