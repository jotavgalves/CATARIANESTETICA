import type { AdminData } from "../lib/types";

export interface RecordChange {
  table: "cq_sections" | "cq_procedures" | "cq_faq_items";
  id: string;
  payload: Record<string, unknown>;
}

export interface EditionChanges {
  records: RecordChange[];
  settings: Record<string, unknown>;
}

function changedFields(before: object, after: object): Record<string, unknown> {
  const stored = before as Record<string, unknown>;
  return Object.fromEntries(Object.entries(after).filter(([key, value]) => JSON.stringify(stored[key]) !== JSON.stringify(value)));
}

/** O que falta gravar para o banco ficar igual ao que o site já mostra. */
export function editionChanges(before: AdminData, after: AdminData): EditionChanges {
  const compare = (table: RecordChange["table"], stored: Array<{ id: string }>, current: Array<{ id: string }>): RecordChange[] =>
    current.flatMap((item, index) => {
      const payload = changedFields(stored[index] ?? {}, item);
      return Object.keys(payload).length ? [{ table, id: item.id, payload }] : [];
    });
  return {
    records: [
      ...compare("cq_sections", before.sections, after.sections),
      ...compare("cq_procedures", before.procedures, after.procedures),
      ...compare("cq_faq_items", before.faq, after.faq),
    ],
    settings: changedFields(before.settings, after.settings),
  };
}
