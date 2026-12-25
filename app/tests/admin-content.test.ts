import { describe, expect, it } from "vitest";
import type { AdminData } from "../src/lib/types";
import { editionChanges } from "../src/admin/edition-store";
import { moveRecord, nextOrder } from "../src/admin/ordering";

const list = [{ id: "a", sort_order: 10 }, { id: "b", sort_order: 20 }, { id: "c", sort_order: 60 }];

describe("ordem dos registros", () => {
  it("troca com o vizinho e devolve só quem mudou", () => {
    expect(moveRecord(list, "b", "up")).toEqual([{ id: "b", sort_order: 10 }, { id: "a", sort_order: 20 }, { id: "c", sort_order: 30 }]);
  });

  it("não passa das pontas", () => {
    expect(moveRecord(list, "a", "up")).toEqual([]);
    expect(moveRecord(list, "c", "down")).toEqual([]);
  });

  it("põe registro novo no fim", () => {
    expect(nextOrder(list)).toBe(70);
    expect(nextOrder([])).toBe(10);
  });
});

describe("gravação da edição", () => {
  it("manda para o banco só o que mudou", () => {
    const before = {
      settings: { phone: "1", footer_text: "antigo" },
      sections: [{ id: "s", title: "antigo", content: { a: 1 } }],
      procedures: [{ id: "p", name: "igual" }],
      faq: [],
    } as unknown as AdminData;
    const after = {
      ...before,
      settings: { phone: "1", footer_text: "novo" },
      sections: [{ id: "s", title: "novo", content: { a: 1 } }],
    } as unknown as AdminData;
    expect(editionChanges(before, after)).toEqual({
      records: [{ table: "cq_sections", id: "s", payload: { title: "novo" } }],
      settings: { footer_text: "novo" },
    });
  });
});
