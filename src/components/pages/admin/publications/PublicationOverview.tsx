"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useQueries, useQuery } from '@tanstack/react-query';
import { CalendarDays, Megaphone, Wrench } from 'lucide-react';
import { useState } from 'react';
import { feedDate, publicationReadError, publicationReadRetry } from '@/components/pages/feed/feedDisplay';
import type { PublicationFeedItem } from '@/schemas/publications/feed';
import { listPublicationFeedAction } from '@/server/actions/publications/feed';
import { listAdminPublicationsAction } from '@/server/actions/publications/list';
import { useUserStore } from '@/stores/userStore';
import { getMediaImageUrl } from '@/utils/media/imageUrl';
import { hasPermission } from '@/utils/permission/hasPermission';
import { publicationPlainText } from '@/utils/publications/content';
import { PublicationActionMenu } from './PublicationActionMenu';

const categories = [
    { type: 'EVENT', label: 'Eventos', singular: 'Evento', route: 'event', permission: 'EVENT_READ_ADMIN', icon: CalendarDays, size: 1 },
    { type: 'NOTICE', label: 'Avisos', singular: 'Aviso', route: 'notice', permission: 'NOTICE_READ', icon: Megaphone, size: 3 },
    { type: 'SERVICE', label: 'Serviços', singular: 'Serviço', route: 'service', permission: 'SERVICE_ADMIN_READ', icon: Wrench, size: 4 },
] as const;
const states = { OPEN: 'Aberto', IN_PROGRESS: 'Em andamento', FINISHED: 'Finalizado', CANCELLED: 'Cancelado' };
const editorialStates = { DRAFT: 'Rascunho', PUBLISHED: 'Publicado', ARCHIVED: 'Arquivado' };

function ImagePreview({ item, className }: { item: PublicationFeedItem; className: string }) {
    const [failed, setFailed] = useState(false);
    const Icon = categories.find(category => category.type === item.type)!.icon;
    return <div className={`relative overflow-hidden rounded-lg bg-j-gray-100 ${className}`}>
        {item.primaryImage && !failed ? <Image src={getMediaImageUrl(item.primaryImage.storageKey)} alt="" fill unoptimized sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" onError={() => setFailed(true)} /> : <div className="flex h-full items-center justify-center" aria-hidden="true"><Icon className="text-j-gray-400" size={28} /></div>}
    </div>;
}

function PublicationLink({ item, canAdmin }: { item: PublicationFeedItem; canAdmin: boolean }) {
    const category = categories.find(entry => entry.type === item.type)!;
    const href = canAdmin ? `/admin/publications/${category.route}/${item.id}` : `/feed?publication=${item.id}`;
    return <Link href={href} className="cursor-pointer text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-input-border-focus">{item.title}</Link>;
}

function OverviewActions({ item, canAdmin }: { item: PublicationFeedItem; canAdmin: boolean }) {
    const category = categories.find(entry => entry.type === item.type)!;
    const href = canAdmin ? `/admin/publications/${category.route}/${item.id}` : `/feed?publication=${item.id}`;
    return <PublicationActionMenu publication={{ id: item.id, type: item.type, title: item.title, content: item.content, status: 'PUBLISHED', eventStatus: item.type === 'EVENT' ? item.details.status : undefined }} href={href} allowActions={canAdmin} />;
}

/** O feed é uma visão paginada de publicações publicadas, não um inventário administrativo. */
export function PublicationOverview() {
    const permissions = useUserStore(state => state.permissions);
    const canEvents = hasPermission(permissions, 'PUBLICATIONS', 'EVENT_READ_ADMIN');
    const feed = useQuery({
        queryKey: ['publications', 'feed', 'overview-total', permissions],
        queryFn: () => listPublicationFeedAction({ page: 0, size: 1 }),
        retry: publicationReadRetry,
    });
    const categoryQueries = useQueries({ queries: categories.map(category => ({
        queryKey: ['publications', 'feed', 'overview-category', category.type, permissions],
        queryFn: () => listPublicationFeedAction({ type: category.type, page: 0, size: category.size }),
        retry: publicationReadRetry,
    })) });
    const adminEvents = useQuery({
        queryKey: ['publications', 'admin', 'events', 'overview', permissions],
        queryFn: () => listAdminPublicationsAction({ page: 0, size: 3 }), enabled: canEvents, retry: false,
    });
    const canAdmin = (type: PublicationFeedItem['type']) => hasPermission(permissions, 'PUBLICATIONS', categories.find(category => category.type === type)!.permission);

    return <div className="relative mt-5 space-y-8">
        <p className="text-sm text-secondary">A visão geral mostra publicações publicadas no feed. Rascunhos e outros estados estão nas abas administrativas de cada categoria.</p>
        <>
            <section aria-label="Indicadores de publicações" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[{ label: 'Publicações publicadas', query: feed, href: '/feed' }, ...categories.map((category, i) => ({ label: `${category.label} publicados`, query: categoryQueries[i], href: hasPermission(permissions, 'PUBLICATIONS', category.permission) ? `/admin/publications/${category.route}` : undefined }))].map(({ label, query, href }) => <div key={label} className="rounded-xl border border-input-border bg-background-secondary p-4">
                    <p className="text-sm text-secondary">{label}</p>
                    {query.isLoading ? <div role="status" aria-label={`Carregando ${label}`} className="mt-2 h-8 w-16 animate-pulse rounded bg-j-gray-200" /> : query.isError ? <p className="mt-2 text-sm">Indisponível</p> : <p className="mt-2 text-2xl font-bold text-primary">{query.data?.totalElements ?? 0}</p>}
                    {href && <Link href={href} className="mt-2 inline-block cursor-pointer text-xs font-bold text-primary underline">{label === 'Publicações publicadas' ? 'Ver feed' : 'Ver área'}<span className="sr-only"> — {label}</span></Link>}
                </div>)}
            </section>
            <section aria-label="Publicações por categoria" className="grid gap-4 lg:grid-cols-2">
                {categories.map((category, index) => {
                    const query = categoryQueries[index];
                    return <section key={category.type} className={`min-w-0 rounded-xl border border-input-border p-4 ${category.type === 'EVENT' ? 'lg:row-span-2 lg:self-start' : ''}`}>
                        <div className="flex items-center justify-between gap-3"><h3 className="font-bold text-primary">{category.type === 'EVENT' ? 'Evento publicado mais recente' : `${category.label} publicados recentes`}</h3>{hasPermission(permissions, 'PUBLICATIONS', category.permission) && <Link className="cursor-pointer text-sm font-bold text-primary underline" href={`/admin/publications/${category.route}`}>Ver todos</Link>}</div>
                        {query.isLoading ? <div role="status" aria-label={`Carregando ${category.label}`} className="mt-3 h-32 animate-pulse rounded-lg bg-j-gray-100" /> : query.isError ? <div role="alert" className="mt-3 text-sm">{publicationReadError(query.error).message} <button type="button" className="cursor-pointer underline" onClick={() => void query.refetch()}>Tentar novamente</button></div> : !query.data?.content.length ? <p className="mt-3 text-sm text-secondary">Nenhuma publicação nesta categoria.</p> : <div className="mt-3 space-y-3">{query.data.content.map(item => <article key={item.id} className={category.type === 'EVENT' ? 'space-y-3' : 'flex min-w-0 gap-3'}>
                            <ImagePreview item={item} className={category.type === 'EVENT' ? 'aspect-video w-full' : 'h-20 w-24 shrink-0'} />
                            <div className="flex min-w-0 flex-1 items-start gap-2"><div className="min-w-0 flex-1 space-y-1"><p className="text-xs font-semibold text-secondary">{category.singular} · Publicado</p><h4 className="line-clamp-2 font-bold text-primary"><PublicationLink item={item} canAdmin={canAdmin(item.type)} /></h4><p className="line-clamp-2 text-sm text-secondary">{publicationPlainText(item.content)}</p><p className="text-xs text-secondary">{item.type === 'EVENT' ? `${feedDate(item.details.startsAt)} · ${states[item.details.status]}` : feedDate(item.publishedAt)}</p></div><div className="shrink-0"><OverviewActions item={item} canAdmin={canAdmin(item.type)} /></div></div>
                        </article>)}</div>}
                    </section>;
                })}
            </section>
        </>
        {canEvents && <section className="rounded-xl border border-input-border p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-bold text-primary">Eventos administrativos</h3><Link href="/admin/publications/event" className="cursor-pointer text-sm font-bold text-primary underline">Ver todos</Link></div><p className="mt-1 text-sm text-secondary">Todos os estados editoriais, incluindo rascunhos.{adminEvents.data && !adminEvents.isError && ` Total cadastrado: ${adminEvents.data.totalElements}.`}</p>
            {adminEvents.isLoading ? <div role="status" aria-label="Carregando eventos administrativos" className="mt-3 h-16 animate-pulse rounded bg-j-gray-100" /> : adminEvents.isError ? <p role="alert" className="mt-3 text-sm">Não foi possível carregar eventos. <button type="button" className="cursor-pointer underline" onClick={() => void adminEvents.refetch()}>Tentar novamente</button></p> : !adminEvents.data?.content.length ? <p className="mt-3 text-sm">Nenhum evento cadastrado.</p> : <ul className="mt-3 divide-y divide-j-gray-200">{adminEvents.data.content.map(event => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><Link className="cursor-pointer font-bold text-primary underline" href={`/admin/publications/event/${event.id}`}>{event.title}</Link><span>{editorialStates[event.publicationStatus]} · {states[event.eventStatus]}</span><PublicationActionMenu publication={{ ...event, type: 'EVENT', status: event.publicationStatus }} href={`/admin/publications/event/${event.id}`} /></li>)}</ul>}
        </section>}
    </div>;
}
