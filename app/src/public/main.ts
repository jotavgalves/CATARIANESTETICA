import { getSiteIdentifier, runtimeConfig } from "../lib/config";
import { applyEdition } from "../lib/edition";
import { edition } from "../lib/edition-2026-12";
import { supabase } from "../lib/supabase";
import type { ConsentState, PublicSitePayload } from "../lib/types";
import { AnalyticsService } from "./analytics";
import { readConsent, renderConsentBanner } from "./consent";
import { initializeMenu } from "./menu";
import { renderPublicSite } from "./render";
import { initializeReveal } from "./reveal";

declare global {
  interface Window { __cqPublicAppInitialized?: boolean; }
}

const defaultConsent: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  updatedAt: new Date().toISOString(),
};

/** A função do Cloudflare já entrega a página montada e deixa os dados neste elemento. */
function embeddedData(): PublicSitePayload | null {
  const source = document.querySelector("#cq-data")?.textContent;
  return source ? JSON.parse(source) as PublicSitePayload : null;
}

async function fetchSite(identifier: string): Promise<PublicSitePayload | null> {
  const { data, error } = await supabase.rpc("cq_get_public_site", { p_identifier: identifier });
  if (error) throw error;
  return data as PublicSitePayload | null;
}

/** Só roda quando a página chega sem montar: banco fora do ar no servidor ou desenvolvimento local. */
async function renderInBrowser(root: HTMLElement): Promise<PublicSitePayload> {
  const data = await fetchSite(getSiteIdentifier()) ?? await fetchSite(runtimeConfig.defaultSiteIdentifier);
  if (!data) throw new Error("Site não encontrado para este domínio.");
  const site = applyEdition(data, edition);
  document.title = site.settings.seo_title || site.site.name;
  root.innerHTML = renderPublicSite(site);
  return site;
}

function protectImages(): void {
  const isImage = (target: EventTarget | null): boolean => target instanceof Element && Boolean(target.closest("img"));
  document.addEventListener("contextmenu", (event) => { if (isImage(event.target)) event.preventDefault(); });
  document.addEventListener("dragstart", (event) => { if (isImage(event.target)) event.preventDefault(); });
}

function trackInteractions(analytics: AnalyticsService): void {
  document.addEventListener("click", (event) => {
    const tracked = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
    if (!tracked?.dataset.track) return;
    const { placement, procedureId, procedureName } = tracked.dataset;
    void analytics.track(tracked.dataset.track as Parameters<AnalyticsService["track"]>[0], {
      ...(placement && { placement }),
      ...(procedureId && { procedureId }),
      ...(procedureName && { procedureName }),
    });
  });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const resultId = (entry.target as HTMLElement).dataset.resultId;
      void analytics.track("view_result", resultId ? { resultId } : {});
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.65 });
  document.querySelectorAll("[data-result-id]").forEach((item) => observer.observe(item));
}

async function initializeAnalytics(data: PublicSitePayload, consentRoot: HTMLElement): Promise<void> {
  const consent = readConsent();
  const analytics = new AnalyticsService(getSiteIdentifier(), data.tracking, consent ?? defaultConsent);
  await analytics.initialize();
  trackInteractions(analytics);
  if (consent) {
    await analytics.track("page_view");
    return;
  }
  renderConsentBanner(consentRoot, (next) => {
    void analytics.updateConsent(next).then(() => analytics.track("page_view"));
  });
}

async function start(): Promise<void> {
  if (window.__cqPublicAppInitialized) throw new Error("Public application initialized more than once.");
  window.__cqPublicAppInitialized = true;

  const root = document.querySelector<HTMLElement>("#site-root");
  const consentRoot = document.querySelector<HTMLElement>("#consent-root");
  if (!root || !consentRoot) throw new Error("Application roots are missing.");

  try {
    const data = embeddedData() ?? await renderInBrowser(root);
    initializeMenu();
    initializeReveal();
    protectImages();
    await initializeAnalytics(data, consentRoot);
  } catch {
    if (root.querySelector("main")) return;
    root.innerHTML = '<main class="error-state"><h1>O site não carregou</h1><p>Atualize a página ou chame a clínica pelo WhatsApp.</p><a class="button button-wine" href="https://wa.me/5581989844806">(81) 98984-4806</a></main>';
  }
}

void start();
