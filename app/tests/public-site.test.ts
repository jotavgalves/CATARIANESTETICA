import { describe, expect, it } from "vitest";
import { applyEdition } from "../src/lib/edition";
import { edition } from "../src/lib/edition-2026-12";
import type { ProcedureRecord, PublicSitePayload, SectionRecord } from "../src/lib/types";
import { contactUrl, mapEmbedUrl, procedureUrl } from "../src/public/links";
import { renderPublicSite } from "../src/public/render";
import { buildSeoSnapshot, renderSeoHead } from "../src/public/seo";

function section(section_key: string, sort_order: number, fields: Partial<SectionRecord> = {}): SectionRecord {
  return { id: section_key, section_key, eyebrow: "", title: section_key, subtitle: "", content: {}, is_enabled: true, sort_order, status: "published", ...fields };
}

function procedure(name: string, category: string): ProcedureRecord {
  return {
    id: name, name, slug: name.toLowerCase(), category, short_description: "", full_description: "", image_url: "/foto.jpg",
    indications: [], benefits: [], contraindications: "", duration: "", session_estimate: "",
    whatsapp_message: `Olá, tenho interesse em ${name}.`, is_featured: false, is_published: true, sort_order: 10,
  };
}

function site(): PublicSitePayload {
  return {
    site: { id: "1", slug: "catarina-queiroz", name: "Catarina Queiroz", default_domain: null, status: "active" },
    settings: {
      logo_url: "", favicon_url: "", professional_name: "Catarina Queiroz", professional_title: "",
      whatsapp: "https://trizup.app/t/exemplo", phone: "(81) 98984-4806", email: "", instagram_url: "",
      address_line: "Rua Ribeiro de Brito, 554 — Boa Viagem", city: "Recife", state: "PE", maps_url: "", opening_hours: "",
      seo_title: "", seo_description: "", footer_text: "",
      hero: { title: "Realce sua beleza com tratamentos estéticos personalizados.", image_url: "/minha-foto.jpg" },
      theme: {},
    },
    sections: [section("procedures", 20), section("needs", 10, { content: { items: [{ title: "Manchas", text: "" }] } }), section("results", 50)],
    procedures: [procedure("Peeling", "Facial"), procedure("Drenagem", "Corporal")],
    results: [],
    testimonials: [],
    faq: [],
    tracking: { consent_mode: "required" },
  } as unknown as PublicSitePayload;
}

describe("troca de conteúdo do desenho novo", () => {
  it("troca só o que ainda está com o valor antigo", () => {
    const { settings, sections } = applyEdition(site(), edition);
    expect(settings.hero.title).toBe("Sua pele\nvista\nde perto");
    expect(settings.hero.image_url).toBe("/minha-foto.jpg");
    expect(settings.hero.cutout_url).toBe("");
    expect(settings.address_line).toBe("Rua Ribeiro de Brito, 554, Boa Viagem");
    expect(sections.find((item) => item.section_key === "needs")?.is_enabled).toBe(false);
  });

  it("para de trocar depois que o painel grava a edição", () => {
    const stored = site();
    stored.settings.theme = { edition: edition.id };
    expect(applyEdition(stored, edition)).toBe(stored);
  });
});

describe("links de contato", () => {
  it("usa o link de rastreio nos botões gerais e o telefone nos tratamentos", () => {
    const { settings } = site();
    expect(contactUrl(settings)).toBe("https://trizup.app/t/exemplo");
    expect(procedureUrl(settings, procedure("Peeling", "Facial"))).toContain("https://wa.me/5581989844806?text=Ol%C3%A1");
  });

  it("nunca monta wa.me sem número quando existe telefone", () => {
    expect(renderPublicSite(site())).not.toContain("wa.me/?text");
  });

  it("aceita só mapa do Google", () => {
    expect(mapEmbedUrl('<iframe src="https://www.google.com/maps/embed?pb=1"></iframe>')).toContain("google.com/maps/embed");
    expect(mapEmbedUrl("https://exemplo.com/maps/embed")).toBe("");
  });
});

describe("página pública", () => {
  it("segue a ordem do painel e deixa fora as seções vazias", () => {
    const html = renderPublicSite(site());
    expect(html.indexOf('id="necessidades"')).toBeLessThan(html.indexOf('id="tratamentos"'));
    expect(html).toContain('id="corpo"');
    expect(html).not.toContain("resultados");
  });

  it("tem um menu de verdade no celular, com os mesmos links do computador", () => {
    const menu = renderPublicSite(site()).match(/<details class="mobile-menu">[\s\S]*?<\/details>/)?.[0] ?? "";
    expect(menu).toContain("<summary");
    expect(menu).toContain('href="#tratamentos"');
  });

  it("escapa o texto que vem do painel", () => {
    const data = site();
    data.settings.hero.title = "<script>alert(1)</script>";
    expect(renderPublicSite(data)).not.toContain("<script>");
  });

  it("aponta a imagem de compartilhamento com endereço completo", () => {
    const head = renderSeoHead(buildSeoSnapshot(applyEdition(site(), edition), "https://catarinaqueiroz.com.br"));
    expect(head).toContain('property="og:image" content="https://catarinaqueiroz.com.br/og.jpg"');
    expect(head).toContain('href="/apple-touch-icon.png"');
  });
});
