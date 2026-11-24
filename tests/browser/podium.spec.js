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

test('Tied students share podium places without creating fake second or third places', async ({ page }) => {
  const fixture = completed([8, 8, 8, 7, 7, 7, 6, 6]);
  await open(page, fixture);
  await expect(page.locator('.podium-place-1 .podium-winner')).toHaveCount(3);
  await expect(page.locator('.podium-place-2 .podium-winner, .podium-place-3 .podium-winner')).toHaveCount(0);
  await expect(page.locator('.podium-vacant')).toHaveCount(2);
  await expect(page.locator('.results-table .rank-badge')).toHaveText(['4', '4', '4', '7', '7']);
  await expect(page.locator('.podium-place-1 .podium-score')).toContainText('80%');
  expect(await page.locator('[data-student-id]').count()).toBe(8);
  await page.getByRole('button', { name: 'Doskada ko‘rsatish' }).click();
  await expect(page.locator('.board-results .podium-place-1 .podium-winner')).toHaveCount(3);
  await page.screenshot({ path: '.artifacts/podium-tied.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await open(page, completed([10, 9, 8, 8, 8, 7]));
  await expect(page.locator('.podium-place-3 .podium-winner')).toHaveCount(3);
  await expect(page.locator('.results-table .rank-badge')).toHaveText(['6']);
  await open(page, completed([9]));
  await expect(page.locator('.podium-winner')).toHaveCount(1);
  await expect(page.locator('.results-table')).toHaveCount(0);
});
