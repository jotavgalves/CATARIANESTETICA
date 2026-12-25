import type { MediaSlotKey } from "./media-schema";

export type SectionFieldType = "text" | "textarea" | "media" | "select" | "repeater";

interface BaseSectionField {
  key: string;
  label: string;
  type: SectionFieldType;
  help?: string;
  required?: boolean;
}

export interface TextSectionField extends BaseSectionField {
  type: "text" | "textarea";
}

export interface MediaSectionField extends BaseSectionField {
  type: "media";
  slot: MediaSlotKey;
}

export interface SelectSectionField extends BaseSectionField {
  type: "select";
  options: Array<{ value: string; label: string }>;
}

export interface RepeaterSectionField extends BaseSectionField {
  type: "repeater";
  itemLabel: string;
  minimumItems?: number;
  fields: Array<TextSectionField | MediaSectionField>;
}

export type SectionField = TextSectionField | MediaSectionField | SelectSectionField | RepeaterSectionField;

export interface SectionSchema {
  key: string;
  label: string;
  description: string;
  titleLabel?: string;
  /** null quando a seção não mostra texto de apoio. */
  subtitleLabel?: string | null;
  fields: SectionField[];
}

const itemFields: TextSectionField[] = [
  { key: "title", label: "Título", type: "text", required: true },
  { key: "text", label: "Texto", type: "textarea" },
];

export const sectionSchemas: Record<string, SectionSchema> = {
  needs: {
    key: "needs",
    label: "Necessidades",
    description: "Lista do que costuma levar alguém à clínica.",
    fields: [{ key: "items", label: "Necessidades", type: "repeater", itemLabel: "necessidade", minimumItems: 1, fields: itemFields }],
  },
  procedures: {
    key: "procedures",
    label: "Tratamentos",
    description: "Os títulos dos dois grupos. Cada tratamento é editado na página Tratamentos.",
    titleLabel: "Título dos tratamentos do rosto",
    subtitleLabel: null,
    fields: [{ key: "body_title", label: "Título dos tratamentos do corpo", type: "text" }],
  },
  process: {
    key: "process",
    label: "Como funciona",
    description: "As etapas, da conversa ao cuidado em casa.",
    fields: [{ key: "steps", label: "Etapas", type: "repeater", itemLabel: "etapa", minimumItems: 1, fields: itemFields }],
  },
  about: {
    key: "about",
    label: "Catarina",
    description: "Quem atende na clínica.",
    subtitleLabel: "Primeiro parágrafo",
    fields: [
      { key: "body", label: "Segundo parágrafo", type: "textarea", help: "Uma linha em branco separa parágrafos." },
      { key: "image_url", label: "Foto da Catarina", type: "media", slot: "section_portrait" },
    ],
  },
  results: {
    key: "results",
    label: "Antes e depois",
    description: "O título da seção. As fotos são editadas na página Antes e depois.",
    fields: [],
  },
  testimonials: {
    key: "testimonials",
    label: "Depoimentos",
    description: "O título da seção. Os textos são editados na página Depoimentos.",
    fields: [],
  },
  faq: {
    key: "faq",
    label: "Perguntas",
    description: "O título da seção. As respostas são editadas na página Perguntas.",
    fields: [],
  },
  location: {
    key: "location",
    label: "Endereço",
    description: "O endereço com o mapa ou uma foto da clínica.",
    subtitleLabel: "Texto do endereço",
    fields: [
      {
        key: "media_type",
        label: "Ao lado do endereço",
        type: "select",
        required: true,
        options: [
          { value: "map", label: "Mapa do Google" },
          { value: "image", label: "Foto da clínica" },
        ],
      },
      { key: "image_url", label: "Foto da clínica", type: "media", slot: "section_landscape" },
      {
        key: "map_embed",
        label: "Mapa do Google",
        type: "textarea",
        help: "No Google Maps: Compartilhar, Incorporar um mapa, Copiar HTML. Cole aqui.",
      },
    ],
  },
};

export function getSectionSchema(sectionKey: string): SectionSchema {
  return sectionSchemas[sectionKey] ?? {
    key: sectionKey,
    label: sectionKey,
    description: "",
    fields: [],
  };
}
