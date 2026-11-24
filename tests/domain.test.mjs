import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, createInterview, setAnswer, setAbsent, finishInterview, score, percentage, leaderboard, canComplete, validateState } from '../dist/domain.js';

export function fixture() {
  const d = emptyState();
  d.groups.push({ id: 'g1', name: 'Frontend N24', archived: false });
  ['Madina', 'Aziz', 'Sardor', 'Lola'].forEach((name, n) => d.students.push({ id: `s${n}`, groupId: 'g1', name, archived: false }));
  d.questions = [{ id: 'q1', text: 'let va const farqi?' }, { id: 'q2', text: 'Array nima?' }, { id: 'q3', text: 'Funksiya nima?' }];
  const i = createInterview(d, { groupId: 'g1', title: 'JavaScript', month: '2026-11', questionIds: ['q1', 'q2', 'q3'] });
  return { d, i };
}
test('Correct, incorrect and mixed scores use the total question count', () => {
  const { i } = fixture();
  i.questions.forEach((_, n) => setAnswer(i, 's0', n, true));
  i.questions.forEach((_, n) => setAnswer(i, 's1', n, false));
  [true, false, true].forEach((a, n) => setAnswer(i, 's2', n, a));
  assert.equal(score(i.participants[0]), 3); assert.equal(percentage(i.participants[0]), 100);
  assert.equal(score(i.participants[1]), 0); assert.equal(percentage(i.participants[1]), 0);
  assert.equal(score(i.participants[2]), 2); assert.equal(percentage(i.participants[2]), 66.7);
});
test('Changing an answer replaces it without awarding a duplicate point', () => {
  const { i } = fixture();
  setAnswer(i, 's0', 0, true); setAnswer(i, 's0', 0, true); assert.equal(score(i.participants[0]), 1);
  setAnswer(i, 's0', 0, false); assert.equal(score(i.participants[0]), 0);
});
test('Unanswered questions block completion; absence explicitly removes a student', () => {
  const { i } = fixture();
  setAnswer(i, 's0', 0, true);
  assert.equal(canComplete(i), false); assert.throws(() => finishInterview(i));
  assert.equal(i.participants[0].answers[1], null);
  i.participants.forEach(p => setAbsent(i, p.id, true));
  assert.deepEqual(i.participants[0].answers, [null, null, null]);
  assert.equal(canComplete(i), true); assert.deepEqual(leaderboard(i), []);
  setAbsent(i, 's0', false); assert.equal(canComplete(i), false);
});
test('Equal scores use alphabetical names to assign consecutive places', () => {
  const { i } = fixture();
  [[true, true, false], [true, true, false], [true, true, true], [false, false, false]].forEach((answers, n) => answers.forEach((a, q) => setAnswer(i, `s${n}`, q, a)));
  const ranking = leaderboard(i);
  assert.deepEqual(ranking.map(r => r.rank), [1, 2, 3, 4]);
  assert.deepEqual(ranking.map(r => r.name), ['Sardor', 'Aziz', 'Madina', 'Lola']);
});
test('Question and participant snapshots survive edits, deletions and archives', () => {
  const { d, i } = fixture();
  d.groups[0].name = 'Changed'; d.students[0].name = 'Changed'; d.students[1].archived = true;
  d.questions[0].text = 'Changed'; d.questions.splice(1, 1);
  assert.equal(i.groupName, 'Frontend N24'); assert.equal(i.participants[0].name, 'Madina');
  assert.equal(i.participants.length, 4); assert.equal(i.questions[0].text, 'let va const farqi?');
  assert.equal(i.questions.length, 3); assert.doesNotThrow(() => validateState(d));
});
test('A completed interview is immutable through grading operations', () => {
  const { d, i } = fixture();
  i.participants.forEach(p => i.questions.forEach((_, n) => setAnswer(i, p.id, n, true)));
  finishInterview(i); assert.equal(i.status, 'completed'); assert.ok(i.completedAt);
  assert.throws(() => setAnswer(i, 's0', 0, false)); assert.throws(() => setAbsent(i, 's0', true));
  assert.throws(() => finishInterview(i)); assert.doesNotThrow(() => validateState(d));
});
test('An interview requires active students and existing questions', () => {
  const { d } = fixture(); const args = { groupId: 'g1', title: 'Test', month: '2026-11', questionIds: ['q1'] };
  assert.throws(() => createInterview(d, { ...args, questionIds: [] }));
  assert.throws(() => createInterview(d, { ...args, questionIds: ['missing'] }));
  assert.throws(() => createInterview(d, { ...args, month: '2026-13' }));
  d.students.forEach(s => { s.archived = true; }); assert.throws(() => createInterview(d, args));
  d.groups[0].archived = true; assert.throws(() => createInterview(d, args));
});
test('Duplicate question IDs are deduplicated without changing order', () => {
  const { d } = fixture();
  const i = createInterview(d, { groupId: 'g1', title: 'Test', month: '2026-11', questionIds: ['q3', 'q1', 'q3'] });
  assert.deepEqual(i.questions.map(q => q.id), ['q3', 'q1']);
});
test('Backups reject corrupt references, answer values, duplicate IDs and impossible final states', () => {
  const { d } = fixture();
  const mutations = [
    d => { d.schemaVersion = 999; }, d => { d.students[0].groupId = 'missing'; },
    d => { d.interviews[0].participants[0].answers[0] = 'true'; },
    d => { d.interviews[0].participants[0].answers.pop(); },
    d => { d.groups.push(d.groups[0]); }, d => { d.interviews[0].cursor.questionIndex = 5; },
    d => { d.interviews[0].status = 'completed'; d.interviews[0].completedAt = new Date().toISOString(); },
    d => { d.interviews[0].participants[0].absent = true; d.interviews[0].participants[0].answers[0] = true; }
  ];
  for (const mutate of mutations) { const changed = structuredClone(d); mutate(changed); assert.throws(() => validateState(changed)); }
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(d))), d);
});
