import { escapeHtml, safeUrl } from "../../lib/html";

export interface RecordRow {
  id: string;
  title: string;
  /** undefined quando o tipo de registro não tem foto. */
  image?: string;
  isVisible: boolean;
  detail?: string;
  canDelete?: boolean;
  canMove?: boolean;
}

function moveButtons(row: RecordRow, type: string, index: number, last: number): string {
  if (row.canMove === false) return "";
  const button = (direction: "up" | "down", label: string, arrow: string, disabled: boolean): string =>
    `<button class="icon-button" type="button" data-move="${direction}" data-move-type="${type}" data-move-id="${escapeHtml(row.id)}" aria-label="${label} ${escapeHtml(row.title)}"${disabled ? " disabled" : ""}>${arrow}</button>`;
  return `<div class="move-buttons">${button("up", "Subir", "↑", index === 0)}${button("down", "Descer", "↓", index === last)}</div>`;
}

function photo(row: RecordRow): string {
  if (row.image === undefined) return "";
  const image = safeUrl(row.image);
  return `<div class="row-photo">${image ? `<img src="${image}" alt="" loading="lazy">` : ""}</div>`;
}

export function recordList(rows: RecordRow[], type: string, firstMovable = 0): string {
  return `
    <ul class="record-list">
      ${rows.map((row, index) => `
        <li class="record-row${row.isVisible ? "" : " is-hidden-record"}">
          ${photo(row)}
          <div class="row-copy"><strong>${escapeHtml(row.title)}</strong><span>${row.isVisible ? "No site" : "Fora do site"}${row.detail ? `, ${escapeHtml(row.detail)}` : ""}</span></div>
          ${moveButtons(row, type, index - firstMovable, rows.length - 1 - firstMovable)}
          <div class="row-actions">
            <button class="button" type="button" data-edit-id="${escapeHtml(row.id)}" aria-label="Editar ${escapeHtml(row.title)}">Editar</button>
            ${row.canDelete === false ? "" : `<button class="button button-quiet button-danger" type="button" data-delete-type="${type}" data-delete-id="${escapeHtml(row.id)}" aria-label="Excluir ${escapeHtml(row.title)}">Excluir</button>`}
          </div>
        </li>`).join("")}
    </ul>`;
}

export function emptyState(title: string, text: string): string {
  return `<div class="empty-state"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p></div>`;
}
