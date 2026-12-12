import { test, expect } from './fixtures';

for (const [route, resource, title] of [['notice', 'notices', 'Aviso administrativo'], ['service', 'services', 'Serviço administrativo']] as const) {
    test(`${route} lista registros administrativos`, async ({ page, api }) => {
        await page.goto(`/admin/publications/${route}`);
        await expect(page.getByRole('link', { name: title })).toBeVisible();
        await expect(page.getByLabel('Pesquisar publicações')).toBeVisible();
        expect(api.calls.some(call => call.url.pathname === `/admin/${resource}`)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
}

test('consulta avisos sem permissão de feed', async ({ page, api }) => {
    await api.grant(['NOTICE_READ']);
    await page.goto('/admin/publications/notice');
    await expect(page.getByRole('link', { name: 'Aviso administrativo' })).toBeVisible();
    expect(api.calls.some(call => call.url.pathname === '/admin/notices')).toBe(true);
});

test('abas mantêm contraste ao passar o mouse no tema escuro', async ({ page }) => {
    await page.goto('/admin/publications');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    const tab = page.getByRole('button', { name: 'Eventos', exact: true });
    await expect(tab).toHaveCSS('color', 'rgb(241, 245, 249)');
    const before = await tab.evaluate(element => getComputedStyle(element).color);
    await tab.hover();
    await expect.poll(() => tab.evaluate(element => getComputedStyle(element).color)).toBe(before);
    const active = page.getByRole('button', { name: 'Visão geral', exact: true });
    await expect(active).toHaveAttribute('aria-pressed', 'true');
});
