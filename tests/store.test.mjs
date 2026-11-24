import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, STORAGE_KEY } from '../dist/store.js';
import { emptyState, createInterview, setAnswer } from '../dist/domain.js';

function memoryStorage(initial = null) {
  let raw = initial;
  return { getItem: () => raw, setItem: (_key, value) => { raw = value; } };
}
test('A fresh store does not write until a successful update', () => {
  const storage = memoryStorage(); const store = new Store(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
  store.update(d => d.groups.push({ id: 'g', name: 'Guruh', archived: false }));
  assert.equal(new Store(storage).data.groups[0].name, 'Guruh');
});
test('Reload resumes the current student and question with saved answers', () => {
  const storage = memoryStorage(); const store = new Store(storage);
  store.update(d => {
    d.groups.push({ id: 'g', name: 'Guruh', archived: false });
    d.students.push({ id: 's', groupId: 'g', name: 'Aziz', archived: false });
    d.questions.push({ id: 'q1', text: 'Savol 1' }, { id: 'q2', text: 'Savol 2' });
    const i = createInterview(d, { groupId: 'g', title: 'Test', month: '2026-11', questionIds: ['q1', 'q2'] });
    setAnswer(i, 's', 0, true);
  });
  const restored = new Store(storage).data.interviews[0];
  assert.deepEqual(restored.cursor, { studentId: 's', questionIndex: 1 });
  assert.deepEqual(restored.participants[0].answers, [true, null]);
});
test('Failed storage writes do not mutate the visible committed state', () => {
  const store = new Store({ getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } });
  assert.throws(() => store.update(d => d.groups.push({ id: 'g', name: 'Unsaved', archived: false })), /Saqlab bo‘lmadi/);
  assert.equal(store.data.groups.length, 0); assert.equal(store.raw, null);
});
test('Concurrent tabs cannot silently overwrite each other', () => {
  const storage = memoryStorage(); const first = new Store(storage); const second = new Store(storage);
  first.update(d => d.groups.push({ id: 'g', name: 'First', archived: false }));
  assert.throws(() => second.update(d => { d.groups = []; }), /boshqa oynada/);
  assert.equal(second.data.groups[0].name, 'First'); assert.equal(new Store(storage).data.groups.length, 1);
});
test('Backup round trip preserves data and invalid replacement leaves it untouched', () => {
  const store = new Store(memoryStorage());
  store.update(d => d.groups.push({ id: 'g', name: 'Frontend', archived: true }));
  const exported = JSON.parse(store.export());
  store.replace(emptyState()); assert.equal(store.data.groups.length, 0);
  store.replace(exported); assert.equal(store.data.groups[0].archived, true);
  const before = store.raw; assert.throws(() => store.replace({ schemaVersion: 2 })); assert.equal(store.raw, before);
});
test('Malformed stored data is never silently replaced', () => {
  const storage = memoryStorage('{broken'); assert.throws(() => new Store(storage));
  assert.equal(storage.getItem(STORAGE_KEY), '{broken');
});
