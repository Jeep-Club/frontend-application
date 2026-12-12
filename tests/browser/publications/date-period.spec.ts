import { test, expect } from './fixtures';

test('período preserva instantes precisos ao abrir e aplicar', async ({ page, api }) => {
    const from = '2026-11-15T17:30:45.123456789Z';
    const to = '2026-11-16T21:45:12.123456Z';
    await page.goto(`/admin/publications/notice?publishedFrom=${from}&publishedTo=${to}&view=grid&page=1`);
    await expect(page.getByRole('button', { name: 'Abrir calendário: Publicação de' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir calendário: Publicação até' })).toBeVisible();
    await page.getByRole('button', { name: 'Abrir calendário: Publicação de' }).click();
    await page.keyboard.press('Escape');
    await expect.poll(() => new URL(page.url()).searchParams.get('publishedFrom')).toBe(from);
    await expect.poll(() => new URL(page.url()).searchParams.get('publishedTo')).toBe(to);
    expect(new URL(page.url()).searchParams.get('view')).toBe('grid');
    expect(new URL(page.url()).searchParams.get('page')).toBe('1');
    await expect.poll(() => api.calls.some(call => call.url.pathname === '/admin/notices')).toBe(true);
});

test('calendário global atualiza o início do filtro e reinicia a página', async ({ page, api }) => {
    await page.goto('/admin/publications/notice?publishedFrom=2026-11-15T17:30:45Z&page=1');
    await page.getByRole('button', { name: 'Abrir calendário: Publicação de' }).click();
    await page.getByRole('button', { name: /sábado, 14 de novembro de 2026/i }).click();
    if ((page.viewportSize()?.width ?? 0) <= 640) await page.getByRole('button', { name: 'Concluir', exact: true }).click();
    await expect.poll(() => api.calls.filter(call => call.url.pathname === '/admin/notices').at(-1)?.url.searchParams.get('publishedFrom')).not.toBe('2026-11-15T17:30:45Z');
    await expect(page).toHaveURL(/page=0/);
    const actual = new URL(page.url()).searchParams.get('publishedFrom');
    const expected = await page.evaluate(() => new Date(2026, 10, 14, 0, 0, 0, 0).getTime());
    expect(new Date(actual!).getTime()).toBe(expected);
});
