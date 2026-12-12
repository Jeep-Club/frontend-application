import { test, expect, allActions } from './fixtures';

test('exportação informa o resultado em uma única notificação', async ({ page, api }) => {
    await api.grant([...allActions, 'EXPORT']);
    await page.goto('/admin/publications');
    const exportNotice = page.getByRole('button', { name: 'Exportar avisos' });
    const notifications = page.getByRole('region', { name: 'Notificações' });
    for (let attempt = 0; attempt < 2; attempt++) {
        await exportNotice.click();
        const download = page.waitForEvent('download');
        await page.getByRole('menuitem', { name: 'Planilha CSV' }).click();
        expect((await download).suggestedFilename()).toBe('publicacoes.csv');
        await expect(notifications.getByText('Arquivo de planilha CSV gerado e download iniciado.')).toHaveCount(1);
    }
    expect(api.calls.filter(call => call.url.pathname === '/admin/notices/export')).toHaveLength(2);
    api.exportStatus = 500;
    await exportNotice.click();
    await page.getByRole('menuitem', { name: 'Planilha CSV' }).click();
    await expect(notifications.getByText('Condição sintética: releia os dados antes de decidir.')).toHaveCount(1);
    await expect(notifications.getByText('Arquivo de planilha CSV gerado e download iniciado.')).toHaveCount(0);
});

test('cartão do evento mantém a altura do conteúdo com listas longas ao lado', async ({ page, api }) => {
    const shared = { authorUserId: 7, content: 'Conteúdo para teste.', primaryImage: null, likeCount: 0, commentCount: 0, likedByMe: false, publishedAt: '2026-10-30T12:00:00Z' };
    api.feedItems = [
        { ...shared, id: 100, type: 'EVENT', title: 'Evento recente', details: { startsAt: '2099-10-30T12:00:00Z', endsAt: null, status: 'OPEN' } },
        ...Array.from({ length: 3 }, (_, index) => ({ ...shared, id: 200 + index, type: 'NOTICE' as const, title: `Aviso ${index + 1}`, details: {} })),
        ...Array.from({ length: 4 }, (_, index) => ({ ...shared, id: 300 + index, type: 'SERVICE' as const, title: `Serviço ${index + 1}`, details: { amount: 150, contactPhone: '12999999999' } })),
    ];
    await page.goto('/admin/publications');
    const eventCard = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Evento publicado mais recente' }) }).last();
    const article = eventCard.locator('article');
    await expect(article).toBeVisible();
    await expect(page.getByRole('link', { name: 'Serviço 4' }).first()).toBeVisible();
    const cardBox = await eventCard.boundingBox();
    const articleBox = await article.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(articleBox).not.toBeNull();
    expect(cardBox!.y + cardBox!.height - articleBox!.y - articleBox!.height).toBeLessThan(40);
    for (const title of ['Evento recente', 'Aviso 1', 'Serviço 1']) {
        const item = page.locator('article').filter({ has: page.getByRole('link', { name: title, exact: true }) });
        const text = await item.getByRole('heading', { name: title }).boundingBox();
        const action = await item.getByRole('button', { name: `Ações: ${title}` }).boundingBox();
        expect(text).not.toBeNull();
        expect(action).not.toBeNull();
        expect(action!.x).toBeGreaterThanOrEqual(text!.x + text!.width);
        expect(action!.y).toBeLessThan(text!.y + text!.height);
    }
    await page.getByRole('button', { name: 'Ações: Aviso 1' }).first().click();
    await expect(page.getByRole('menuitem', { name: 'Acessar' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('visão geral reúne publicados, eventos administrativos e filtros indisponíveis', async ({ page, api }) => {
    const shared = { authorUserId: 7, content: '<p>Conteúdo para teste.</p>', primaryImage: null, likeCount: 0, commentCount: 0, likedByMe: false };
    api.feedItems = [
        { ...shared, id: 14, type: 'EVENT', title: 'Evento publicado recente', publishedAt: '2026-10-30T12:00:00Z', details: { startsAt: '2099-10-30T12:00:00Z', endsAt: null, status: 'OPEN' } },
        { ...shared, id: 13, type: 'NOTICE', title: 'Aviso publicado recente', publishedAt: '2026-10-29T12:00:00Z', details: {} },
        { ...shared, id: 12, type: 'SERVICE', title: 'Serviço publicado recente', publishedAt: '2026-10-28T12:00:00Z', details: { amount: 150, contactPhone: '12999999999' } },
    ];
    await page.goto('/admin/publications');
    await expect(page.getByRole('heading', { name: 'Evento publicado mais recente' })).toBeVisible();
    await expect(page.getByText('Evento publicado recente').first()).toBeVisible();
    await expect(page.getByText('Aviso publicado recente').first()).toBeVisible();
    await expect(page.getByText('Serviço publicado recente').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Eventos administrativos' })).toBeVisible();
    await expect(page.getByText('Rascunho · Aberto')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Aviso publicado recente' }).first()).toHaveAttribute('href', '/admin/publications/notice/13');
    const feedCalls = api.calls.filter(call => call.url.pathname === '/publications/feed' && !call.url.searchParams.has('type')).length;
    expect(feedCalls).toBeGreaterThan(0);
    const status = page.getByRole('button', { name: 'Rascunhos', exact: true });
    await status.focus();
    await expect(status).toHaveAttribute('title', 'Filtros ainda não implementados.');
    await status.click();
    await expect(page.getByText('Filtros ainda não implementados.', { exact: true })).toBeVisible();
    expect(api.calls.filter(call => call.url.pathname === '/publications/feed' && !call.url.searchParams.has('type'))).toHaveLength(feedCalls);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('erro de uma categoria preserva as demais e oferece nova tentativa', async ({ page, api }) => {
    api.feedFailure = 'NOTICE';
    await page.goto('/admin/publications');
    await expect(page.getByRole('alert').filter({ hasText: 'serviço está temporariamente indisponível' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Eventos administrativos' })).toBeVisible();
    api.feedFailure = '';
    await page.getByRole('alert').getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.getByText('Nenhuma publicação nesta categoria.')).toHaveCount(3);
});

test('restrição de Membership no feed mantém os eventos administrativos', async ({ page, api }) => {
    await api.grant(['EVENT_READ_ADMIN']);
    api.feedFailure = 'MEMBERSHIP';
    await page.goto('/admin/publications');
    await expect(page.getByRole('alert').filter({ hasText: 'Acesso restrito pela Membership' }).first()).toBeVisible();
    await expect(page.getByText('Rascunho · Aberto')).toBeVisible();
    expect(api.calls.some(call => call.url.pathname === '/publications/feed')).toBe(true);
});

test('paginação consulta outras publicações e preserva o total do feed', async ({ page, api }) => {
    api.feedItems = Array.from({ length: 13 }, (_, index) => ({ id: 30 - index, type: 'NOTICE' as const, title: `Aviso ${index + 1}`, content: 'Conteúdo', authorUserId: 7, primaryImage: null, publishedAt: '2026-10-30T12:00:00Z', likeCount: 0, commentCount: 0, likedByMe: false, details: {} }));
    await page.goto('/admin/publications');
    await expect(page.getByText('12 de 13 itens')).toBeVisible();
    await page.getByRole('button', { name: 'Próxima página' }).click();
    await expect(page).toHaveURL(/page=1/);
    await expect(page.getByText('1 de 13 itens')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Aviso 13' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Indicadores de publicações' }).getByText('13').first()).toBeVisible();
});

test('rolagem permanece na área do painel', async ({ page, api }) => {
    api.feedItems = Array.from({ length: 12 }, (_, index) => ({ id: index + 1, type: 'NOTICE' as const, title: `Aviso ${index + 1}`, content: 'Conteúdo', authorUserId: 7, primaryImage: null, publishedAt: '2026-10-30T12:00:00Z', likeCount: 0, commentCount: 0, likedByMe: false, details: {} }));
    await page.goto('/admin/publications');
    await expect(page.getByText('Aviso 1', { exact: true }).first()).toBeVisible();
    const scroll = page.locator('[data-dashboard-scroll]');
    await expect.poll(() => scroll.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(await page.evaluate(() => document.documentElement.clientHeight));
    await scroll.hover();
    await page.mouse.wheel(0, 800);
    await expect.poll(() => scroll.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
