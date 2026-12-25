export interface OrderedRecord {
  id: string;
  sort_order: number;
}

const STEP = 10;

export function nextOrder(items: OrderedRecord[]): number {
  return Math.max(0, ...items.map((item) => item.sort_order)) + STEP;
}

/** Troca o item com o vizinho e devolve só os registros cuja posição mudou. */
export function moveRecord(items: OrderedRecord[], id: string, direction: "up" | "down"): OrderedRecord[] {
  const order = [...items];
  const from = order.findIndex((item) => item.id === id);
  const to = direction === "up" ? from - 1 : from + 1;
  const moving = order[from];
  const neighbor = order[to];
  if (!moving || !neighbor) return [];
  order[from] = neighbor;
  order[to] = moving;
  return order
    .map((item, index) => ({ id: item.id, sort_order: (index + 1) * STEP, previous: item.sort_order }))
    .filter((item) => item.sort_order !== item.previous)
    .map(({ id: itemId, sort_order }) => ({ id: itemId, sort_order }));
}
