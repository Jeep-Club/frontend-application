import { test, expect } from './fixtures';

for (const [category, title] of [['Eventos', 'Passeio administrativo'], ['Avisos', 'Aviso administrativo'], ['Serviços', 'Serviço administrativo']] as const) test(`${category}: troca para grade com conteúdo rolado mantém painel e posição`, async ({ page, api }) => {
    api.listCount = 12;
    if (page.viewportSize()!.width >= 1024) await page.setViewportSize({ width: 1870, height: 880 });
    await page.goto('/admin/publications');
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    const scroll = page.locator('[data-dashboard-scroll]');
    await scroll.evaluate(element => { element.scrollTop = 300; });
    await expect.poll(() => scroll.evaluate(element => element.scrollTop)).toBeGreaterThan(100);
    await page.getByRole('button', { name: 'Grade', exact: true }).scrollIntoViewIfNeeded();
    const before = await scroll.evaluate(element => element.scrollTop);
    await page.getByRole('button', { name: 'Grade', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Grade', exact: true })).toHaveAttribute('aria-pressed', 'true');
    const after = await page.evaluate(() => {
        const shell = document.querySelector('[data-dashboard-shell]')!.getBoundingClientRect();
        const scroll = document.querySelector('[data-dashboard-scroll]')!;
        return { scrollTop: scroll.scrollTop, shellTop: shell.top, shellBottom: shell.bottom, windowScroll: window.scrollY, height: document.documentElement.clientHeight };
    });
    expect(after.shellTop).toBe(0);
    expect(after.shellBottom).toBe(after.height);
    expect(after.windowScroll).toBe(0);
    expect(Math.abs(after.scrollTop - before)).toBeLessThan(5);
});

test('lista é padrão e alternância preserva página sem nova consulta', async ({ page, api }) => {
    await page.goto('/admin/publications/event?page=1&size=12');
    await expect(page.getByRole('button', { name: 'Lista', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('ID #7', { exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Resultados de publicações' }).getByText('Rascunho', { exact: true })).toBeVisible();
    const count = api.calls.filter(call => call.url.pathname === '/admin/events').length;
    await page.getByRole('button', { name: 'Grade', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Grade', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/page=1/);
    await expect(page.getByRole('heading', { name: 'Passeio administrativo' })).toBeVisible();
    expect(api.calls.filter(call => call.url.pathname === '/admin/events')).toHaveLength(count);
    await page.getByRole('button', { name: 'Lista', exact: true }).click();
    expect(api.calls.filter(call => call.url.pathname === '/admin/events')).toHaveLength(count);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('busca textual abre aviso e preserva contexto na volta', async ({ page, api }) => {
    await page.goto('/admin/publications/notice?view=grid');
    await page.getByRole('searchbox', { name: 'Pesquisar publicações' }).fill('Aviso');
    await expect.poll(() => api.calls.filter(call => call.url.pathname === '/admin/notices').at(-1)?.url.searchParams.get('q')).toBe('Aviso');
    await page.getByRole('link', { name: 'Aviso administrativo' }).click();
    await expect(page.getByText('Estado editorial: Rascunho')).toBeVisible();
    await page.getByRole('link', { name: 'Voltar aos avisos' }).click();
    await expect(page).toHaveURL(/q=Aviso/);
});

test('ordenação usa API e reinicia página', async ({ page, api }) => {
    await page.goto('/admin/publications/event?page=1&view=grid');
    await page.getByRole('combobox', { name: 'Ordenar por' }).click();
    await page.getByRole('option', { name: 'Início: mais próximos' }).click();
    await expect(page).toHaveURL(/page=0/);
    await expect.poll(() => api.calls.filter(call => call.url.pathname === '/admin/events').at(-1)?.url.searchParams.get('sort')).toBe('startsAt,asc');
    await expect(page.getByRole('button', { name: 'Grade', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('ausência de permissão bloqueia a lista', async ({ page, api }) => {
    await api.grant(['EVENT_CREATE']);
    await page.goto('/admin/publications/event');
    await expect(page.getByText('Você não possui permissão para consultar esta lista.')).toBeVisible();
    expect(api.calls.some(call => call.url.pathname === '/admin/events')).toBe(false);
});
