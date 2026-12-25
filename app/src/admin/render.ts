import { escapeHtml } from "../lib/html";
import type { AdminTab, AdminViewState } from "./view-state";
import { renderContent } from "./views/content";
import { renderDashboard } from "./views/dashboard";
import { renderMedia } from "./views/media";
import { renderFaq, renderProcedures, renderResults, renderTestimonials } from "./views/records";
import { renderSettings } from "./views/settings";
import { renderTracking } from "./views/tracking";

const tabs: Record<AdminTab, { label: string; render: (state: AdminViewState) => string }> = {
  dashboard: { label: "Início", render: renderDashboard },
  content: { label: "Textos e seções", render: renderContent },
  procedures: { label: "Tratamentos", render: renderProcedures },
  results: { label: "Antes e depois", render: renderResults },
  testimonials: { label: "Depoimentos", render: renderTestimonials },
  faq: { label: "Perguntas", render: renderFaq },
  settings: { label: "Contato e dados", render: renderSettings },
  media: { label: "Fotos", render: renderMedia },
  tracking: { label: "Medição", render: renderTracking },
};

export function renderAdmin(state: AdminViewState): string {
  const navigation = Object.entries(tabs)
    .map(([key, tab]) => `<button type="button" data-tab="${key}"${state.tab === key ? ' aria-current="page"' : ""}>${tab.label}</button>`)
    .join("");
  return `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <p class="admin-brand"><img src="/assets/marca-nude.svg" alt="">${escapeHtml(state.data.settings.professional_name || state.membership.site.name)}</p>
        <nav class="admin-nav" aria-label="Painel">${navigation}</nav>
        <div class="admin-links"><a href="/" target="_blank" rel="noopener">Ver o site</a><button type="button" data-sign-out>Sair</button></div>
      </aside>
      <main class="admin-main">${tabs[state.tab].render(state)}</main>
      <p class="toast${state.isError ? " is-error" : ""}" role="status" data-admin-status${state.message ? "" : " hidden"}>${escapeHtml(state.message)}</p>
    </div>`;
}
