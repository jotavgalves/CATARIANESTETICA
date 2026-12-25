import { escapeHtml } from "../lib/html";
import type { JsonObject, SectionRecord } from "../lib/types";
import { photoField, selectInput, textArea, textInput } from "./fields";
import { normalizeSectionContent } from "./section-content";
import { getSectionSchema, type RepeaterSectionField, type SectionField } from "./section-schema";

function options(field: { help?: string; required?: boolean }): { help?: string; required?: boolean } {
  return { ...(field.help && { help: field.help }), ...(field.required && { required: true }) };
}

function repeaterRow(field: RepeaterSectionField, row: JsonObject, index: number): string {
  const prefix = `content.${field.key}.${index}`;
  return `
    <article class="repeater-item" data-section-repeater-item>
      <header>
        <strong>${escapeHtml(field.itemLabel)} ${index + 1}</strong>
        <div class="row-actions">
          <button class="icon-button" type="button" data-section-item-up aria-label="Subir">↑</button>
          <button class="icon-button" type="button" data-section-item-down aria-label="Descer">↓</button>
          <button class="button button-quiet button-danger" type="button" data-section-item-remove>Excluir</button>
        </div>
      </header>
      <div class="form-grid">${field.fields.map((child) => renderField(child, `${prefix}.${child.key}`, row[child.key])).join("")}</div>
    </article>`;
}

function repeaterField(field: RepeaterSectionField, value: unknown): string {
  const rows = Array.isArray(value) ? value as JsonObject[] : [];
  const initialRows = rows.length > 0 ? rows : Array.from({ length: field.minimumItems ?? 0 }, () => ({}));
  return `
    <section class="repeater" data-section-repeater="${escapeHtml(field.key)}" data-item-label="${escapeHtml(field.itemLabel)}">
      <h2>${escapeHtml(field.label)}</h2>
      <input type="hidden" name="content.${escapeHtml(field.key)}.__count" value="${initialRows.length}" data-section-item-count>
      <div data-section-repeater-list>${initialRows.map((row, index) => repeaterRow(field, row, index)).join("")}</div>
      <button class="button" type="button" data-section-item-add>Adicionar ${escapeHtml(field.itemLabel)}</button>
    </section>`;
}

function renderField(field: SectionField, name: string, value: unknown): string {
  switch (field.type) {
    case "repeater": return repeaterField(field, value);
    case "media": return photoField(name, field.label, value, field.slot, { removable: !field.required, ...options(field) });
    case "select": return selectInput(name, field.label, value, field.options, options(field));
    case "textarea": return textArea(name, field.label, value, options(field));
    default: return textInput(name, field.label, value, options(field));
  }
}

export function renderSectionEditor(section: SectionRecord): string {
  const content = normalizeSectionContent(section.section_key, section.content);
  return getSectionSchema(section.section_key).fields
    .map((field) => renderField(field, `content.${field.key}`, content[field.key]))
    .join("");
}
