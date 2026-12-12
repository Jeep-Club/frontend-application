import { test, expect } from './fixtures';

for (const [route, resource, title] of [['event', 'events', 'Passeio administrativo'], ['notice', 'notices', 'Aviso administrativo'], ['service', 'services', 'Serviço administrativo']] as const) {
    test(`${route}: consulta administrativa e busca`, async ({ page, api }) => {
        await page.goto(`/admin/publications/${route}`);
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        const search = page.getByRole('searchbox', { name: 'Pesquisar publicações' });
        await search.fill('não encontrado');
        await expect(page.getByText('Nenhuma publicação encontrada')).toBeVisible();
        expect(api.calls.some(call => call.url.pathname === `/admin/${resource}` && call.url.searchParams.get('q') === 'não encontrado')).toBe(true);
        await page.getByRole('button', { name: 'Limpar busca' }).click();
        await expect(search).toHaveValue('');
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await page.getByRole('combobox', { name: 'Ordenar por' }).click();
        await page.getByRole('option', { name: 'Título: A a Z' }).click();
        await expect.poll(() => api.calls.filter(call => call.url.pathname === `/admin/${resource}`).at(-1)?.url.searchParams.get('sort')).toBe('title,asc');
        await page.getByRole('combobox', { name: 'Estado editorial' }).click();
        await page.getByRole('option', { name: route === 'service' ? 'Arquivado' : 'Publicado', exact: true }).click();
        await expect(page.getByText('Nenhuma publicação encontrada')).toBeVisible();
        await page.getByRole('button', { name: 'Limpar filtros' }).click();
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await expect(page.getByRole('combobox', { name: 'Itens por página' })).toBeVisible();
    });
}
