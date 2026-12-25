import type { AdminData } from "../lib/types";
import type { Membership } from "./repository";

export type AdminTab = "dashboard" | "content" | "procedures" | "results" | "testimonials" | "faq" | "settings" | "media" | "tracking";
export type MediaFilter = "active" | "trash";

/** Valores de editingId que não são o id de um registro. */
export const NEW_RECORD = "new";
export const HERO_RECORD = "hero";

export interface AdminViewState {
  membership: Membership;
  data: AdminData;
  /** Dados como estão no banco enquanto os textos do desenho novo não foram gravados. */
  storedData: AdminData | null;
  tab: AdminTab;
  editingId: string | null;
  mediaFilter: MediaFilter;
  message: string;
  isError: boolean;
}

export interface LoginViewState {
  message: string;
  isError: boolean;
  email: string;
  recoveryMinutes: number;
}
