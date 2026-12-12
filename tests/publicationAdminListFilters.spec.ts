import { adminPublicationListSchema } from '@/schemas/publications/admin-list';
import { listAdminCategoryAction } from '@/server/actions/publications/admin-list';
import actionFetchWrapper from '@/services/fetchWrapper/actionFetchWrapper';
import { haveActionPermission } from '@/utils/permission/actionPermissions';

jest.mock('@/services/fetchWrapper/actionFetchWrapper', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('@/utils/permission/actionPermissions', () => ({ haveActionPermission: jest.fn() }));

describe('Filtros das listas administrativas', () => {
    it('aceita busca textual e filtros específicos de avisos', () => {
        expect(adminPublicationListSchema.safeParse({ type: 'NOTICE', page: 0, size: 12, q: 'trilha', status: 'DRAFT', priority: 'HIGH', expired: 'false', sort: 'createdAt,desc' }).success).toBe(true);
    });
    it('rejeita estado incompatível com serviços e intervalos invertidos', () => {
        expect(adminPublicationListSchema.safeParse({ type: 'SERVICE', page: 0, size: 12, status: 'DRAFT' }).success).toBe(false);
        expect(adminPublicationListSchema.safeParse({ type: 'EVENT', page: 0, size: 12, startsFrom: '2026-12-12T00:00:00Z', startsTo: '2026-12-11T00:00:00Z' }).success).toBe(false);
    });
    it('consulta a rota administrativa de avisos com os filtros e verifica permissão', async () => {
        jest.mocked(haveActionPermission).mockResolvedValue(true);
        jest.mocked(actionFetchWrapper).mockResolvedValue({ data: { content: [] }, status: 200 });
        await listAdminCategoryAction({ type: 'NOTICE', page: 0, size: 12, q: 'trilha', priority: 'HIGH' });
        expect(haveActionPermission).toHaveBeenCalledWith('PUBLICATIONS', 'NOTICE_READ');
        expect(actionFetchWrapper).toHaveBeenCalledWith(expect.objectContaining({ url: 'admin/notices?page=0&size=12&q=trilha&priority=HIGH' }));
    });
    it('impede consulta administrativa de serviço sem permissão', async () => {
        jest.mocked(haveActionPermission).mockResolvedValue(false);
        await expect(listAdminCategoryAction({ type: 'SERVICE', page: 0, size: 12 })).rejects.toThrow('permissão');
    });
});
