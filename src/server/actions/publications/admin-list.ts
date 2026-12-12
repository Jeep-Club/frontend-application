"use server";
import { pageResponseSchema } from '@/schemas/page';
import { adminEventSchema, adminNoticeSchema, adminServiceSchema } from '@/schemas/publications/admin';
import { adminPublicationListSchema, type AdminPublicationListInput } from '@/schemas/publications/admin-list';
import actionFetchWrapper from '@/services/fetchWrapper/actionFetchWrapper';
import { haveActionPermission } from '@/utils/permission/actionPermissions';
import { ActionError } from '@/utils/http/ActionError';

export async function listAdminCategoryAction(input: AdminPublicationListInput) {
    const parsed = adminPublicationListSchema.safeParse(input);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? 'Filtros inválidos.');
    const { type, ...filters } = parsed.data;
    const config = { EVENT: { path: 'events', permission: 'EVENT_READ_ADMIN' }, NOTICE: { path: 'notices', permission: 'NOTICE_READ' }, SERVICE: { path: 'services', permission: 'SERVICE_ADMIN_READ' } }[type];
    if (!await haveActionPermission('PUBLICATIONS', config.permission)) throw new ActionError('Você não tem permissão para consultar esta lista.', { status: 403 });
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value !== undefined && value !== '') params.set(key, String(value));
    const url = `admin/${config.path}?${params}`;
    if (type === 'EVENT') return (await actionFetchWrapper({ url, method: 'GET', cache: 'no-store', schema: pageResponseSchema(adminEventSchema) })).data;
    if (type === 'NOTICE') return (await actionFetchWrapper({ url, method: 'GET', cache: 'no-store', schema: pageResponseSchema(adminNoticeSchema) })).data;
    return (await actionFetchWrapper({ url, method: 'GET', cache: 'no-store', schema: pageResponseSchema(adminServiceSchema) })).data;
}

