"use client";
import { Button } from '@/components/common/button';
import { AdminExport } from '@/components/common/admin-export/AdminExport';
import { exportAdminPublicationsAction } from '@/server/actions/publications/export';
import { PageHeader } from '@/components/common/page-header';
import { TourHelpButton } from '@/components/common/tour/TourHelpButton';
import { publicationReadError } from '@/components/pages/feed/feedDisplay';
import { publicationCreationTypes } from '@/config/publicationCreation';
import { publicationManagementSections } from '@/config/publicationManagement';
import { getPublicationsTourSteps } from '@/config/tourSteps';
import { usePageTour } from '@/hooks/useTour';
import { useModal } from '@/providers/ModalProvider';
import { listAdminCategoryAction } from '@/server/actions/publications/admin-list';
import { adminPublicationListSchema } from '@/schemas/publications/admin-list';
import { Select } from '@/components/common/select/select';
import { useCallback } from 'react';
import { useUserStore } from '@/stores/userStore';
import { hasPermission } from '@/utils/permission/hasPermission';
import { parsePublicationPagination, updatePublicationPagination } from '@/utils/publications/pagination';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { CreatePublicationModal } from './CreatePublicationModal';
import { PublicationList } from './PublicationList';
import { PublicationOverview } from './PublicationOverview';
import { PublicationSearchFilters } from './PublicationSearchFilters';

export default function PublicationManagement({ type = '' }: { type?: 'EVENT' | 'NOTICE' | 'SERVICE' | '' }) {
    const permissions = useUserStore(state => state.permissions);
    const { setContent, setOpen } = useModal();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();
    const pagination = parsePublicationPagination(searchParams);
    const view = searchParams.get('view') === 'grid' ? 'grid' : 'list';
    const filters = Object.fromEntries(['q', 'status', 'eventStatus', 'priority', 'expired', 'from', 'to', 'publishedFrom', 'publishedTo', 'startsFrom', 'startsTo', 'sort'].flatMap(key => searchParams.get(key) ? [[key, searchParams.get(key)!]] : []));
    const input = adminPublicationListSchema.safeParse({ type, ...filters, page: pagination.pageIndex, size: pagination.pageSize });
    function navigateParams(params: URLSearchParams) { window.history.pushState(null, '', `${pathname}?${params}`); }
    const changeFilters = useCallback((values: Record<string, string | undefined>) => {
        const params = new URLSearchParams(window.location.search);
        for (const [key, value] of Object.entries(values)) { if (value) params.set(key, value); else params.delete(key); }
        params.set('page', '0');
        window.history.replaceState(null, '', `${pathname}?${params}`);
    }, [pathname]);
    function changePage(next: { pageIndex: number; pageSize: number }) { navigateParams(updatePublicationPagination(new URLSearchParams(searchParams.toString()), next)); }
    function changeView(next: 'list' | 'grid') { const params = new URLSearchParams(searchParams.toString()); params.set('view', next); navigateParams(params); }
    const can = (action: string) => hasPermission(permissions, 'PUBLICATIONS', action);
    const sections = publicationManagementSections.filter(section => section.readActions.some(can) || publicationCreationTypes.some(entry => entry.type === section.type && can(entry.action)));
    const canCreate = publicationCreationTypes.some(entry => (!type || entry.type === type) && can(entry.action));
    const { restartTour } = usePageTour({
        storageKey: 'tour_completed_admin_publications',
        steps: getPublicationsTourSteps,
        autoStartOnFirstVisit: false,
        enabled: sections.length > 0 || canCreate,
    });
    const canRead = !!type && can(type === 'EVENT' ? 'EVENT_READ_ADMIN' : type === 'NOTICE' ? 'NOTICE_READ' : 'SERVICE_ADMIN_READ');
    const results = useQuery({
        queryKey: ['publications', 'admin', type === 'EVENT' ? 'events' : type === 'NOTICE' ? 'notices' : 'services', 'list', filters, pagination, permissions],
        queryFn: () => { if (!input.success) throw new Error('Filtros inválidos.'); return listAdminCategoryAction(input.data); },
        enabled: Boolean(type && canRead && input.success), retry: false, refetchOnWindowFocus: false,
    });
    function selectType(next: string) {
        const section = publicationManagementSections.find(section => section.type === next);
        router.push(section ? `/admin/publications/${section.route}` : '/admin/publications', { scroll: false });
    }
    return <div className="flex min-w-0 flex-col gap-5 p-3 md:p-4">
        <PageHeader id="tour-publications-header" title="Gestão de publicações" breadcrumbs={[{ label: 'Home', href: '/feed' }, { label: 'Gestão Administrativa', href: '/admin' }, ...(type ? [{ label: 'Publicações', href: '/admin/publications' }, { label: publicationManagementSections.find(section => section.type === type)!.title }] : [{ label: 'Publicações' }])]} actions={<TourHelpButton id="tour-header-help-btn" onClick={restartTour} label="Como gerenciar publicações?" className="w-full justify-center sm:w-auto" />} />
        <nav id="tour-publications-types" aria-label="Áreas de publicações" className="flex flex-wrap gap-2">
            {[{ type: '', title: 'Visão geral' }, ...sections].map(section => <Button key={section.type} aria-pressed={type === section.type} onClick={() => selectType(section.type)} className={type === section.type ? 'bg-button-primary-bg text-button-primary-text hover:bg-button-primary-bg-hover hover:text-button-primary-text focus-visible:text-button-primary-text' : 'border border-j-gray-300 bg-j-white text-j-gray-700 hover:bg-j-gray-100 hover:text-j-gray-700 focus-visible:bg-j-gray-100 focus-visible:text-j-gray-700'}>{section.title}</Button>)}
        </nav>
        <section className="min-w-0 rounded-xl border border-j-gray-200 bg-j-white p-4 md:p-6">
            {can('EXPORT') && <div aria-label="Exportações de publicações" className="mb-4 flex flex-wrap gap-3">
                {publicationManagementSections.filter(section => !type || section.type === type).map(section => <AdminExport key={section.type} label={`Exportar ${section.title.toLocaleLowerCase('pt-BR')}`} onExport={format => exportAdminPublicationsAction({ type: section.type, status: 'ALL', format })} />)}
            </div>}
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-j-blue-800">{sections.find(section => section.type === type)?.title ?? 'Visão geral'}</h2>
                {canCreate && <Button id="tour-publications-create-btn" onClick={() => { setContent(<CreatePublicationModal initialType={publicationCreationTypes.some(entry => entry.type === type && can(entry.action)) ? type as 'EVENT' | 'NOTICE' | 'SERVICE' : undefined} />); setOpen(); }}>Criar publicação</Button>}
            </div>
            {!type && sections.length > 0 && <PublicationOverview />}
            {type && canRead && <>
                <PublicationSearchFilters key={type} type={type} params={new URLSearchParams(searchParams.toString())} onChange={changeFilters} onClear={() => changeFilters(Object.fromEntries(['q', 'status', 'eventStatus', 'priority', 'expired', 'from', 'to', 'publishedFrom', 'publishedTo', 'startsFrom', 'startsTo'].map(key => [key, undefined])))} />
                <div className="mt-4 w-full sm:w-64"><Select name="sort" label="Ordenar por" value={filters.sort ?? 'createdAt,desc'} onValueChange={value => changeFilters({ sort: String(value) })} options={[
                    { value: 'createdAt,desc', label: 'Criação: mais recentes' }, { value: 'createdAt,asc', label: 'Criação: mais antigas' },
                    { value: 'title,asc', label: 'Título: A a Z' }, { value: 'title,desc', label: 'Título: Z a A' },
                    ...(type === 'EVENT' ? [{ value: 'startsAt,asc', label: 'Início: mais próximos' }, { value: 'startsAt,desc', label: 'Início: mais distantes' }] : [{ value: 'publishedAt,desc', label: 'Publicação: mais recentes' }, { value: 'publishedAt,asc', label: 'Publicação: mais antigas' }]),
                    ...(type === 'NOTICE' ? [{ value: 'priority,desc', label: 'Prioridade: maior primeiro' }, { value: 'priority,asc', label: 'Prioridade: menor primeiro' }] : []),
                    ...(type === 'SERVICE' ? [{ value: 'amount,asc', label: 'Valor: menor primeiro' }, { value: 'amount,desc', label: 'Valor: maior primeiro' }] : []),
                ]} /></div>
                <PublicationList listParams={searchParams} page={results.data && input.success ? { ...results.data, content: results.data.content.map(item => ({ ...item, type, status: 'publicationStatus' in item ? item.publicationStatus : item.status, publishedAt: 'publishedAt' in item ? item.publishedAt ?? undefined : undefined })) } : undefined} pageIndex={pagination.pageIndex} pageSize={pagination.pageSize} view={view} onViewChange={changeView} isLoading={results.isLoading} isFetching={results.isFetching} error={!input.success ? 'Filtros inválidos. Confira os períodos selecionados.' : results.isError ? publicationReadError(results.error).message : undefined} onRetry={() => void results.refetch()} onPaginationChange={changePage} />
            </>}
            {type && !canRead && <p className="mt-4">Você não possui permissão para consultar esta lista.</p>}
        </section>
    </div>;
}
