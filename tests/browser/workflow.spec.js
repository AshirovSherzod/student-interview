import { test, expect } from '@playwright/test';
import { emptyState, createInterview, setAnswer, finishInterview } from '../../src/domain.ts';

const key = 'suhbat.data.v1';
const fixture = () => {
  const data = emptyState();
  data.groups.push({ id: 'g', name: 'Frontend N24', archived: false });
  data.students.push({ id: 's1', groupId: 'g', name: 'Madina Rasulova', archived: false }, { id: 's2', groupId: 'g', name: 'Azizbek Karimov', archived: false });
  data.questions.push({ id: 'q1', text: 'let va const o‘rtasidagi farq nima?' }, { id: 'q2', text: 'Array nima?' });
  return data;
};
const seed = async (page, data) => { await page.goto('/'); await page.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key, data }); await page.reload(); };

test('Teacher can create records, grade, resume, correct, finish and present the leaderboard', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Bugun yangi marralar/ })).toBeVisible();
  await page.locator('.sidebar a[href="#groups"]').click();
  await page.getByRole('button', { name: 'Guruh yaratish', exact: true }).click();
  await page.getByLabel('Guruh nomi', { exact: true }).fill('Frontend N24');
  await page.locator('dialog button[type="submit"]').click();
  await expect(page.getByRole('heading', { name: 'Frontend N24', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'O‘quvchi qo‘shish', exact: true }).first().click();
  await page.getByLabel('Ism va familiyalar').fill('Madina Rasulova\nAzizbek Karimov\nSardor Aliyev');
  await page.locator('dialog button[type="submit"]').click();
  await expect(page.locator('.student-row')).toHaveCount(3);
  await page.locator('.sidebar a[href="#questions"]').click();
  await page.locator('[data-action=new-question-set]').first().click();
  await page.locator('dialog [name=name]').fill('JavaScript');
  await page.locator('dialog [name=topics]').fill('Asoslar');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('.question-editor-input').first().fill('let va const o‘rtasidagi farq nima?');
  await page.getByRole('button', { name: 'Yana savol qo‘shish', exact: true }).click();
  await page.locator('.question-editor-input').last().fill('Array nima?');
  for (const select of await page.locator('[data-question-topic]').all()) await select.selectOption({ label: 'Asoslar' });
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await page.locator('.sidebar a[href="#interviews"]').click();
  await page.getByRole('button', { name: 'Yangi interview', exact: true }).click();
  await page.getByLabel('Interview nomi', { exact: true }).fill('Noyabr interview');
  await page.getByRole('button', { name: 'Barchasini tanlash' }).click();
  await page.getByRole('button', { name: 'Interviewni boshlash', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Interviewni yakunlash', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'To‘g‘ri', exact: true }).click();
  await expect(page.locator('.live-question')).toHaveText('Array nima?');
  await page.reload();
  await expect(page.locator('.live-question')).toHaveText('Array nima?');
  await page.getByRole('button', { name: 'Noto‘g‘ri', exact: true }).click();
  await page.getByRole('button', { name: 'Javoblarni ko‘rish', exact: true }).click();
  await page.getByRole('button', { name: 'To‘g‘ri', exact: true }).click();
  await expect(page.locator('.score-display strong')).toContainText('2');
  await page.getByRole('button', { name: 'Keyingi o‘quvchi', exact: true }).click();
  await page.getByRole('button', { name: 'To‘g‘ri', exact: true }).click();
  await page.getByRole('button', { name: 'To‘g‘ri', exact: true }).click();
  await page.getByRole('button', { name: 'Keyingi o‘quvchi', exact: true }).click();
  await page.getByRole('button', { name: 'Qatnashmadi', exact: true }).click();
  await page.getByRole('button', { name: 'Tasdiqlash', exact: true }).click();
  await page.getByRole('button', { name: 'Interviewni yakunlash', exact: true }).click();
  await page.getByRole('button', { name: 'Yakunlash va reytingni ochish' }).click();
  await expect(page.locator('.podium-winner')).toHaveCount(2);
  await expect(page.locator('.podium-winner').first()).toContainText('Azizbek Karimov');
  await expect(page.locator('.podium-place-1 .podium-winner')).toHaveCount(1);
  await expect(page.locator('.absent-note')).toContainText('Sardor Aliyev');
  await page.getByRole('button', { name: 'Doskada ko‘rsatish' }).click();
  await expect(page.locator('.board')).toBeVisible();
  await expect(page.locator('.sidebar')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.board-results .podium-winner')).toHaveCount(2);
  await page.screenshot({ path: '.artifacts/leaderboard.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('Question edits and archives preserve historical interview snapshots', async ({ page }) => {
  const d = fixture(); const i = createInterview(d, { groupId: 'g', title: 'Snapshot', month: '2026-11', questionIds: ['q1', 'q2'] });
  await seed(page, d);
  await page.goto('/#questions');
  await page.locator('.question-editor-input').first().fill('O‘zgartirilgan savol');
  await page.getByRole('button', { name: 'Savolni olib tashlash', exact: true }).last().click();
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await page.goto('/#group/g');
  await page.getByRole('button', { name: 'Guruh nomini tahrirlash' }).click();
  await page.getByLabel('Guruh nomi', { exact: true }).fill('Yangi nom');
  await page.locator('dialog button[type="submit"]').click();
  await page.getByRole('button', { name: 'O‘quvchini arxivlash', exact: true }).first().click();
  await page.getByRole('button', { name: 'Tasdiqlash', exact: true }).click();
  await page.goto(`/#interview/${i.id}`);
  await expect(page.locator('.live-question')).toHaveText('let va const o‘rtasidagi farq nima?');
  await expect(page.locator('.participant')).toHaveCount(2);
  await expect(page.locator('.page-heading .eyebrow')).toHaveText('FRONTEND N24');
  await page.getByRole('button', { name: '2-savol, javobsiz', exact: true }).click();
  await expect(page.locator('.live-question')).toHaveText('Array nima?');
});

test('Backups export, validate and restore without accepting a corrupt file', async ({ page }) => {
  const original = fixture(); await seed(page, original); await page.goto('/#backup');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Zaxirani yuklab olish', exact: true }).click();
  const downloaded = await downloadPromise; expect(downloaded.suggestedFilename()).toMatch(/^suhbat-zaxira.*\.json$/);
  await page.locator('#import-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{broken') });
  await expect(page.locator('#toast')).toContainText('Faylni o‘qib bo‘lmadi');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).groups.length, key)).toBe(1);
  const replacement = emptyState(); replacement.groups.push({ id: 'restored', name: 'Tiklangan guruh', archived: false });
  await page.locator('#import-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(replacement)) });
  await expect(page.getByRole('heading', { name: 'Zaxiradan tiklansinmi?' })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).groups[0].id, key)).toBe('g');
  await page.getByRole('button', { name: 'Ma’lumotlarni tiklash', exact: true }).click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).groups[0].name, key)).toBe('Tiklangan guruh');
  await page.reload(); await page.goto('/#groups');
  await expect(page.getByRole('heading', { name: 'Tiklangan guruh' })).toBeVisible();
});

test('Broken local data is preserved and can be recovered from a valid backup', async ({ page }) => {
  await page.goto('/'); await page.evaluate(key => localStorage.setItem(key, '{broken'), key); await page.reload();
  await expect(page.getByRole('heading', { name: 'Ma’lumotlarni ochib bo‘lmadi' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('{broken');
  await page.locator('#import-file').setInputFiles({ name: 'recovery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fixture())) });
  await page.getByRole('button', { name: 'Ma’lumotlarni tiklash', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Bugun yangi marralar/ })).toBeVisible();
});

test('User content is rendered as text; pages fit desktop, tablet and mobile', async ({ page }) => {
  const d = fixture(); d.groups[0].name = '<img src=x onerror=alert(1)>';
  const i = createInterview(d, { groupId: 'g', title: 'Responsive interview', month: '2026-11', questionIds: ['q1', 'q2'] });
  await seed(page, d);
  for (const width of [1440, 820, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ['home', 'groups', 'group/g', 'questions', 'interviews', `interview/${i.id}`, 'backup']) {
      await page.goto(`/#${path}`);
      await expect(page.locator('#main-content')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width}px #${path}`).toBe(true);
    }
    await page.goto('/#home');
    await page.screenshot({ path: `.artifacts/home-${width}.png`, fullPage: true });
  }
  await page.goto('/#groups'); expect(await page.locator('img').count()).toBe(0);
  await page.getByRole('button', { name: 'Menyuni ochish' }).click();
  await expect(page.locator('.sidebar')).toBeInViewport();
  await page.locator('.sidebar a[href="#questions"]').click();
  await expect(page.getByRole('heading', { name: 'Savollar banki', exact: true })).toBeVisible();
});

test('Final results are read-only and all-absent interviews have no ranked rows', async ({ page }) => {
  const d = fixture(); const i = createInterview(d, { groupId: 'g', title: 'Yakunlangan', month: '2026-11', questionIds: ['q1'] });
  i.participants.forEach(p => setAnswer(i, p.id, 0, true)); finishInterview(i);
  await seed(page, d); await page.goto(`/#interview/${i.id}`);
  await expect(page.locator('.podium-winner')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'To‘g‘ri', exact: true })).toHaveCount(0);
  i.participants.forEach(p => { p.absent = true; p.answers = [null]; });
  await seed(page, d); await page.goto(`/#results/${i.id}`);
  await expect(page.getByRole('heading', { name: 'Bu interviewda hech kim qatnashmadi' })).toBeVisible();
  await expect(page.locator('.results-table')).toHaveCount(0);
});

test('Twenty questions can be composed, duplicated and saved together without opening a modal', async ({ page }) => {
  const d = fixture(); d.questions = []; d.questionSets = [{ id: 'js', name: 'JavaScript', topics: [] }]; await seed(page, d); await page.goto('/#questions');
  for (let n = 1; n <= 20; n++) {
    await page.locator('.question-editor-input').last().fill(`${n}-savol: JavaScript misolini tushuntiring.`);
    if (n < 20) await page.locator('.question-editor-input').last().press('Control+Enter');
  }
  await expect(page.locator('.question-editor-card')).toHaveCount(20);
  await expect(page.locator('dialog')).toHaveCount(0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).questions.length, key)).toBe(0);
  await page.getByRole('button', { name: 'Yana savol qo‘shish', exact: true }).click();
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await expect(page.locator('.question-editor-card')).toHaveCount(20);
  await expect(page.locator('#builder-status')).toHaveText('Barcha savollar saqlangan');
  await page.reload(); await expect(page.locator('.question-editor-input')).toHaveCount(20);
  await expect(page.locator('.question-editor-input').nth(19)).toHaveValue('20-savol: JavaScript misolini tushuntiring.');
  await page.getByRole('button', { name: 'Savolni nusxalash', exact: true }).first().click();
  await expect(page.locator('.question-editor-input').nth(1)).toHaveValue('1-savol: JavaScript misolini tushuntiring.');
  await page.getByRole('button', { name: 'Savolni olib tashlash', exact: true }).nth(1).click();
  await expect(page.locator('.question-editor-card')).toHaveCount(20);
  expect(await page.evaluate(key => new Set(JSON.parse(localStorage.getItem(key)).questions.map(q => q.id)).size, key)).toBe(20);
});

test('Question drafts survive navigation and reload and refuse to overwrite another tab', async ({ page, context }) => {
  await seed(page, fixture()); await page.goto('/#questions');
  await page.locator('.question-editor-input').first().fill('Qoralamadagi yangi savol');
  await page.getByRole('button', { name: 'Yana savol qo‘shish', exact: true }).click();
  await page.locator('.question-editor-input').last().fill('Qo‘shimcha savol');
  await page.getByRole('link', { name: 'Bosh sahifa', exact: true }).click();
  await page.locator('.sidebar a[href="#questions"]').click();
  await page.reload();
  await expect(page.locator('.question-editor-input').first()).toHaveValue('Qoralamadagi yangi savol');
  await expect(page.locator('.question-editor-input')).toHaveCount(3);
  await page.getByRole('searchbox', { name: 'Savol matnidan qidirish…' }).fill('Qo‘shimcha');
  await expect(page.locator('.question-editor-input')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Savol matnidan qidirish…' }).fill('');
  await expect(page.locator('.question-editor-input')).toHaveCount(3);
  const other = await context.newPage(); await other.goto('/');
  await other.evaluate(key => { const d = JSON.parse(localStorage.getItem(key)); d.questions[0].text = 'Boshqa oynadagi savol'; d.revision++; localStorage.setItem(key, JSON.stringify(d)); }, key);
  await expect(page.locator('#toast')).toContainText('boshqa oynadan');
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await expect(page.locator('#toast')).toContainText('Savollar boshqa oynada o‘zgargan');
  await expect(page.locator('.question-editor-input').first()).toHaveValue('Qoralamadagi yangi savol');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).questions[0].text, key)).toBe('Boshqa oynadagi savol');
  await page.getByRole('button', { name: 'Saqlanganini qayta ochish', exact: true }).click();
  await page.getByRole('button', { name: 'Qayta ochish', exact: true }).click();
  await expect(page.locator('.question-editor-input').first()).toHaveValue('Boshqa oynadagi savol');
  await expect(page.locator('.question-editor-input')).toHaveCount(2);
  await page.evaluate(key => { const d = JSON.parse(localStorage.getItem(key)); d.questions[0].text = 'Eng yangi saqlangan savol'; d.revision++; localStorage.setItem(key, JSON.stringify(d)); }, key);
  await page.reload();
  await expect(page.locator('.question-editor-input').first()).toHaveValue('Eng yangi saqlangan savol');
});

test('Question validation and failed saving retain the draft; editor fits mobile', async ({ page }) => {
  await seed(page, fixture()); await page.goto('/#questions');
  await page.locator('.question-editor-input').first().fill('   ');
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await expect(page.locator('#toast')).toContainText('Saqlangan savol matni bo‘sh bo‘lmasin');
  await page.locator('.question-editor-input').first().fill('DOM nima va u qanday ishlaydi?');
  await page.evaluate(key => { window.originalSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v) { if (k === key) throw new DOMException('Full', 'QuotaExceededError'); return window.originalSetItem.call(this, k, v); }; }, key);
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await expect(page.locator('#toast')).toContainText('Saqlab bo‘lmadi');
  await expect(page.locator('.question-editor-input').first()).toHaveValue('DOM nima va u qanday ishlaydi?');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).questions[0].text, key)).toBe('let va const o‘rtasidagi farq nima?');
  await page.evaluate(() => { Storage.prototype.setItem = window.originalSetItem; });
  await page.getByRole('button', { name: 'Barchasini saqlash', exact: true }).click();
  await expect(page.locator('#builder-status')).toHaveText('Barcha savollar saqlangan');
  await page.screenshot({ path: '.artifacts/question-editor-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Yana savol qo‘shish', exact: true }).click();
  await page.locator('.question-editor-input').last().fill('HTML semantik teglariga misol keltiring.');
  await expect(page.getByRole('button', { name: 'Barchasini saqlash', exact: true })).toBeInViewport();
  await page.screenshot({ path: '.artifacts/question-editor-mobile.png', fullPage: true });
});
