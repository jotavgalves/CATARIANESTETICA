import { escapeHtml } from "../../lib/html";
import type { SectionRecord, SiteSettings } from "../../lib/types";
import { checkbox, fieldGroup, pageHeading, photoField, saveBar, textArea, textInput } from "../fields";
import { renderSectionEditor } from "../section-editor";
import { getSectionSchema } from "../section-schema";
import { HERO_RECORD, type AdminViewState } from "../view-state";
import { recordList } from "./record-list";

function heroForm({ hero }: SiteSettings): string {
  return `
    ${pageHeading("Abertura", "A primeira tela do site e o convite do rodapé.")}
    <form data-form="hero">
      ${fieldGroup("Texto", `
        ${textArea("title", "Título", hero.title, { rows: 3, required: true, help: "Cada linha daqui vira uma linha no site. Linhas de até 10 letras ficam no tamanho maior." })}
        ${textArea("subtitle", "Frase ao lado do botão", hero.subtitle, { rows: 2 })}
        ${textInput("primary_cta", "Texto do botão", hero.primary_cta, { half: true })}`)}
      ${fieldGroup("Fotos", `
        ${photoField("image_url", "Foto do computador", hero.image_url, "hero_desktop")}
        ${photoField("cutout_url", "Recorte da modelo", hero.cutout_url, "hero_cutout", { removable: true })}
        ${photoField("mobile_image_url", "Foto do celular", hero.mobile_image_url, "hero_mobile", { removable: true })}
        ${photoField("share_image_url", "Foto do link compartilhado", hero.share_image_url, "social_share")}`,
      "Ao trocar a foto do computador, o recorte e a foto do celular antigos saem junto, porque são da outra foto.")}
      ${fieldGroup("Convite do rodapé", `
        ${textInput("footer_title", "Título", hero.footer_title)}
        ${textArea("footer_note", "Frase", hero.footer_note, { rows: 2 })}`)}
      ${saveBar("Salvar abertura")}
    </form>`;
}

function sectionForm(section: SectionRecord): string {
  const schema = getSectionSchema(section.section_key);
  return `
    ${pageHeading(schema.label, schema.description)}
    <form data-form="section">
      <input type="hidden" name="id" value="${escapeHtml(section.id)}">
      <input type="hidden" name="section_key" value="${escapeHtml(section.section_key)}">
      <div class="form-grid">
        ${checkbox("is_enabled", "Mostrar esta seção no site", section.is_enabled)}
        ${textInput("title", schema.titleLabel ?? "Título", section.title)}
        ${schema.subtitleLabel === null ? "" : textArea("subtitle", schema.subtitleLabel ?? "Texto ao lado do título", section.subtitle, { rows: 3 })}
        ${renderSectionEditor(section)}
      </div>
      ${saveBar("Salvar seção")}
    </form>`;
}

export function renderContent({ data, editingId }: AdminViewState): string {
  if (editingId === HERO_RECORD) return heroForm(data.settings);
  const editing = data.sections.find((section) => section.id === editingId);
  if (editing) return sectionForm(editing);
  const rows = [
    { id: HERO_RECORD, title: "Abertura", isVisible: true, canDelete: false, canMove: false },
    ...data.sections.map((section) => ({
      id: section.id,
      title: getSectionSchema(section.section_key).label,
      isVisible: section.is_enabled,
      canDelete: false,
    })),
  ];
  return `
    ${pageHeading("Textos e seções", "As partes da página, na ordem em que aparecem. As setas mudam a ordem.")}
    ${recordList(rows, "section", 1)}`;
}
