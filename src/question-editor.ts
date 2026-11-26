import { uid, cleanText } from "./domain.ts";

interface DraftRow {
  id: string;
  text: string;
  topicId?: string | null;
}
const normalize = (rows: DraftRow[]) =>
  rows.map((q) => ({ ...q, topicId: q.topicId || null }));
const DRAFT_KEY = "suhbat.question-draft.v1";
const validRows = (rows: unknown, allowEmpty: boolean): rows is DraftRow[] =>
  Array.isArray(rows) &&
  rows.length <= 50000 &&
  rows.every(
    (q) =>
      q &&
      typeof q.id === "string" &&
      q.id.length > 0 &&
      q.id.length <= 100 &&
      typeof q.text === "string" &&
      q.text.length <= 8000 &&
      (q.topicId === undefined ||
        q.topicId === null ||
        typeof q.topicId === "string") &&
      (allowEmpty || q.text.trim()),
  ) &&
  new Set(rows.map((q) => q.id)).size === rows.length;

export class QuestionDraft {
  private storage: Storage | undefined;
  private draftKey: string;
  base: DraftRow[];
  rows: DraftRow[];
  persisted: boolean;
  constructor(
    questions: DraftRow[],
    storage: Storage | undefined,
    draftKey = DRAFT_KEY,
  ) {
    this.storage = storage;
    this.draftKey = draftKey;
    this.base = normalize(questions);
    this.rows = normalize(questions);
    this.persisted = true;
    try {
      const saved = JSON.parse(storage?.getItem(this.draftKey) || "null");
      if (
        saved?.version === 1 &&
        validRows(saved.base, false) &&
        validRows(saved.rows, true)
      ) {
        this.base = normalize(saved.base);
        this.rows = normalize(saved.rows);
      }
    } catch {
      /* A draft never replaces the saved question bank on load. */
    }
    if (!this.rows.length) this.rows.push({ id: uid(), text: "" });
    if (!this.dirty && JSON.stringify(this.base) !== JSON.stringify(questions))
      this.reset(questions);
  }
  values() {
    const existing = new Set(this.base.map((q) => q.id));
    return this.rows
      .filter((q) => q.text.trim() || existing.has(q.id))
      .map((q) => ({
        id: q.id,
        text: q.text.trim(),
        topicId: q.topicId || null,
      }));
  }
  get dirty() {
    return JSON.stringify(this.values()) !== JSON.stringify(this.base);
  }
  persist() {
    try {
      if (!this.storage) throw new Error("Draft storage unavailable");
      this.storage.setItem(
        this.draftKey,
        JSON.stringify({ version: 1, base: this.base, rows: this.rows }),
      );
      this.persisted = true;
    } catch {
      this.persisted = false;
    }
  }
  add(afterId?: string, text = "", duplicate = false) {
    const source = duplicate ? this.rows.find((q) => q.id === afterId) : null;
    const row = { id: uid(), text, topicId: source?.topicId || null };
    const index = this.rows.findIndex((q) => q.id === afterId);
    this.rows.splice(index === -1 ? this.rows.length : index + 1, 0, row);
    this.persist();
    return row.id;
  }
  remove(id: string) {
    this.rows = this.rows.filter((q) => q.id !== id);
    if (!this.rows.length) this.rows.push({ id: uid(), text: "" });
    this.persist();
  }
  prepare(current: DraftRow[]) {
    if (JSON.stringify(current) !== JSON.stringify(this.base))
      throw new Error(
        "Savollar boshqa oynada o‘zgargan. Qoralamangiz saqlandi. Kerakli matnlarni nusxalab oling va “Saqlanganini qayta ochish” tugmasini bosing.",
      );
    return this.values().map((q, n) => ({
      id: q.id,
      text: cleanText(q.text, `${n + 1}-savol`, 8000),
      topicId: q.topicId || null,
    }));
  }
  reset(questions: DraftRow[]) {
    this.base = normalize(questions);
    this.rows = normalize(questions);
    if (!this.rows.length) this.rows.push({ id: uid(), text: "" });
    this.persist();
  }
}
