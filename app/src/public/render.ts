import { escapeHtml, safeUrl } from "../lib/html";
import type { PublicSitePayload, SiteSettings } from "../lib/types";
import { contactUrl } from "./links";
import { renderSections, type RenderedSection } from "./sections";

const contactTracking = 'target="_blank" rel="noopener" data-track="click_whatsapp"';
const jvgaMark = '<svg viewBox="0 0 290 290" width="20" height="20" aria-hidden="true"><path d="M0 290V59C0 21 23 0 60 0H230C267 0 290 21 290 59V216H223V69H67V290Z"/><path class="credit-block" d="M223 245h67v45h-67z"/></svg>';

/** Letra menor quando a linha mais comprida do título não cabe no tamanho do desenho. */
function titleSize(lines: string[]): "large" | "medium" | "small" {
  const longest = Math.max(...lines.map((line) => line.length));
  if (longest <= 10) return "large";
  return longest <= 17 ? "medium" : "small";
}

function renderHeader(settings: SiteSettings, sections: RenderedSection[]): string {
  const logo = safeUrl(settings.logo_url);
  const links = sections.map((section) => `<a href="#${section.id}">${escapeHtml(section.label)}</a>`).join("");
  return `
    <header class="site-header">
      <a class="brand" href="#inicio">${logo ? `<img src="${logo}" alt="">` : ""}<span>${escapeHtml(settings.professional_name)}</span></a>
      <nav class="site-menu" aria-label="Principal">${links}</nav>
      <details class="mobile-menu">
        <summary aria-label="Menu"></summary>
        <div class="mobile-menu-panel">
          <nav aria-label="Menu">${links}</nav>
          <a class="button" href="${contactUrl(settings)}" ${contactTracking} data-placement="menu"><img src="/assets/icons/whatsapp-vinho.svg" alt="" width="26" height="26">${escapeHtml(settings.hero.primary_cta || "WhatsApp")}</a>
          <address>${escapeHtml(settings.address_line)}</address>
        </div>
      </details>
    </header>`;
}

function renderHero(settings: SiteSettings): string {
  const { hero } = settings;
  const lines = String(hero.title ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  const image = safeUrl(hero.image_url);
  const mobile = safeUrl(hero.mobile_image_url);
  const cutout = safeUrl(hero.cutout_url);
  return `
    <section class="hero" id="inicio">
      ${image ? `<picture class="hero-picture">${mobile ? `<source media="(max-width: 1279px)" srcset="${mobile}">` : ""}<img class="hero-photo" src="${image}" alt="" fetchpriority="high"></picture>` : ""}
      <h1 class="hero-title${cutout ? " hero-title-behind" : ""}" data-size="${titleSize(lines)}">${lines.map((line) => `<span>${escapeHtml(line)}</span>`).join(" ")}</h1>
      ${cutout ? `<img class="hero-cutout" src="${cutout}" alt="">` : ""}
      <div class="hero-action">
        <a class="button" href="${contactUrl(settings)}" ${contactTracking} data-placement="hero">${escapeHtml(hero.primary_cta || "Marcar uma avaliação")}</a>
        <p>${escapeHtml(hero.subtitle)}</p>
      </div>
    </section>`;
}

function renderFooter(data: PublicSitePayload, sections: RenderedSection[]): string {
  const { settings } = data;
  const { hero } = settings;
  const logo = safeUrl(settings.logo_url);
  const instagram = safeUrl(settings.instagram_url);
  const treatments = data.procedures.map((item) => `<li><a href="#${escapeHtml(item.slug)}">${escapeHtml(item.name)}</a></li>`).join("");
  const clinic = sections
    .filter((section) => section.id !== "tratamentos")
    .map((section) => `<li><a href="#${section.id}">${escapeHtml(section.label)}</a></li>`)
    .join("");
  const city = [settings.city, settings.state].filter(Boolean).join(", ");
  const name = settings.professional_name.split(/\s+/).map((part) => `<span>${escapeHtml(part)}</span>`).join(" ");
  return `
    <footer class="site-footer">
      ${logo ? `<img class="footer-mark" src="${logo}" alt="" loading="lazy">` : ""}
      <div class="footer-top">
        <div class="footer-contact">
          <h2>${escapeHtml(hero.footer_title || "Marque a sua avaliação")}</h2>
          <p>${escapeHtml(hero.footer_note)}</p>
          <a class="button" href="${contactUrl(settings)}" ${contactTracking} data-placement="footer"><img src="/assets/icons/whatsapp-vinho.svg" alt="" width="26" height="26">${escapeHtml(settings.phone || "WhatsApp")}</a>
        </div>
        ${treatments ? `<nav aria-label="Tratamentos"><h3>Tratamentos</h3><ul>${treatments}</ul></nav>` : ""}
        <nav aria-label="Clínica">
          <h3>Clínica</h3>
          <ul>${clinic}${instagram ? `<li><a href="${instagram}" target="_blank" rel="noopener" data-track="click_instagram">Instagram</a></li>` : ""}</ul>
          <address>${escapeHtml(settings.address_line)}<br>${escapeHtml(city)}${settings.opening_hours ? `<br>${escapeHtml(settings.opening_hours)}` : ""}</address>
        </nav>
      </div>
      <p class="footer-name" aria-hidden="true">${name}</p>
      <div class="footer-bottom">
        <p>${escapeHtml(settings.footer_text)}</p>
        <p>© ${new Date().getFullYear()} ${escapeHtml(data.site.name)}</p>
        <a class="credit" href="https://jvga.com.br" target="_blank" rel="noopener">Site by ${jvgaMark} JVGA</a>
      </div>
    </footer>`;
}

export function renderPublicSite(data: PublicSitePayload): string {
  const sections = renderSections(data);
  return `
    ${renderHeader(data.settings, sections)}
    <main id="main">${renderHero(data.settings)}${sections.map((section) => section.html).join("")}</main>
    ${renderFooter(data, sections)}`;
}
