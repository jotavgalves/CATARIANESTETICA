import { escapeHtml, safeUrl } from "../lib/html";
import { getMediaSlot, type MediaSlotKey } from "./media-schema";

export interface FieldOptions {
  type?: string;
  half?: boolean;
  required?: boolean;
  placeholder?: string;
  autocomplete?: string;
  minlength?: number;
  help?: string;
}

const safeId = (name: string): string => name.replace(/[^a-z0-9_-]+/gi, "-");
const helpText = (help = ""): string => help ? `<small class="field-help">${escapeHtml(help)}</small>` : "";

function field(name: string, label: string, control: string, options: Pick<FieldOptions, "half" | "help">): string {
  return `
    <div class="field${options.half ? " field-half" : ""}" data-field-name="${escapeHtml(name)}">
      <label for="${safeId(name)}">${escapeHtml(label)}</label>
      ${control}
      ${helpText(options.help)}
    </div>`;
}

function attributes(name: string, options: FieldOptions): string {
  return [
    `id="${safeId(name)}" name="${escapeHtml(name)}"`,
    options.required ? "required" : "",
    options.placeholder ? `placeholder="${escapeHtml(options.placeholder)}"` : "",
    options.autocomplete ? `autocomplete="${escapeHtml(options.autocomplete)}"` : "",
    options.minlength ? `minlength="${options.minlength}"` : "",
  ].filter(Boolean).join(" ");
}

export function textInput(name: string, label: string, value: unknown, options: FieldOptions = {}): string {
  return field(name, label, `<input type="${options.type ?? "text"}" value="${escapeHtml(value)}" ${attributes(name, options)}>`, options);
}

export function textArea(name: string, label: string, value: unknown, options: FieldOptions & { rows?: number } = {}): string {
  return field(name, label, `<textarea rows="${options.rows ?? 4}" ${attributes(name, options)}>${escapeHtml(value)}</textarea>`, options);
}

export function selectInput(
  name: string,
  label: string,
  current: unknown,
  choices: Array<{ value: string; label: string }>,
  options: FieldOptions = {},
): string {
  const items = choices.map((choice) => `<option value="${escapeHtml(choice.value)}"${String(current ?? "") === choice.value ? " selected" : ""}>${escapeHtml(choice.label)}</option>`).join("");
  return field(name, label, `<select ${attributes(name, options)}>${items}</select>`, options);
}

export function checkbox(name: string, label: string, checked: boolean, help = ""): string {
  return `
    <div class="field check-field" data-field-name="${escapeHtml(name)}">
      <label><input name="${escapeHtml(name)}" type="checkbox"${checked ? " checked" : ""}><span>${escapeHtml(label)}</span></label>
      ${helpText(help)}
    </div>`;
}

export function uploadFeedback(): string {
  return `
    <div class="upload-feedback" data-upload-feedback hidden>
      <strong data-upload-status>Preparando a foto</strong>
      <span data-upload-meta></span>
      <progress data-upload-progress max="100" value="0"></progress>
    </div>`;
}

/** Foto em uso, com botão para trocar. O endereço vai num campo escondido que o envio preenche. */
export function photoField(
  name: string,
  label: string,
  value: unknown,
  slotKey: MediaSlotKey,
  options: { help?: string; removable?: boolean } = {},
): string {
  const id = safeId(name);
  const slot = getMediaSlot(slotKey);
  const image = safeUrl(value);
  const accept = `${slot.acceptsSvg ? "image/svg+xml,.svg," : ""}image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif`;
  return `
    <div class="field photo-field" data-upload-field data-field-name="${escapeHtml(name)}">
      <span class="field-label">${escapeHtml(label)}</span>
      <div class="photo-field-body">
        <div class="photo-frame${slot.transparent ? " photo-frame-dark" : ""}"><img data-upload-preview src="${image}" alt=""${image ? "" : " hidden"}><span>Sem foto</span></div>
        <div class="photo-field-actions">
          <label class="file-button">${image ? "Trocar" : "Escolher"}<input id="upload-${id}" type="file" accept="${accept}" data-upload-target="${escapeHtml(name)}" data-media-slot="${slot.key}" aria-label="${escapeHtml(label)}"></label>
          ${options.removable && image ? `<button class="button button-quiet" type="button" data-upload-clear>Tirar</button>` : ""}
          ${helpText(options.help ?? slot.help)}
          ${uploadFeedback()}
        </div>
      </div>
      <input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">
    </div>`;
}

export function fieldGroup(title: string, fields: string, description = ""): string {
  return `
    <fieldset class="field-group">
      <legend>${escapeHtml(title)}</legend>
      ${description ? `<p class="group-help">${escapeHtml(description)}</p>` : ""}
      <div class="form-grid">${fields}</div>
    </fieldset>`;
}

export function saveBar(label: string, cancelable = true): string {
  return `
    <div class="save-bar">
      <button class="button button-primary" type="submit">${escapeHtml(label)}</button>
      ${cancelable ? '<button class="button button-quiet" type="button" data-cancel-edit>Voltar sem salvar</button>' : ""}
    </div>`;
}

export function pageHeading(title: string, text = "", action = ""): string {
  return `
    <header class="page-heading">
      <div><h1 tabindex="-1">${escapeHtml(title)}</h1>${text ? `<p>${escapeHtml(text)}</p>` : ""}</div>
      ${action}
    </header>`;
}
