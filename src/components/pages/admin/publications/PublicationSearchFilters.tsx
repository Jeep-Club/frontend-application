'use client';

import { useEffect, useState } from 'react';
import { InputSearch } from '@/components/common/input/input-search';
import { DatePicker } from '@/components/common/date-picker';
import { parseDate } from '@internationalized/date';
import { Select } from '@/components/common/select/select';
import { Filters, type FilterItem } from '@/components/common/filters/Filters';
import { localPeriodValueToUtcInstant, utcInstantToLocalPeriodValue } from '@/utils/publications/periodDateTime';

export function PublicationSearchFilters({ type, params, onChange, onClear }: {
    type: 'EVENT' | 'NOTICE' | 'SERVICE'; params: URLSearchParams;
    onChange: (values: Record<string, string | undefined>) => void; onClear: () => void;
}) {
    const query = params.get('q') ?? '';
    const [search, setSearch] = useState(query);
    useEffect(() => {
        const sync = () => setSearch(new URLSearchParams(window.location.search).get('q') ?? '');
        window.addEventListener('popstate', sync);
        return () => window.removeEventListener('popstate', sync);
    }, []);
    useEffect(() => {
        if (search.trim() === query) return;
        const timer = setTimeout(() => onChange({ q: search.trim() || undefined }), 500);
        return () => clearTimeout(timer);
    }, [search, query, onChange]);
    const select = (id: string, label: string, options: { value: string; label: string }[]): FilterItem => ({ id, label, content: <div className="w-full sm:w-44"><Select name={id} label={label} value={params.get(id) ?? 'ALL'} onValueChange={value => onChange({ [id]: value === 'ALL' ? undefined : String(value) })} options={[{ value: 'ALL', label: 'Todos' }, ...options]} /></div> });
    const dates = (id: string, label: string, from: string, to: string): FilterItem => ({ id, label, content: <div className="grid gap-2 sm:grid-cols-2">{([from, to] as const).map((key, index) => {
        const raw = params.get(key); const local = raw ? utcInstantToLocalPeriodValue(raw) : null;
        return <DatePicker key={key} name={key} label={`${label} ${index ? 'até' : 'de'}`} granularity="day" value={local ? parseDate(local.slice(0, 10)) : null} onChange={value => {
            const date = value?.toString();
            if (date === local?.slice(0, 10)) return;
            onChange({ [key]: date ? localPeriodValueToUtcInstant(date, { boundary: index ? 'end' : 'start' }) ?? undefined : undefined });
        }} />;
    })}</div> });
    const filters: FilterItem[] = [select('status', 'Estado editorial', [{ value: 'PUBLISHED', label: 'Publicado' }, ...(type === 'SERVICE' ? [] : [{ value: 'DRAFT', label: 'Rascunho' }]), { value: 'ARCHIVED', label: 'Arquivado' }]),
        ...(type === 'EVENT' ? [select('eventStatus', 'Situação do evento', [{ value: 'OPEN', label: 'Aberto' }, { value: 'IN_PROGRESS', label: 'Em andamento' }, { value: 'FINISHED', label: 'Finalizado' }, { value: 'CANCELLED', label: 'Cancelado' }]), dates('starts', 'Início do evento', 'startsFrom', 'startsTo')] : [dates('created', 'Criação', 'from', 'to'), dates('published', 'Publicação', 'publishedFrom', 'publishedTo')]),
        ...(type === 'NOTICE' ? [select('priority', 'Prioridade', [{ value: 'LOW', label: 'Baixa' }, { value: 'NORMAL', label: 'Normal' }, { value: 'HIGH', label: 'Alta' }, { value: 'URGENT', label: 'Urgente' }]), select('expired', 'Validade', [{ value: 'false', label: 'Não expirado' }, { value: 'true', label: 'Expirado' }])] : [])];
    const related: Record<string, string[]> = { starts: ['startsFrom', 'startsTo'], created: ['from', 'to'], published: ['publishedFrom', 'publishedTo'] };
    const visible = filters.filter(f => (related[f.id] ?? [f.id]).some(key => params.has(key))).map(f => f.id);
    return <div id="tour-publications-status" className="mt-5 space-y-3 border-t border-j-gray-200 pt-4">
        <InputSearch label="Pesquisar publicações" labelClassName="not-sr-only" placeholder={type === 'EVENT' ? 'Pesquisar por título' : 'Pesquisar por título ou conteúdo'} maxLength={200} value={search} onSubmit={setSearch} />
        <Filters filters={filters} requiredVisible={visible} onRemove={id => onChange(Object.fromEntries((related[id] ?? [id]).map(key => [key, undefined])))} onClear={() => { setSearch(''); onClear(); }} />
    </div>;
}
