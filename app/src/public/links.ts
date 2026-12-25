import type { ProcedureRecord, SiteSettings } from "../lib/types";
import { escapeHtml } from "../lib/html";

const defaultMessage = "Olá, vim pelo site e gostaria de agendar uma avaliação.";

function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}

function isLink(value: string): boolean {
  return /^https:\/\//i.test(value.trim());
}

function whatsappNumber(settings: SiteSettings): string {
  return phoneDigits(isLink(settings.whatsapp) ? settings.phone : settings.whatsapp || settings.phone);
}

function directUrl(settings: SiteSettings, message: string): string {
  return `https://wa.me/${whatsappNumber(settings)}?text=${encodeURIComponent(message)}`;
}

/** Botões gerais: passam pelo link de rastreio quando o painel tem um no campo WhatsApp. */
export function contactUrl(settings: SiteSettings): string {
  return escapeHtml(isLink(settings.whatsapp) ? settings.whatsapp.trim() : directUrl(settings, defaultMessage));
}

/** Botão de cada tratamento: vai direto ao número, porque o link de rastreio não leva a mensagem. */
export function procedureUrl(settings: SiteSettings, procedure: ProcedureRecord): string {
  return escapeHtml(directUrl(settings, procedure.whatsapp_message || `Olá, tenho interesse em ${procedure.name}.`));
}

export function phoneUrl(settings: SiteSettings): string {
  return `tel:+${phoneDigits(settings.phone)}`;
}

/** Aceita o código de incorporação do Google Maps inteiro ou só o endereço dele. */
export function mapEmbedUrl(value: unknown): string {
  const raw = String(value ?? "").trim();
  const source = raw.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? raw;
  try {
    const parsed = new URL(source.replaceAll("&amp;", "&").trim());
    const isGoogle = ["google.com", "google.com.br"].some((domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`));
    return parsed.protocol === "https:" && isGoogle && parsed.pathname.startsWith("/maps") ? escapeHtml(parsed.toString()) : "";
  } catch {
    return "";
  }
}
