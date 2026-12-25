import { escapeHtml, safeUrl } from "../../lib/html";
import type { AdminData, MediaRecord } from "../../lib/types";
import { pageHeading, selectInput, textInput, uploadFeedback } from "../fields";
import { mediaSlotOptions } from "../media-schema";
import { getSectionSchema } from "../section-schema";
import type { AdminViewState } from "../view-state";
import { emptyState } from "./record-list";

function mediaUsage(data: AdminData, media: MediaRecord): string[] {
  const { hero } = data.settings;
  const places: Array<[unknown, string]> = [
    [data.settings.logo_url, "Marca"],
    [data.settings.favicon_url, "Ícone da aba"],
    [hero.image_url, "Abertura no computador"],
    [hero.cutout_url, "Recorte da abertura"],
    [hero.mobile_image_url, "Abertura no celular"],
    [hero.share_image_url, "Link compartilhado"],
    ...data.procedures.map((item): [unknown, string] => [item.image_url, item.name]),
    ...data.results.flatMap((item): Array<[unknown, string]> => [[item.before_image_url, `${item.title}, antes`], [item.after_image_url, `${item.title}, depois`]]),
    ...data.testimonials.map((item): [unknown, string] => [item.photo_url, `Depoimento de ${item.client_display_name}`]),
    ...data.sections.flatMap((section): Array<[unknown, string]> => {
      const { label } = getSectionSchema(section.section_key);
      return [[section.content.image_url, label], [section.content.secondary_image_url, label]];
    }),
  ];
  const urls = new Set<unknown>([media.public_url, ...media.variants.map((variant) => variant.public_url)].filter(Boolean));
  return places.filter(([url]) => urls.has(url)).map(([, label]) => label);
}

function mediaPreview(media: MediaRecord): string {
  return media.variants.find((variant) => variant.slot_key === "favicon_512")?.public_url
    ?? media.variants[0]?.public_url
    ?? media.public_url;
}

function mediaItem(data: AdminData, media: MediaRecord): string {
  const usage = mediaUsage(data, media);
  const actions = media.deleted_at
    ? `<button class="button" type="button" data-media-restore="${media.id}">Restaurar</button><button class="button button-quiet button-danger" type="button" data-media-delete-permanent="${media.id}">Excluir de vez</button>`
    : `<button class="button" type="button" data-media-reframe="${media.id}">Reenquadrar</button>${usage.length ? "" : `<button class="button button-quiet button-danger" type="button" data-media-trash="${media.id}">Lixeira</button>`}`;
  return `
    <li class="media-item">
      <div class="media-thumb"><img src="${safeUrl(mediaPreview(media))}" alt="${escapeHtml(media.alt_text)}" loading="lazy"></div>
      <strong>${escapeHtml(media.file_name)}</strong>
      <span>${usage.length ? `Em uso: ${escapeHtml(usage.join(", "))}` : "Sem uso no site"}</span>
      <div class="row-actions">${actions}</div>
    </li>`;
}

export function renderMedia({ data, mediaFilter }: AdminViewState): string {
  const active = data.media.filter((item) => !item.deleted_at);
  const trash = data.media.filter((item) => item.deleted_at);
  const visible = mediaFilter === "trash" ? trash : active;
  const filter = (key: string, label: string): string => `<button type="button" data-media-filter="${key}" aria-pressed="${mediaFilter === key}">${label}</button>`;
  const choices = mediaSlotOptions().map((slot) => ({ value: slot.key, label: slot.label }));
  return `
    ${pageHeading("Fotos", "Tudo o que já foi enviado. O arquivo original fica guardado.")}
    <form class="media-form" data-form="media">
      <div class="field" data-upload-field>
        <label for="media-file">Enviar uma foto</label>
        <input id="media-file" name="file" type="file" accept="image/svg+xml,image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.svg,.heic,.heif" required>
        ${uploadFeedback()}
      </div>
      ${selectInput("slot_key", "Onde vai ser usada", "general", choices)}
      ${textInput("alt_text", "O que aparece na foto", "", { help: "Lido em voz alta para quem não enxerga." })}
      <button class="button" type="submit">Enviar foto</button>
    </form>
    <div class="media-filter" role="group" aria-label="Mostrar">${filter("active", `No painel (${active.length})`)}${filter("trash", `Lixeira (${trash.length})`)}</div>
    ${visible.length ? `<ul class="media-grid">${visible.map((media) => mediaItem(data, media)).join("")}</ul>` : mediaFilter === "trash" ? emptyState("A lixeira está vazia", "As fotos que você tirar do painel ficam aqui.") : emptyState("Nenhuma foto enviada", "As fotos que vieram com o site não entram nesta lista.")}`;
}
