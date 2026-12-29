import { expect, test } from '@playwright/test';
test('en el motor de Safari: crear maga, pelear y lanzar la definitiva', async ({ page }) => {
  test.setTimeout(75000); const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/'); await page.click('[data-e=play]', { timeout: 40000 }); await page.click('[data-cls=mage]', { timeout: 30000 }); await page.click('[data-sex=f]'); await page.click('[data-ok]'); for (let k = 0; k < 20 && await page.locator('.say').count(); k++) { await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(150); }
  await expect.poll(() => page.evaluate(() => (window as any).__vh.busy)).toBe(false); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.ult = 99.9; r.hero.z = 3; }); await expect(page.locator('.b-ult.full')).toBeVisible({ timeout: 15000 }); await page.locator('.b-ult').tap(); await expect.poll(() => page.evaluate(() => (window as any).__vh.room.hero.ultN), { timeout: 15000 }).toBeGreaterThan(2); expect(errors).toEqual([]);
});
