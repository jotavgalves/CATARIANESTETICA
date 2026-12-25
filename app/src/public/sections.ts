import { escapeHtml, paragraphs, safeUrl } from "../lib/html";
import type { ProcedureRecord, PublicSitePayload, ResultRecord, SectionRecord, TestimonialRecord } from "../lib/types";
import { mapEmbedUrl, procedureUrl } from "./links";

type SectionRenderer = (section: SectionRecord, data: PublicSitePayload) => string;

function rows(section: SectionRecord, key: string): Array<Record<string, unknown>> {
  const value = section.content[key];
  return Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object")) : [];
}

function heading(section: SectionRecord): string {
  return `<div class="section-heading"><h2>${escapeHtml(section.title)}</h2>${paragraphs(section.subtitle)}</div>`;
}

function definitionList(items: Array<{ term: unknown; text: unknown }>): string {
  return `<dl class="answers">${items.map((item) => `<div><dt>${escapeHtml(item.term)}</dt><dd>${escapeHtml(item.text)}</dd></div>`).join("")}</dl>`;
}

function textSection(section: SectionRecord, items: Array<{ term: unknown; text: unknown }>): string {
  if (items.length === 0) return "";
  return `<section class="text-section" id="${sectionAnchor(section.section_key)}">${heading(section)}${definitionList(items)}</section>`;
}

/** "Peeling químico" vira "peeling químico" no meio da frase; "HD" continua em maiúsculas. */
function lowerFirst(value: string): string {
  return /^\p{Lu}\p{Ll}/u.test(value) ? value.charAt(0).toLocaleLowerCase("pt-BR") + value.slice(1) : value;
}

function treatment(item: ProcedureRecord, data: PublicSitePayload): string {
  const image = safeUrl(item.image_url);
  const tracking = `target="_blank" rel="noopener" data-track="click_whatsapp" data-placement="procedure" data-procedure-id="${escapeHtml(item.id)}" data-procedure-name="${escapeHtml(item.name)}"`;
  const link = procedureUrl(data.settings, item);
  const details = [
    item.duration ? `Duração: ${item.duration}` : "",
    item.session_estimate ? `Sessões: ${item.session_estimate}` : "",
  ].filter(Boolean).join(". ");
  return `
    <article class="treatment" id="${escapeHtml(item.slug)}">
      ${image ? `<a class="treatment-photo" href="${link}" ${tracking} tabindex="-1" aria-hidden="true"><img src="${image}" alt="" loading="lazy"></a>` : ""}
      <h3>${escapeHtml(item.name)}</h3>
      <p>${escapeHtml(item.short_description)}</p>
      ${details ? `<p class="treatment-details">${escapeHtml(details)}</p>` : ""}
      <a class="text-link" href="${link}" ${tracking}>Perguntar sobre ${escapeHtml(lowerFirst(item.name))}</a>
    </article>`;
}

export function isBodyTreatment(item: ProcedureRecord): boolean {
  return /^corp/i.test(item.category);
}

function treatmentGroup(title: unknown, items: ProcedureRecord[], data: PublicSitePayload, id: string, modifier = ""): string {
  if (items.length === 0) return "";
  return `<section class="treatments${modifier}" id="${id}"><h2>${escapeHtml(title)}</h2><div class="treatment-grid">${items.map((item) => treatment(item, data)).join("")}</div></section>`;
}

const renderProcedures: SectionRenderer = (section, data) => {
  const body = data.procedures.filter(isBodyTreatment);
  const face = data.procedures.filter((item) => !isBodyTreatment(item));
  return treatmentGroup(section.title, face, data, face.length ? "tratamentos" : "rosto")
    + treatmentGroup(section.content.body_title || "Tratamentos para o corpo", body, data, face.length ? "corpo" : "tratamentos", " treatments-body");
};

const renderAbout: SectionRenderer = (section, data) => {
  const image = safeUrl(section.content.image_url);
  return `
    <section class="about" id="catarina">
      ${image ? `<img src="${image}" alt="${escapeHtml(data.settings.professional_name)}" loading="lazy">` : ""}
      <div class="about-copy"><h2>${escapeHtml(section.title)}</h2>${paragraphs(section.subtitle)}${paragraphs(section.content.body)}</div>
    </section>`;
};

function caseDetails(item: ResultRecord): string {
  const details = [["Região", item.body_area], ["Sessões", item.sessions], ["Período", item.treatment_period]]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  return details.length ? `<p class="case-details">${escapeHtml(details.join(". "))}</p>` : "";
}

const renderResults: SectionRenderer = (section, data) => {
  if (data.results.length === 0) return "";
  const cases = data.results.map((item) => `
    <article class="case" data-result-id="${escapeHtml(item.id)}">
      <figure><img src="${safeUrl(item.before_image_url)}" alt="Antes: ${escapeHtml(item.title)}" loading="lazy"><figcaption>Antes</figcaption></figure>
      <figure><img src="${safeUrl(item.after_image_url)}" alt="Depois: ${escapeHtml(item.title)}" loading="lazy"><figcaption>Depois</figcaption></figure>
      <div class="case-copy"><h3>${escapeHtml(item.title)}</h3>${paragraphs(item.summary)}${caseDetails(item)}${item.testimonial_text ? `<blockquote>${escapeHtml(item.testimonial_text)}${item.client_display_name ? `<cite>${escapeHtml(item.client_display_name)}</cite>` : ""}</blockquote>` : ""}</div>
    </article>`).join("");
  return `<section class="cases" id="resultados">${heading(section)}${cases}</section>`;
};

function testimonialSource(item: TestimonialRecord): string {
  if (!item.source_name) return "";
  const url = safeUrl(item.source_url);
  const name = escapeHtml(item.source_name);
  return url ? `, <a href="${url}" target="_blank" rel="noopener">${name}</a>` : `, ${name}`;
}

const renderTestimonials: SectionRenderer = (section, data) => {
  if (data.testimonials.length === 0) return "";
  const quotes = data.testimonials.map((item) => {
    const photo = safeUrl(item.photo_url);
    return `<figure class="quote"><blockquote>${escapeHtml(item.testimonial_text)}</blockquote><figcaption>${photo ? `<img src="${photo}" alt="" loading="lazy">` : ""}<span>${escapeHtml(item.client_display_name)}${testimonialSource(item)}</span></figcaption></figure>`;
  }).join("");
  return `<section class="quotes" id="depoimentos">${heading(section)}<div class="quote-list">${quotes}</div></section>`;
};

const renderLocation: SectionRenderer = (section, data) => {
  const map = mapEmbedUrl(section.content.map_embed);
  const image = safeUrl(section.content.image_url);
  const showMap = Boolean(map) && (section.content.media_type === "map" || !image);
  const media = showMap
    ? `<iframe class="location-media" src="${map}" title="Mapa com a localização da clínica" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
    : image ? `<img class="location-media" src="${image}" alt="Clínica por dentro" loading="lazy">` : "";
  const route = safeUrl(data.settings.maps_url);
  return `
    <section class="location" id="endereco">
      <div class="location-copy"><h2>${escapeHtml(section.title)}</h2>${paragraphs(section.subtitle)}${route ? `<a class="button button-wine" href="${route}" target="_blank" rel="noopener" data-track="click_map">Abrir a rota</a>` : ""}</div>
      ${media}
    </section>`;
};

const renderers: Record<string, SectionRenderer> = {
  needs: (section) => textSection(section, rows(section, "items").map((item) => ({ term: item.title, text: item.text }))),
  procedures: renderProcedures,
  process: (section) => textSection(section, rows(section, "steps").map((item) => ({ term: item.title, text: item.text }))),
  about: renderAbout,
  results: renderResults,
  testimonials: renderTestimonials,
  faq: (section, data) => textSection(section, data.faq.filter((item) => item.is_published).map((item) => ({ term: item.question, text: item.answer }))),
  location: renderLocation,
};

const anchors: Record<string, { id: string; label: string }> = {
  needs: { id: "necessidades", label: "Necessidades" },
  procedures: { id: "tratamentos", label: "Tratamentos" },
  process: { id: "como-funciona", label: "Como funciona" },
  about: { id: "catarina", label: "Catarina" },
  results: { id: "resultados", label: "Antes e depois" },
  testimonials: { id: "depoimentos", label: "Depoimentos" },
  faq: { id: "duvidas", label: "Dúvidas" },
  location: { id: "endereco", label: "Endereço" },
};

export function sectionAnchor(key: string): string {
  return anchors[key]?.id ?? key;
}

export interface RenderedSection {
  id: string;
  label: string;
  html: string;
}

/** Seções ligadas no painel, na ordem do painel. As vazias não entram nem no menu. */
export function renderSections(data: PublicSitePayload): RenderedSection[] {
  return data.sections
    .filter((section) => section.is_enabled)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((section) => ({
      id: sectionAnchor(section.section_key),
      label: anchors[section.section_key]?.label ?? section.title,
      html: renderers[section.section_key]?.(section, data) ?? "",
    }))
    .filter((section) => section.html);
}
