export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/** Só aceita endereço http(s) ou caminho do próprio site. */
export function safeUrl(value: unknown): string {
  const candidate = String(value ?? "").trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(candidate) ? escapeHtml(candidate) : "";
}

/** Parágrafos separados por linha em branco. */
export function paragraphs(value: unknown): string {
  return String(value ?? "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${escapeHtml(part)}</p>`)
    .join("");
}
