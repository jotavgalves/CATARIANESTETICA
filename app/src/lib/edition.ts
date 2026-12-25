import type { JsonObject, PublicSitePayload } from "./types";

/** Par [valor antigo, valor novo]. A troca só vale enquanto o banco guarda o valor antigo. */
export type Replacements = Record<string, [unknown, unknown]>;

export interface EditionPlan {
  id: string;
  settings: Replacements;
  hero: Replacements;
  sections: Record<string, { fields: Replacements; content?: Replacements }>;
  /** Pelo identificador (slug) do procedimento. */
  procedures: Record<string, Replacements>;
  /** Pela pergunta antiga. */
  faq: Record<string, Replacements>;
}

function replaceFields<T extends object>(record: T, replacements: Replacements = {}): T {
  const current = record as JsonObject;
  const changes = Object.entries(replacements)
    .filter(([key, [before]]) => (current[key] ?? "") === before)
    .map(([key, [, after]]) => [key, after]);
  return { ...record, ...Object.fromEntries(changes) } as T;
}

/** O recorte e a versão de celular só valem com a foto de abertura do desenho novo. */
function replaceHero(hero: JsonObject, replacements: Replacements): JsonObject {
  const next = replaceFields(hero, replacements);
  if (next.image_url === replacements.image_url?.[1]) return next;
  return { ...next, cutout_url: hero.cutout_url ?? "", mobile_image_url: hero.mobile_image_url ?? "" };
}

export function isEditionStored(data: PublicSitePayload, plan: EditionPlan): boolean {
  return data.settings.theme.edition === plan.id;
}

/**
 * Troca o conteúdo antigo pelo do desenho novo, campo a campo.
 * O que foi editado no painel não bate com o valor antigo e fica como está.
 * Depois que o painel grava a edição no banco, esta função devolve os dados sem mexer.
 */
export function applyEdition<T extends PublicSitePayload>(data: T, plan: EditionPlan): T {
  if (isEditionStored(data, plan)) return data;
  return {
    ...data,
    settings: {
      ...replaceFields(data.settings, plan.settings),
      hero: replaceHero(data.settings.hero, plan.hero),
      theme: { ...data.settings.theme, edition: plan.id },
    },
    sections: data.sections.map((section) => {
      const replacements = plan.sections[section.section_key];
      return {
        ...replaceFields(section, replacements?.fields),
        content: replaceFields(section.content, replacements?.content),
      };
    }),
    procedures: data.procedures.map((item) => replaceFields(item, plan.procedures[item.slug])),
    faq: data.faq.map((item) => replaceFields(item, plan.faq[item.question])),
  };
}
