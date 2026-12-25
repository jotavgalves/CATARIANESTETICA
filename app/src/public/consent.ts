import type { ConsentState } from "../lib/types";

const storageKey = "cq-consent-v1";

export function readConsent(): ConsentState | null {
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

export function writeConsent(input: Pick<ConsentState, "analytics" | "marketing">): ConsentState {
  const value: ConsentState = {
    necessary: true,
    analytics: input.analytics,
    marketing: input.marketing,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(storageKey, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent<ConsentState>("cq:consent", { detail: value }));
  return value;
}

export function renderConsentBanner(root: HTMLElement, onDecision: (state: ConsentState) => void): void {
  if (readConsent()) return;
  root.innerHTML = `
    <aside class="consent-banner" aria-label="Preferências de privacidade">
      <h2>Podemos medir sua visita?</h2>
      <p>A medição mostra o que funciona no site. Com a sua autorização, ela também ajuda nos anúncios da clínica.</p>
      <div class="consent-actions">
        <button class="button button-wine" type="button" data-consent="all">Aceitar</button>
        <button class="button" type="button" data-consent="analytics">Só medir o site</button>
        <button class="button" type="button" data-consent="necessary">Recusar</button>
      </div>
    </aside>`;

  root.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const choice = target.dataset.consent;
    if (!choice) return;
    const state = writeConsent({
      analytics: choice === "all" || choice === "analytics",
      marketing: choice === "all",
    });
    root.replaceChildren();
    onDecision(state);
  }, { once: true });
}
