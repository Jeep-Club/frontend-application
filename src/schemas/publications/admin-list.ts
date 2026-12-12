import { z } from 'zod';
import { publicationInstantSchema } from './feed';

const instant = publicationInstantSchema.optional();
export const adminPublicationListSchema = z.object({
    type: z.enum(['EVENT', 'NOTICE', 'SERVICE']), page: z.number().int().nonnegative(), size: z.number().int().min(1).max(50),
    q: z.string().trim().max(200).optional(), status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    eventStatus: z.enum(['OPEN', 'IN_PROGRESS', 'FINISHED', 'CANCELLED']).optional(), priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(), expired: z.enum(['true', 'false']).optional(),
    from: instant, to: instant, publishedFrom: instant, publishedTo: instant, startsFrom: instant, startsTo: instant,
    sort: z.string().regex(/^(id|title|status|createdAt|updatedAt|publishedAt|archivedAt|authorUserId|priority|validFrom|validUntil|amount|sourceRequestId|startsAt),(asc|desc)$/).optional(),
}).superRefine((value, ctx) => {
    const invalid = value.type === 'SERVICE' && value.status === 'DRAFT' || value.type !== 'NOTICE' && (value.priority || value.expired) || value.type !== 'EVENT' && (value.eventStatus || value.startsFrom || value.startsTo) || value.type === 'EVENT' && (value.from || value.to || value.publishedFrom || value.publishedTo);
    const field = value.sort?.split(',')[0];
    const allowed = value.type === 'EVENT' ? ['id', 'createdAt', 'title', 'startsAt'] : value.type === 'NOTICE' ? ['id', 'title', 'status', 'createdAt', 'updatedAt', 'publishedAt', 'archivedAt', 'authorUserId', 'priority', 'validFrom', 'validUntil'] : ['id', 'title', 'amount', 'status', 'createdAt', 'updatedAt', 'publishedAt', 'archivedAt', 'authorUserId', 'sourceRequestId'];
    if (invalid || field && !allowed.includes(field)) ctx.addIssue({ code: 'custom', message: 'Filtros inválidos para esta categoria.' });
    for (const [from, to] of [[value.from, value.to], [value.publishedFrom, value.publishedTo], [value.startsFrom, value.startsTo]]) if (from && to && Date.parse(from) > Date.parse(to)) ctx.addIssue({ code: 'custom', message: 'O início deve ser anterior ao fim do período.' });
});
export type AdminPublicationListInput = z.infer<typeof adminPublicationListSchema>;
