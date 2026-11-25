import { uid, cleanText } from './domain.js';

const DRAFT_KEY = 'suhbat.question-draft.v1';
const validRows = (rows, allowEmpty) => Array.isArray(rows) && rows.length <= 50000 &&
  rows.every(q => q && typeof q.id === 'string' && q.id.length > 0 && q.id.length <= 100 && typeof q.text === 'string' && q.text.length <= 8000 && (q.topicId === undefined || q.topicId === null || typeof q.topicId === 'string') && (allowEmpty || q.text.trim())) &&
  new Set(rows.map(q => q.id)).size === rows.length;

export class QuestionDraft {
  constructor(questions, storage, draftKey = DRAFT_KEY) {
    this.storage = storage;
    this.draftKey = draftKey;
    this.base = structuredClone(questions).map(q => ({ ...q, topicId: q.topicId || null }));
    this.rows = structuredClone(questions).map(q => ({ ...q, topicId: q.topicId || null }));
    this.persisted = true;
    try {
      const saved = JSON.parse(storage?.getItem(this.draftKey) || 'null');
      if (saved?.version === 1 && validRows(saved.base, false) && validRows(saved.rows, true)) {
        this.base = saved.base.map(q => ({ ...q, topicId: q.topicId || null }));
        this.rows = saved.rows.map(q => ({ ...q, topicId: q.topicId || null }));
      }
    } catch { /* A draft never replaces the saved question bank on load. */ }
    if (!this.rows.length) this.rows.push({ id: uid(), text: '' });
    if (!this.dirty && JSON.stringify(this.base) !== JSON.stringify(questions)) this.reset(questions);
  }
  values() {
    const existing = new Set(this.base.map(q => q.id));
    return this.rows.filter(q => q.text.trim() || existing.has(q.id)).map(q => ({ id: q.id, text: q.text.trim(), topicId: q.topicId || null }));
  }
  get dirty() { return JSON.stringify(this.values()) !== JSON.stringify(this.base); }
  persist() {
    try {
      if (!this.storage) throw new Error('Draft storage unavailable');
      this.storage.setItem(this.draftKey, JSON.stringify({ version: 1, base: this.base, rows: this.rows }));
      this.persisted = true;
    } catch { this.persisted = false; }
  }
  add(afterId, text = '', duplicate = false) {
    const source = duplicate ? this.rows.find(q => q.id === afterId) : null;
    const row = { id: uid(), text, topicId: source?.topicId || null };
    const index = this.rows.findIndex(q => q.id === afterId);
    this.rows.splice(index === -1 ? this.rows.length : index + 1, 0, row);
    this.persist();
    return row.id;
  }
  remove(id) {
    this.rows = this.rows.filter(q => q.id !== id);
    if (!this.rows.length) this.rows.push({ id: uid(), text: '' });
    this.persist();
  }
  prepare(current) {
    if (JSON.stringify(current) !== JSON.stringify(this.base)) throw new Error('Savollar boshqa oynada o‘zgargan. Qoralamangiz saqlandi. Kerakli matnlarni nusxalab oling va “Saqlanganini qayta ochish” tugmasini bosing.');
    return this.values().map((q, n) => ({ id: q.id, text: cleanText(q.text, `${n + 1}-savol`, 8000), topicId: q.topicId || null }));
  }
  reset(questions) {
    this.base = structuredClone(questions).map(q => ({ ...q, topicId: q.topicId || null }));
    this.rows = structuredClone(questions).map(q => ({ ...q, topicId: q.topicId || null }));
    if (!this.rows.length) this.rows.push({ id: uid(), text: '' });
    this.persist();
  }
}
