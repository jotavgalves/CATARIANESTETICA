import { applyEdition, isEditionStored } from "../lib/edition";
import { edition } from "../lib/edition-2026-12";
import type { AdminData, JsonObject } from "../lib/types";
import {
  authErrorMessage,
  consumeAuthUrlNotice,
  currentSession,
  recoveryMinutesRemaining,
  requestPasswordReset,
  signInWithPassword,
  signOut,
  subscribeToAuth,
  updatePassword,
} from "./auth-controller";
import { editionChanges } from "./edition-store";
import { AdminError, formatAdminError, normalizeAdminError, reportAdminError } from "./errors";
import { createMediaController } from "./media-controller";
import { moveRecord, nextOrder, type OrderedRecord } from "./ordering";
import { renderAdmin } from "./render";
import {
  deleteRecord,
  loadAdminData,
  loadMembership,
  saveEdition,
  saveSection,
  saveSettings,
  saveTracking,
  saveTrackingSecrets,
  upsertRecord,
  type EditableTable,
  type Membership,
} from "./repository";
import { serializeSectionContent } from "./section-content";
import { handleSectionEditorClick } from "./section-controller";
import { NEW_RECORD, type AdminTab, type AdminViewState, type LoginViewState } from "./view-state";
import { renderLogin } from "./views/login";

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required element not found: ${selector}`);
  return element;
}

const root = requiredElement<HTMLElement>("#admin-root");
let state: AdminViewState | null = null;
let authenticatedInitialization: Promise<void> | null = null;
let loginState: LoginViewState = {
  message: "",
  isError: false,
  email: "",
  recoveryMinutes: recoveryMinutesRemaining(),
};

const editableTable: Record<string, EditableTable> = {
  section: "cq_sections",
  procedure: "cq_procedures",
  result: "cq_results",
  testimonial: "cq_testimonials",
  faq: "cq_faq_items",
};

function render(): void {
  root.innerHTML = state ? renderAdmin(state) : renderLogin(loginState);
  root.querySelector("[data-tab][aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}

/** Troca de tela dentro do painel: volta ao topo e põe o foco no título novo. */
function openView(tab: AdminTab, editingId: string | null): void {
  if (!state) return;
  Object.assign(state, { tab, editingId, message: "" });
  render();
  window.scrollTo(0, 0);
  root.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

function value(form: FormData, key: string): string {
  const current = form.get(key);
  return typeof current === "string" ? current.trim() : "";
}

function checked(form: HTMLFormElement, key: string): boolean {
  return form.querySelector<HTMLInputElement>(`[name="${key}"]`)?.checked ?? false;
}

/** Só os campos que existem no formulário: o que o painel não mostra continua como está no banco. */
function presentValues(form: FormData, keys: string[]): Record<string, string> {
  return Object.fromEntries(keys.filter((key) => form.has(key)).map((key) => [key, value(form, key)]));
}

function slugify(valueToConvert: string): string {
  return valueToConvert
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loginErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : "";
  if (/^(Informe|Use uma senha|As senhas)/.test(raw)) return raw;
  return authErrorMessage(error);
}

function setLoginMessage(message: string, isError: boolean, email = loginState.email): void {
  loginState = {
    message,
    isError,
    email,
    recoveryMinutes: recoveryMinutesRemaining(),
  };
  render();
}

function setMessage(message: string, isError = false): void {
  if (!state) return;
  state.message = message;
  state.isError = isError;
  const status = root.querySelector<HTMLElement>("[data-admin-status]");
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
  status.classList.toggle("is-error", isError);
}

function clearFormErrors(form: HTMLFormElement): void {
  form.querySelectorAll<HTMLElement>(".field.has-error").forEach((field) => field.classList.remove("has-error"));
  form.querySelectorAll<HTMLElement>("[data-field-error]").forEach((message) => message.remove());
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[aria-invalid='true']")
    .forEach((field) => field.removeAttribute("aria-invalid"));
}

function applyFieldError(form: HTMLFormElement, error: AdminError): void {
  if (!error.field) return;
  const control = form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${error.field}"]`);
  if (!control) return;
  control.setAttribute("aria-invalid", "true");
  const field = control.closest<HTMLElement>(".field");
  field?.classList.add("has-error");
  const message = document.createElement("small");
  message.dataset.fieldError = "true";
  message.className = "field-error";
  message.textContent = error.message;
  field?.append(message);
  control.focus({ preventScroll: false });
}

function setFormBusy(form: HTMLFormElement, busy: boolean): void {
  const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!submitButton) return;
  if (busy) {
    submitButton.dataset.originalLabel = submitButton.textContent ?? "Salvar";
    submitButton.textContent = form.dataset.form === "media" ? "Preparando a foto" : "Salvando";
    submitButton.disabled = true;
    form.setAttribute("aria-busy", "true");
    return;
  }
  submitButton.textContent = submitButton.dataset.originalLabel ?? submitButton.textContent;
  submitButton.disabled = false;
  form.removeAttribute("aria-busy");
}

function normalizeOperationError(context: string, error: unknown): AdminError {
  const fallbackByContext: Record<string, { code: string; message: string }> = {
    settings: { code: "CMS_SETTINGS_SAVE_FAILED", message: "Não foi possível salvar as configurações." },
    hero: { code: "CMS_HERO_SAVE_FAILED", message: "Não foi possível salvar a primeira tela." },
    section: { code: "CMS_SECTION_SAVE_FAILED", message: "Não foi possível salvar esta seção." },
    procedure: { code: "CMS_PROCEDURE_SAVE_FAILED", message: "Não foi possível salvar o procedimento." },
    result: { code: "CMS_RESULT_SAVE_FAILED", message: "Não foi possível salvar o resultado." },
    testimonial: { code: "CMS_TESTIMONIAL_SAVE_FAILED", message: "Não foi possível salvar o depoimento." },
    faq: { code: "CMS_FAQ_SAVE_FAILED", message: "Não foi possível salvar a pergunta." },
    tracking: { code: "CMS_TRACKING_SAVE_FAILED", message: "Não foi possível salvar o rastreamento." },
    "tracking-secrets": { code: "CMS_TRACKING_SECRET_FAILED", message: "Não foi possível salvar as credenciais." },
    media: { code: "MEDIA_UPLOAD_FAILED", message: "Não foi possível enviar a mídia." },
    order: { code: "CMS_ORDER_SAVE_FAILED", message: "Não foi possível mudar a ordem." },
    delete: { code: "CMS_DELETE_FAILED", message: "Não foi possível excluir o item." },
    initialization: { code: "CMS_INITIALIZATION_FAILED", message: "Não foi possível carregar o painel." },
  };
  const fallback = fallbackByContext[context] ?? {
    code: "ADMIN_OPERATION_FAILED",
    message: "Não foi possível concluir esta operação.",
  };
  const normalized = normalizeAdminError(error, fallback);
  reportAdminError(context, error, normalized);
  return normalized;
}

function handleAdminFailure(context: string, error: unknown, form?: HTMLFormElement): void {
  const normalized = normalizeOperationError(context, error);
  if (form) applyFieldError(form, normalized);
  setMessage(formatAdminError(normalized), true);
}

function withEdition(stored: AdminData): Pick<AdminViewState, "data" | "storedData"> {
  return { data: applyEdition(stored, edition), storedData: isEditionStored(stored, edition) ? null : stored };
}

/** Antes da primeira alteração, o banco recebe os textos que o site já mostra. */
async function storeEdition(): Promise<void> {
  if (!state?.storedData) return;
  await saveEdition(state.membership.siteId, editionChanges(state.storedData, state.data));
  state.storedData = null;
}

async function reloadData(message = ""): Promise<void> {
  if (!state) return;
  Object.assign(state, withEdition(await loadAdminData(state.membership)));
  state.message = message;
  state.isError = false;
  state.editingId = null;
  render();
  window.scrollTo(0, 0);
}

const mediaController = createMediaController({
  getState: () => state,
  render,
  setMessage,
  reloadData,
});

function initializeAuthenticatedOnce(): Promise<void> {
  if (state) return Promise.resolve();
  if (authenticatedInitialization) return authenticatedInitialization;

  authenticatedInitialization = (async () => {
    const membership: Membership = await loadMembership();
    const data: AdminData = await loadAdminData(membership);
    state = {
      membership,
      ...withEdition(data),
      tab: "dashboard",
      editingId: null,
      mediaFilter: "active",
      message: "",
      isError: false,
    };
    render();
  })().finally(() => {
    authenticatedInitialization = null;
  });

  return authenticatedInitialization;
}

async function initialize(): Promise<void> {
  const notice = consumeAuthUrlNotice();
  if (notice) {
    loginState = {
      message: notice.message,
      isError: notice.isError,
      email: "",
      recoveryMinutes: recoveryMinutesRemaining(),
    };
  }

  const session = await currentSession();
  if (session) {
    await initializeAuthenticatedOnce();
    return;
  }
  render();
}

async function submitLogin(form: HTMLFormElement): Promise<void> {
  const data = new FormData(form);
  const email = value(data, "email");
  const password = String(data.get("password") ?? "");
  if (!email || !password) throw new Error("Informe o e-mail e a senha.");
  setLoginMessage("Validando acesso…", false, email);
  await signInWithPassword(email, password);
  await initializeAuthenticatedOnce();
}

async function submitPasswordRecovery(): Promise<void> {
  const emailInput = root.querySelector<HTMLInputElement>('input[name="email"]');
  const email = emailInput?.value.trim() ?? "";
  if (!email) throw new Error("Informe o e-mail antes de solicitar a recuperação.");
  const remaining = recoveryMinutesRemaining();
  if (remaining > 0) {
    setLoginMessage(`Um e-mail já foi solicitado. Aguarde ${remaining} minuto${remaining === 1 ? "" : "s"}.`, true, email);
    return;
  }
  setLoginMessage("Enviando recuperação de senha…", false, email);
  await requestPasswordReset(email);
  setLoginMessage("E-mail enviado. Use o link recebido para definir uma nova senha.", false, email);
}

async function submitPasswordChange(form: HTMLFormElement): Promise<void> {
  const data = new FormData(form);
  const password = String(data.get("new_password") ?? "");
  const confirmation = String(data.get("confirm_password") ?? "");
  if (password.length < 10) throw new Error("Use uma senha com pelo menos 10 caracteres.");
  if (password !== confirmation) throw new Error("As senhas não são iguais.");
  await updatePassword(password);
  form.reset();
  setMessage("Senha trocada.");
}

async function submitSettings(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const keys = [
    "professional_name", "logo_url", "favicon_url", "whatsapp", "phone",
    "email", "instagram_url", "address_line", "city", "state", "maps_url", "opening_hours",
    "seo_title", "seo_description", "footer_text",
  ];
  await saveSettings(state.membership.siteId, presentValues(data, keys));
  await reloadData("Contato e dados salvos.");
}

async function submitHero(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const current = state.data.settings.hero;
  const hero: JsonObject = {
    ...current,
    ...presentValues(data, [
      "title", "subtitle", "primary_cta", "image_url", "cutout_url", "mobile_image_url",
      "share_image_url", "footer_title", "footer_note",
    ]),
  };
  if (hero.image_url !== current.image_url) {
    if (hero.cutout_url === current.cutout_url) hero.cutout_url = "";
    if (hero.mobile_image_url === current.mobile_image_url) hero.mobile_image_url = "";
  }
  await saveSettings(state.membership.siteId, { hero });
  await reloadData("Abertura salva.");
}

async function submitSection(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const sectionKey = value(data, "section_key");
  const id = value(data, "id");
  const current = state.data.sections.find((section) => section.id === id);
  await saveSection(state.membership.siteId, id, {
    ...presentValues(data, ["title", "subtitle"]),
    content: { ...current?.content, ...serializeSectionContent(sectionKey, form) },
    is_enabled: checked(form, "is_enabled"),
  });
  await reloadData("Seção salva.");
}

/** Registro novo entra no fim da lista. */
function newRecordOrder(form: FormData, items: OrderedRecord[]): Partial<OrderedRecord> {
  return value(form, "id") ? {} : { sort_order: nextOrder(items) };
}

async function submitProcedure(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const name = value(data, "name");
  const slug = value(data, "slug") || slugify(name);
  if (!slug) throw new AdminError("Escreva o nome do tratamento.", "CMS_PROCEDURE_SLUG_EMPTY", "name");
  await upsertRecord("cq_procedures", state.membership.siteId, {
    name,
    slug,
    category: value(data, "category"),
    image_url: value(data, "image_url"),
    short_description: value(data, "short_description"),
    duration: value(data, "duration"),
    session_estimate: value(data, "session_estimate"),
    whatsapp_message: value(data, "whatsapp_message"),
    is_published: checked(form, "is_published"),
    ...newRecordOrder(data, state.data.procedures),
  }, value(data, "id") || undefined);
  await reloadData("Tratamento salvo.");
}

async function submitResult(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const isPublished = checked(form, "is_published");
  const hasConsent = checked(form, "consent_confirmed");
  if (isPublished && !hasConsent) throw new AdminError("Confirme a autorização para mostrar no site.", "CONTENT_CONSENT_REQUIRED", "consent_confirmed");
  for (const [key, label] of [["before_image_url", "antes"], ["after_image_url", "depois"]] as const) {
    if (!value(data, key)) throw new AdminError(`Escolha a foto de ${label}.`, "CMS_RESULT_PHOTO_REQUIRED", key);
  }
  await upsertRecord("cq_results", state.membership.siteId, {
    title: value(data, "title"),
    summary: value(data, "summary"),
    procedure_id: value(data, "procedure_id") || null,
    body_area: value(data, "body_area"),
    before_image_url: value(data, "before_image_url"),
    after_image_url: value(data, "after_image_url"),
    sessions: value(data, "sessions"),
    treatment_period: value(data, "treatment_period"),
    testimonial_text: value(data, "testimonial_text"),
    client_display_name: value(data, "client_display_name"),
    consent_confirmed: hasConsent,
    is_published: isPublished,
    ...newRecordOrder(data, state.data.results),
  }, value(data, "id") || undefined);
  await reloadData("Antes e depois salvo.");
}

async function submitTestimonial(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const isPublished = checked(form, "is_published");
  const hasConsent = checked(form, "consent_confirmed");
  if (isPublished && !hasConsent) throw new AdminError("Confirme a autorização para mostrar no site.", "CONTENT_CONSENT_REQUIRED", "consent_confirmed");
  await upsertRecord("cq_testimonials", state.membership.siteId, {
    client_display_name: value(data, "client_display_name"),
    procedure_id: value(data, "procedure_id") || null,
    photo_url: value(data, "photo_url"),
    testimonial_text: value(data, "testimonial_text"),
    source_name: value(data, "source_name"),
    source_url: value(data, "source_url"),
    consent_confirmed: hasConsent,
    is_published: isPublished,
    ...newRecordOrder(data, state.data.testimonials),
  }, value(data, "id") || undefined);
  await reloadData("Depoimento salvo.");
}

async function submitFaq(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  await upsertRecord("cq_faq_items", state.membership.siteId, {
    question: value(data, "question"),
    answer: value(data, "answer"),
    is_published: checked(form, "is_published"),
    ...newRecordOrder(data, state.data.faq),
  }, value(data, "id") || undefined);
  await reloadData("Pergunta salva.");
}

async function submitTracking(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  await saveTracking(state.membership.siteId, {
    meta_pixel_id: value(data, "meta_pixel_id"),
    meta_browser_enabled: checked(form, "meta_browser_enabled"),
    meta_server_enabled: checked(form, "meta_server_enabled"),
    ga4_measurement_id: value(data, "ga4_measurement_id"),
    ga4_browser_enabled: checked(form, "ga4_browser_enabled"),
    ga4_server_enabled: checked(form, "ga4_server_enabled"),
    google_ads_conversion_id: value(data, "google_ads_conversion_id"),
    google_ads_conversion_label: value(data, "google_ads_conversion_label"),
    google_ads_browser_enabled: checked(form, "google_ads_browser_enabled"),
    google_ads_server_enabled: checked(form, "google_ads_server_enabled"),
  });
  await reloadData("Medição salva.");
}

async function submitTrackingSecrets(form: HTMLFormElement): Promise<void> {
  if (!state) return;
  const data = new FormData(form);
  const keys = [
    "metaAccessToken", "metaApiVersion", "ga4ApiSecret", "googleDataManagerEndpoint",
    "googleOAuthAccessToken", "googleOperatingAccountId", "googleLoginAccountId", "googleConversionActionId",
  ];
  const secrets: Record<string, string> = {};
  for (const key of keys) {
    const current = value(data, key);
    if (current) secrets[key] = current;
  }
  if (Object.keys(secrets).length === 0) throw new Error("Preencha pelo menos uma chave.");
  await saveTrackingSecrets(state.membership.siteId, secrets);
  setMessage("Chaves salvas.");
}

const editsContent = new Set(["settings", "hero", "section", "procedure", "result", "testimonial", "faq"]);

async function handleMove(button: HTMLElement): Promise<void> {
  if (!state) return;
  const { move, moveId, moveType } = button.dataset;
  const table = editableTable[moveType ?? ""];
  const { data, membership } = state;
  const lists: Record<EditableTable, OrderedRecord[]> = {
    cq_sections: data.sections,
    cq_procedures: data.procedures,
    cq_results: data.results,
    cq_testimonials: data.testimonials,
    cq_faq_items: data.faq,
  };
  if (!table || !moveId) return;
  await storeEdition();
  const changes = moveRecord(lists[table], moveId, move === "up" ? "up" : "down");
  await Promise.all(changes.map(({ id, sort_order }) => upsertRecord(table, membership.siteId, { sort_order }, id)));
  const { scrollY } = window;
  await reloadData("Ordem salva.");
  window.scrollTo(0, scrollY);
  root.querySelector<HTMLElement>(`[data-move-id="${moveId}"][data-move="${move}"]`)?.focus({ preventScroll: true });
}

async function handleSubmit(form: HTMLFormElement): Promise<void> {
  const kind = form.dataset.form ?? "";
  if (editsContent.has(kind)) await storeEdition();
  if (kind === "login") return submitLogin(form);
  if (kind === "password") return submitPasswordChange(form);
  if (kind === "settings") return submitSettings(form);
  if (kind === "hero") return submitHero(form);
  if (kind === "section") return submitSection(form);
  if (kind === "procedure") return submitProcedure(form);
  if (kind === "result") return submitResult(form);
  if (kind === "testimonial") return submitTestimonial(form);
  if (kind === "faq") return submitFaq(form);
  if (kind === "tracking") return submitTracking(form);
  if (kind === "tracking-secrets") return submitTrackingSecrets(form);
  if (kind === "media") return mediaController.submitLibraryForm(form);
}

root.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  clearFormErrors(form);
  setFormBusy(form, true);
  void handleSubmit(form)
    .catch((error: unknown) => {
      if (state) handleAdminFailure(form.dataset.form ?? "operation", error, form);
      else setLoginMessage(loginErrorMessage(error), true, value(new FormData(form), "email"));
    })
    .finally(() => setFormBusy(form, false));
});

root.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.dataset.uploadTarget) return;
  void mediaController.handleUploadInput(input)
    .catch((error: unknown) => mediaController.showInputFailure(input, error));
});

root.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (target.closest("[data-auth-recovery]")) {
    void submitPasswordRecovery().catch((error: unknown) => {
      const email = root.querySelector<HTMLInputElement>('input[name="email"]')?.value.trim() ?? "";
      setLoginMessage(loginErrorMessage(error), true, email);
    });
    return;
  }

  const tabButton = target.closest<HTMLButtonElement>("[data-tab]");
  if (tabButton) {
    openView(tabButton.dataset.tab as AdminTab, null);
    return;
  }

  if (target.closest("[data-store-edition]")) {
    void storeEdition()
      .then(() => reloadData("Textos e fotos gravados."))
      .catch((error: unknown) => handleAdminFailure("settings", error));
    return;
  }

  const moveButton = target.closest<HTMLElement>("[data-move]");
  if (moveButton) {
    void handleMove(moveButton).catch((error: unknown) => handleAdminFailure("order", error));
    return;
  }

  if (handleSectionEditorClick(target)) return;
  if (mediaController.handleClick(target)) return;

  if (target.closest("[data-sign-out]")) {
    void signOut().then(() => {
      state = null;
      loginState = {
        message: "",
        isError: false,
        email: "",
        recoveryMinutes: recoveryMinutesRemaining(),
      };
      render();
    });
    return;
  }

  if (target.closest("[data-cancel-edit]") && state) {
    openView(state.tab, null);
    return;
  }

  const editButton = target.closest<HTMLElement>("[data-edit-id]");
  if (editButton && state) {
    openView(state.tab, editButton.dataset.editId ?? NEW_RECORD);
    return;
  }

  const deleteButton = target.closest<HTMLElement>("[data-delete-id]");
  if (deleteButton && state) {
    const table = editableTable[deleteButton.dataset.deleteType ?? ""];
    const id = deleteButton.dataset.deleteId;
    if (!table || !id || !window.confirm("Excluir? Não dá para desfazer.")) return;
    const { siteId } = state.membership;
    void storeEdition()
      .then(() => deleteRecord(table, siteId, id))
      .then(() => reloadData("Excluído."))
      .catch((error: unknown) => handleAdminFailure("delete", error));
  }
});

subscribeToAuth((event, session) => {
  if (event === "SIGNED_IN" && session && !state) {
    void initializeAuthenticatedOnce().catch((error: unknown) => {
      const normalized = normalizeOperationError("initialization", error);
      setLoginMessage(formatAdminError(normalized), true);
    });
  }
  if (event === "SIGNED_OUT") {
    state = null;
    render();
  }
});

void initialize().catch((error: unknown) => {
  const normalized = normalizeOperationError("initialization", error);
  setLoginMessage(formatAdminError(normalized), true);
});
