export type MediaKind = "photo" | "logo" | "favicon" | "graphic";
export type MediaFit = "cover" | "contain";

export type MediaSlotKey =
  | "general"
  | "logo_header"
  | "favicon"
  | "hero_desktop"
  | "hero_cutout"
  | "hero_mobile"
  | "procedure_card"
  | "result_before"
  | "result_after"
  | "testimonial_photo"
  | "section_portrait"
  | "section_landscape"
  | "social_share";

export interface MediaSlotDefinition {
  key: MediaSlotKey;
  label: string;
  category: string;
  kind: MediaKind;
  width: number | null;
  height: number | null;
  maximumDimension: number;
  fit: MediaFit;
  defaultZoom?: number;
  acceptsSvg: boolean;
  /** Guarda o fundo transparente do arquivo. */
  transparent?: boolean;
  help: string;
}

export const mediaSlots: Record<MediaSlotKey, MediaSlotDefinition> = {
  general: {
    key: "general",
    label: "Imagem geral",
    category: "general",
    kind: "photo",
    width: null,
    height: null,
    maximumDimension: 2000,
    fit: "contain",
    acceptsSvg: false,
    help: "Mantém a proporção da foto.",
  },
  logo_header: {
    key: "logo_header",
    label: "Marca",
    category: "identity",
    kind: "logo",
    width: null,
    height: null,
    maximumDimension: 1600,
    fit: "contain",
    acceptsSvg: true,
    transparent: true,
    help: "SVG, PNG ou WebP com fundo transparente.",
  },
  favicon: {
    key: "favicon",
    label: "Ícone da aba",
    category: "identity",
    kind: "favicon",
    width: 512,
    height: 512,
    maximumDimension: 1600,
    fit: "contain",
    defaultZoom: 0.84,
    acceptsSvg: true,
    transparent: true,
    help: "Desenho quadrado, simples o bastante para ser lido bem pequeno.",
  },
  hero_desktop: {
    key: "hero_desktop",
    label: "Abertura no computador",
    category: "hero",
    kind: "photo",
    width: 1920,
    height: 1080,
    maximumDimension: 2400,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto deitada, com a modelo à direita e espaço para o título à esquerda.",
  },
  hero_cutout: {
    key: "hero_cutout",
    label: "Recorte da modelo",
    category: "hero",
    kind: "graphic",
    width: 1920,
    height: 1080,
    maximumDimension: 2400,
    fit: "cover",
    acceptsSvg: false,
    transparent: true,
    help: "A mesma foto do computador, sem o fundo, em PNG ou WebP. Faz a primeira linha do título passar por trás da modelo. Use o mesmo enquadramento da foto.",
  },
  hero_mobile: {
    key: "hero_mobile",
    label: "Abertura no celular",
    category: "hero",
    kind: "photo",
    width: 1080,
    height: 1350,
    maximumDimension: 1800,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto em pé. Sem ela, o celular usa a do computador.",
  },
  procedure_card: {
    key: "procedure_card",
    label: "Tratamento",
    category: "procedures",
    kind: "photo",
    width: 1200,
    height: 900,
    maximumDimension: 1800,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto deitada, na proporção 4 por 3.",
  },
  result_before: {
    key: "result_before",
    label: "Antes e depois, antes",
    category: "results",
    kind: "photo",
    width: 1200,
    height: 1500,
    maximumDimension: 2200,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto em pé, com o mesmo enquadramento da foto de depois.",
  },
  result_after: {
    key: "result_after",
    label: "Antes e depois, depois",
    category: "results",
    kind: "photo",
    width: 1200,
    height: 1500,
    maximumDimension: 2200,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto em pé, com o mesmo enquadramento da foto de antes.",
  },
  testimonial_photo: {
    key: "testimonial_photo",
    label: "Foto de quem deu o depoimento",
    category: "testimonials",
    kind: "photo",
    width: 800,
    height: 800,
    maximumDimension: 1200,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto quadrada.",
  },
  section_portrait: {
    key: "section_portrait",
    label: "Foto em pé de uma seção",
    category: "sections",
    kind: "photo",
    width: 1200,
    height: 1500,
    maximumDimension: 2000,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto em pé.",
  },
  section_landscape: {
    key: "section_landscape",
    label: "Foto deitada de uma seção",
    category: "sections",
    kind: "photo",
    width: 1600,
    height: 1000,
    maximumDimension: 2200,
    fit: "cover",
    acceptsSvg: false,
    help: "Foto deitada.",
  },
  social_share: {
    key: "social_share",
    label: "Link compartilhado",
    category: "social",
    kind: "graphic",
    width: 1200,
    height: 630,
    maximumDimension: 1600,
    fit: "cover",
    acceptsSvg: false,
    help: "Aparece no WhatsApp e nas redes quando alguém manda o link do site.",
  },
};

export function getMediaSlot(value: string | undefined): MediaSlotDefinition {
  if (value && value in mediaSlots) return mediaSlots[value as MediaSlotKey];
  return mediaSlots.general;
}

export function mediaSlotOptions(): MediaSlotDefinition[] {
  return Object.values(mediaSlots);
}

export function mediaAspectRatio(slot: MediaSlotDefinition): number | null {
  return slot.width && slot.height ? slot.width / slot.height : null;
}
