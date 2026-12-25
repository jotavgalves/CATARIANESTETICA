import { escapeHtml } from "../../lib/html";
import type { FaqRecord, ProcedureRecord, ResultRecord, TestimonialRecord } from "../../lib/types";
import { checkbox, fieldGroup, pageHeading, photoField, saveBar, selectInput, textArea, textInput } from "../fields";
import { NEW_RECORD, type AdminViewState } from "../view-state";
import { emptyState, recordList, type RecordRow } from "./record-list";

const consentLabel = "Tenho a autorização por escrito desta pessoa";
const consentHelp = "Sem a autorização, o painel não publica.";

function formStart(kind: string, id: string | undefined): string {
  return `<form data-form="${kind}"><input type="hidden" name="id" value="${escapeHtml(id)}">`;
}

function newButton(label: string): string {
  return `<button class="button button-primary" type="button" data-edit-id="${NEW_RECORD}">${escapeHtml(label)}</button>`;
}

function procedureChoices(procedures: ProcedureRecord[]): Array<{ value: string; label: string }> {
  return [{ value: "", label: "Nenhum" }, ...procedures.map((item) => ({ value: item.id, label: item.name }))];
}

function procedureForm(item?: ProcedureRecord): string {
  const isBody = /^corp/i.test(item?.category ?? "");
  return `
    ${pageHeading(item?.name ?? "Tratamento novo")}
    ${formStart("procedure", item?.id)}
      <input type="hidden" name="slug" value="${escapeHtml(item?.slug)}">
      <div class="form-grid">
        ${checkbox("is_published", "Mostrar no site", item?.is_published ?? true)}
        ${textInput("name", "Nome", item?.name, { required: true, half: true })}
        ${selectInput("category", "Onde aparece", isBody ? "Corporal" : "Facial", [{ value: "Facial", label: "Tratamentos para o rosto" }, { value: "Corporal", label: "Tratamentos para o corpo" }], { half: true })}
        ${textArea("short_description", "Descrição", item?.short_description, { rows: 3 })}
        ${photoField("image_url", "Foto", item?.image_url, "procedure_card")}
        ${textInput("duration", "Duração", item?.duration, { half: true, help: "Só aparece no site quando preenchida." })}
        ${textInput("session_estimate", "Sessões", item?.session_estimate, { half: true, help: "Só aparece no site quando preenchida." })}
        ${textArea("whatsapp_message", "Mensagem do WhatsApp", item?.whatsapp_message, { rows: 2, help: "Já vem escrita quando a cliente toca no link deste tratamento." })}
      </div>
      ${saveBar("Salvar tratamento")}
    </form>`;
}

function resultForm(procedures: ProcedureRecord[], item?: ResultRecord): string {
  return `
    ${pageHeading(item?.title ?? "Antes e depois novo", "Use a mesma distância e a mesma luz nas duas fotos.")}
    ${formStart("result", item?.id)}
      <div class="form-grid">
        ${textInput("title", "Título", item?.title, { required: true })}
        ${photoField("before_image_url", "Foto de antes", item?.before_image_url, "result_before")}
        ${photoField("after_image_url", "Foto de depois", item?.after_image_url, "result_after")}
        ${textArea("summary", "O que foi feito", item?.summary, { rows: 3 })}
        ${selectInput("procedure_id", "Tratamento", item?.procedure_id, procedureChoices(procedures), { half: true })}
        ${textInput("body_area", "Região tratada", item?.body_area, { half: true })}
        ${textInput("sessions", "Quantidade de sessões", item?.sessions, { half: true })}
        ${textInput("treatment_period", "Período", item?.treatment_period, { half: true })}
      </div>
      ${fieldGroup("Relato", `
        ${textArea("testimonial_text", "O que a pessoa disse", item?.testimonial_text, { rows: 3 })}
        ${textInput("client_display_name", "Nome ou iniciais", item?.client_display_name, { half: true })}`, "Opcional.")}
      ${fieldGroup("Publicação", `
        ${checkbox("consent_confirmed", consentLabel, item?.consent_confirmed ?? false, consentHelp)}
        ${checkbox("is_published", "Mostrar no site", item?.is_published ?? false)}`)}
      ${saveBar("Salvar antes e depois")}
    </form>`;
}

function testimonialForm(procedures: ProcedureRecord[], item?: TestimonialRecord): string {
  return `
    ${pageHeading(item?.client_display_name ?? "Depoimento novo", "Copie as palavras da pessoa, sem reescrever.")}
    ${formStart("testimonial", item?.id)}
      <div class="form-grid">
        ${textArea("testimonial_text", "Depoimento", item?.testimonial_text, { required: true })}
        ${textInput("client_display_name", "Nome ou iniciais", item?.client_display_name, { required: true, half: true })}
        ${selectInput("procedure_id", "Tratamento", item?.procedure_id, procedureChoices(procedures), { half: true })}
        ${photoField("photo_url", "Foto da pessoa", item?.photo_url, "testimonial_photo", { removable: true })}
        ${textInput("source_name", "De onde veio", item?.source_name, { half: true, placeholder: "Google" })}
        ${textInput("source_url", "Link do depoimento", item?.source_url, { type: "url", half: true })}
      </div>
      ${fieldGroup("Publicação", `
        ${checkbox("consent_confirmed", consentLabel, item?.consent_confirmed ?? false, consentHelp)}
        ${checkbox("is_published", "Mostrar no site", item?.is_published ?? false)}`)}
      ${saveBar("Salvar depoimento")}
    </form>`;
}

function faqForm(item?: FaqRecord): string {
  return `
    ${pageHeading(item ? "Editar pergunta" : "Pergunta nova")}
    ${formStart("faq", item?.id)}
      <div class="form-grid">
        ${checkbox("is_published", "Mostrar no site", item?.is_published ?? true)}
        ${textInput("question", "Pergunta", item?.question, { required: true })}
        ${textArea("answer", "Resposta", item?.answer, { required: true })}
      </div>
      ${saveBar("Salvar pergunta")}
    </form>`;
}

interface RecordView<T extends { id: string }> {
  type: string;
  items: T[];
  editingId: string | null;
  title: string;
  text: string;
  newLabel: string;
  empty: string;
  form: (item?: T) => string;
  row: (item: T) => Omit<RecordRow, "id">;
}

function renderRecords<T extends { id: string }>(view: RecordView<T>): string {
  if (view.editingId) return view.form(view.items.find((item) => item.id === view.editingId));
  const rows = view.items.map((item) => ({ id: item.id, ...view.row(item) }));
  return `
    ${pageHeading(view.title, view.text, newButton(view.newLabel))}
    ${rows.length ? recordList(rows, view.type) : emptyState(view.empty, "O que for publicado aparece aqui e no site.")}`;
}

export function renderProcedures({ data, editingId }: AdminViewState): string {
  return renderRecords({
    type: "procedure",
    items: data.procedures,
    editingId,
    title: "Tratamentos",
    text: "O site separa rosto e corpo. As setas mudam a ordem.",
    newLabel: "Novo tratamento",
    empty: "Nenhum tratamento cadastrado",
    form: procedureForm,
    row: (item) => ({ title: item.name, image: item.image_url, isVisible: item.is_published, detail: /^corp/i.test(item.category) ? "corpo" : "rosto" }),
  });
}

export function renderResults({ data, editingId }: AdminViewState): string {
  return renderRecords({
    type: "result",
    items: data.results,
    editingId,
    title: "Antes e depois",
    text: "A seção só aparece no site quando existe pelo menos um publicado.",
    newLabel: "Novo antes e depois",
    empty: "Nenhum antes e depois cadastrado",
    form: (item) => resultForm(data.procedures, item),
    row: (item) => ({ title: item.title, image: item.after_image_url, isVisible: item.is_published }),
  });
}

export function renderTestimonials({ data, editingId }: AdminViewState): string {
  return renderRecords({
    type: "testimonial",
    items: data.testimonials,
    editingId,
    title: "Depoimentos",
    text: "A seção só aparece no site quando existe pelo menos um publicado.",
    newLabel: "Novo depoimento",
    empty: "Nenhum depoimento cadastrado",
    form: (item) => testimonialForm(data.procedures, item),
    row: (item) => ({ title: item.client_display_name, image: item.photo_url, isVisible: item.is_published }),
  });
}

export function renderFaq({ data, editingId }: AdminViewState): string {
  return renderRecords({
    type: "faq",
    items: data.faq,
    editingId,
    title: "Perguntas",
    text: "Dúvidas que a cliente tem antes de marcar.",
    newLabel: "Nova pergunta",
    empty: "Nenhuma pergunta cadastrada",
    form: faqForm,
    row: (item) => ({ title: item.question, isVisible: item.is_published }),
  });
}
