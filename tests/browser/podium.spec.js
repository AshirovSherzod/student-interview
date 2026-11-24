import { test, expect } from '@playwright/test';
import { emptyState, createInterview, setAnswer, finishInterview } from '../../dist/domain.js';

const key = 'suhbat.data.v1';
function completed(scores) {
  const data = emptyState();
  data.groups.push({ id: 'g', name: 'Frontend N24', archived: false });
  const names = ['Azizbek Karimov', 'Madina Rasulova', 'Sardor Aliyev', 'Shahzoda Akmalova', 'Muhammad Abdulaziz', 'Nodira Usmonova', 'Otabek Rustamov', 'Dilnoza Sobirova'];
  data.students = scores.map((_, n) => ({ id: `s${n}`, groupId: 'g', name: names[n], archived: false }));
  data.questions = Array.from({ length: 10 }, (_, n) => ({ id: `q${n}`, text: `${n + 1}-savol` }));
  const i = createInterview(data, { groupId: 'g', title: 'Noyabr interview', month: '2026-11', questionIds: data.questions.map(q => q.id) });
  scores.forEach((score, n) => i.questions.forEach((_, q) => setAnswer(i, `s${n}`, q, q < score)));
  finishInterview(i);
  return { data, id: i.id };
}
async function open(page, fixture) {
  await page.goto('/');
  await page.evaluate(({ key, data }) => { localStorage.setItem(key, JSON.stringify(data)); }, { key, data: fixture.data });
  await page.goto(`/#results/${fixture.id}`); await page.reload();
}

test('Top three occupy a 2-1-3 podium and remaining students appear once in the table', async ({ page }) => {
  const fixture = completed([10, 9, 8, 7, 6, 5, 4, 3]);
  await open(page, fixture);
  for (let rank = 1; rank <= 3; rank++) {
    await expect(page.locator(`.podium-place-${rank} .podium-winner`)).toHaveCount(1);
    await expect(page.locator(`.podium-place-${rank} .podium-winner`)).toHaveAttribute('data-student-id', `s${rank - 1}`);
  }
  await expect(page.locator('.results-table tbody tr')).toHaveCount(5);
  await expect(page.locator('.results-table tbody tr').first().locator('.rank-badge')).toHaveText('4');
  expect(await page.locator('[data-student-id]').evaluateAll(nodes => new Set(nodes.map(n => n.dataset.studentId)).size)).toBe(8);
  const blocks = await page.locator('.podium-block').evaluateAll(nodes => nodes.map(n => ({ rank: n.closest('[data-rank]').dataset.rank, x: n.getBoundingClientRect().x, y: n.getBoundingClientRect().y })));
  const first = blocks.find(b => b.rank === '1'), second = blocks.find(b => b.rank === '2'), third = blocks.find(b => b.rank === '3');
  expect(first.x).toBeGreaterThan(second.x); expect(first.x).toBeLessThan(third.x);
  expect(first.y).toBeLessThan(second.y); expect(second.y).toBeLessThan(third.y);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: '.artifacts/podium-results-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Doskada ko‘rsatish' }).click();
  await expect(page.locator('.board-results .podium-winner')).toHaveCount(3);
  await expect(page.locator('.board-table tbody tr')).toHaveCount(5);
  await page.screenshot({ path: '.artifacts/podium-board.png', fullPage: true });
  for (const width of [820, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const mode of ['results', 'board']) {
      await page.goto(`/#${mode}/${fixture.id}`);
      await expect(page.locator('.podium-winner')).toHaveCount(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.screenshot({ path: '.artifacts/podium-mobile.png', fullPage: true });
});

test('Tied scores are ordered alphabetically into distinct places without duplicates', async ({ page }) => {
  const fixture = completed([8, 8, 8, 7, 7, 7, 6, 6]);
  await open(page, fixture);
  await expect(page.locator('.podium-place-1 .podium-winner')).toHaveCount(1);
  await expect(page.locator('.podium-place-2 .podium-winner')).toContainText('Madina Rasulova');
  await expect(page.locator('.podium-place-3 .podium-winner')).toContainText('Sardor Aliyev');
  await expect(page.locator('.podium-vacant')).toHaveCount(0);
  await expect(page.locator('.results-table .rank-badge')).toHaveText(['4', '5', '6', '7', '8']);
  await expect(page.locator('.podium-place-1 .podium-score')).toContainText('80%');
  expect(await page.locator('[data-student-id]').count()).toBe(8);
  await page.getByRole('button', { name: 'Doskada ko‘rsatish' }).click();
  await expect(page.locator('.board-results .podium-place-1 .podium-winner')).toHaveCount(1);
  await page.screenshot({ path: '.artifacts/podium-tied.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await open(page, completed([10, 9, 8, 8, 8, 7]));
  await expect(page.locator('.podium-place-3 .podium-winner')).toHaveCount(1);
  await expect(page.locator('.podium-place-3 .podium-winner')).toContainText('Muhammad Abdulaziz');
  await expect(page.locator('.results-table .rank-badge')).toHaveText(['4', '5', '6']);
  await open(page, completed([9]));
  await expect(page.locator('.podium-winner')).toHaveCount(1);
  await expect(page.locator('.results-table')).toHaveCount(0);
});

test('Presentation fits laptop screens, keeps long tables scrollable and supports dark mode', async ({ page, context }) => {
  const f = completed([8, 8, 8, 7, 7, 7, 6, 6]);
  await open(page, f);
  await page.getByRole('button', { name: 'Qorong‘i rejimga o‘tish' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Doskada ko‘rsatish' }).click();
  for (const [width, height] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 600]]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `${width}x${height} vertical fit`).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}x${height} horizontal fit`).toBe(true);
    await expect(page.locator('.podium-place-1')).toBeInViewport();
    await expect(page.locator('.board-table thead')).toBeInViewport();
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: '.artifacts/compact-dark-board.png' });
  await page.getByRole('button', { name: 'Qarsaklar!' }).click();
  await expect(page.locator('#toast')).toContainText('Barakalla');
  await expect(page.locator('.board')).toHaveClass(/celebrating/);
  await page.getByRole('button', { name: 'Yorug‘ rejimga o‘tish' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.screenshot({ path: '.artifacts/compact-light-board.png' });
  const stored = await page.evaluate(() => localStorage.getItem('suhbat.data.v1'));
  expect(JSON.parse(stored)).toEqual(f.data);
  // More pupils must stay accessible without stretching the presentation page.
  const interview = f.data.interviews[0];
  for (let n = 8; n < 30; n++) {
    interview.participants.push({ id: `extra-${n}`, name: `O‘quvchi ${n}`, absent: false, answers: [true, false, false, false, false, false, false, false, false, false] });
  }
  await open(page, f); await page.goto(`/#board/${f.id}`);
  const scroller = page.locator('.board-results .table-scroll');
  expect(await scroller.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await scroller.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(page.locator('.board-table tbody tr').last()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.board-table th').last()).toBeInViewport({ ratio: 0 });
  await page.getByRole('button', { name: 'Qorong‘i rejimga o‘tish' }).click();
  await page.screenshot({ path: '.artifacts/compact-mobile-dark.png', fullPage: true });
  const second = await context.newPage(); await second.goto('/#questions');
  await expect(second.locator('html')).toHaveAttribute('data-theme', 'dark');
  await second.getByRole('button', { name: 'Yorug‘ rejimga o‘tish' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Dark mode follows the system initially and applies to forms and grading', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const f = completed([9, 8]);
  await open(page, f);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const route of ['home', 'groups', 'group/g', 'questions', 'interviews', 'backup']) {
    await page.goto(`/#${route}`);
    expect(await page.locator('.sidebar').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(27, 34, 55)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.goto('/#groups'); await page.getByRole('button', { name: 'Guruh yaratish', exact: true }).click();
  expect(await page.locator('dialog').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(27, 34, 55)');
  await page.getByRole('button', { name: 'Yopish', exact: true }).click();
  f.data.interviews[0].status = 'active'; f.data.interviews[0].completedAt = null;
  f.data.interviews[0].participants[0].answers.fill(null);
  f.data.interviews[0].cursor = { studentId: 's0', questionIndex: 0 };
  await open(page, f); await page.goto(`/#interview/${f.id}`);
  await expect(page.locator('.answer-correct')).toBeVisible();
  await page.screenshot({ path: '.artifacts/dark-interview.png', fullPage: true });
});
