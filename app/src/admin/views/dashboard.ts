import { escapeHtml } from "../../lib/html";
import { pageHeading } from "../fields";
import type { AdminTab, AdminViewState } from "../view-state";

function summaryRow(label: string, value: string, tab: AdminTab, action: string): string {
  return `<li><strong>${escapeHtml(label)}</strong><span>${escapeHtml(value)}</span><button class="button" type="button" data-tab="${tab}" aria-label="${escapeHtml(action)}: ${escapeHtml(label)}">${escapeHtml(action)}</button></li>`;
}

function published(items: Array<{ is_published: boolean }>, noun: string): string {
  const total = items.filter((item) => item.is_published).length;
  return total ? `${total} no site` : `${noun} no site ainda`;
}

export function renderDashboard({ data, storedData }: AdminViewState): string {
  const visibleSections = data.sections.filter((section) => section.is_enabled).length;
  const notice = storedData ? `
    <section class="notice">
      <div><h2>O site está com os textos e as fotos novas</h2><p>Falta gravar esse conteúdo no banco de dados. O painel faz isso sozinho no primeiro salvamento, ou agora pelo botão.</p></div>
      <button class="button button-primary" type="button" data-store-edition>Gravar agora</button>
    </section>` : "";
  return `
    ${pageHeading("Início", "O que o visitante encontra no site hoje.")}
    ${notice}
    <ul class="summary-list">
      ${summaryRow("Textos e seções", `Abertura e ${visibleSections} seções no site`, "content", "Editar")}
      ${summaryRow("Tratamentos", published(data.procedures, "Nenhum"), "procedures", "Editar")}
      ${summaryRow("Antes e depois", published(data.results, "Nenhum"), "results", data.results.length ? "Editar" : "Cadastrar")}
      ${summaryRow("Depoimentos", published(data.testimonials, "Nenhum"), "testimonials", data.testimonials.length ? "Editar" : "Cadastrar")}
      ${summaryRow("Perguntas", published(data.faq, "Nenhuma"), "faq", "Editar")}
      ${summaryRow("Telefone", data.settings.phone || "Sem telefone", "settings", "Editar")}
    </ul>`;
}
