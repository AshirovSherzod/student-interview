import type { AppState } from "./models";
import { emptyState, validateState } from "./domain.ts";
export const STORAGE_KEY = "suhbat.data.v1";
export class Store {
  private storage: Storage;
  private raw: string | null;
  data: AppState;
  constructor(storage: Storage) {
    this.storage = storage;
    this.raw = storage.getItem(STORAGE_KEY);
    this.data =
      this.raw === null ? emptyState() : validateState(JSON.parse(this.raw));
  }
  reload() {
    const raw = this.storage.getItem(STORAGE_KEY);
    const data = raw === null ? emptyState() : validateState(JSON.parse(raw));
    this.raw = raw;
    this.data = data;
  }
  update<T>(mutate: (state: AppState) => T) {
    if (this.storage.getItem(STORAGE_KEY) !== this.raw) {
      this.reload();
      throw new Error(
        "Ma’lumot boshqa oynada o‘zgardi. Iltimos, amalni qayta bajaring.",
      );
    }
    const next = structuredClone(this.data);
    const result = mutate(next);
    next.revision = this.data.revision + 1;
    validateState(next);
    const raw = JSON.stringify(next);
    try {
      this.storage.setItem(STORAGE_KEY, raw);
    } catch {
      throw new Error(
        "Saqlab bo‘lmadi. Brauzer xotirasida joy va saqlash ruxsatini tekshiring.",
      );
    }
    this.raw = raw;
    this.data = next;
    return result;
  }
  replace(incoming: AppState) {
    validateState(incoming);
    return this.update((next) =>
      Object.assign(next, structuredClone(incoming), {
        revision: next.revision,
      }),
    );
  }
  export() {
    return JSON.stringify(this.data, null, 2);
  }
}
