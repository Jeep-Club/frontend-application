"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, Pencil, UserRound, Users } from "lucide-react";
import { Avatar } from "@/components/common/avatar";
import {
    getAdminDependentPhotoUrl,
    formatDependentBirthDate,
    DEPENDENT_RELATIONSHIP_LABEL,
    DEPENDENT_STATUS_BADGE_CLASS,
    DEPENDENT_STATUS_LABEL,
} from "./dependentDisplay";

function FamilyMemberCard({
    relative,
    selected,
    parent = false,
    canEdit,
    registerNode,
    onOpenDependent,
    onEditDependent,
}: {
    relative: AdminDependentItem;
    selected: boolean;
    parent?: boolean;
    canEdit: boolean;
    registerNode: (id: number, node: HTMLLIElement | null) => void;
    onOpenDependent: (dependent: AdminDependentItem) => void;
    onEditDependent: (dependent: AdminDependentItem) => void;
}) {
    const photoUrl = getAdminDependentPhotoUrl(relative);

    return <li
        ref={(node) => registerNode(relative.id, node)}
        className={`relative z-10 mx-auto flex h-44 w-full max-w-sm flex-col rounded-2xl border p-3 shadow-xs ${parent ? "border-j-blue-300 bg-j-blue-50/70" : "border-j-gray-200 bg-j-white"} ${selected ? "ring-2 ring-j-blue-700/25" : ""}`}
    >
        <div className="flex min-w-0 items-center gap-3">
            {photoUrl ? <Avatar src={photoUrl} alt={`Foto de ${relative.name}`} className="h-14 w-14 shrink-0 rounded-xl bg-j-gray-100" /> : <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-j-blue-800 text-j-yellow-300"><UserRound size={22} /></span>}
            <div className="min-w-0 flex-1">
                <p className="line-clamp-2 break-words font-bold leading-tight text-j-blue-800">{relative.name}</p>
                <p className="mt-1 text-sm text-j-gray-600">{DEPENDENT_RELATIONSHIP_LABEL[relative.relationshipType] ?? relative.relationshipType}</p>
                <p className="mt-1 text-xs text-j-gray-500">Nasc.: {formatDependentBirthDate(relative.birthDate)}</p>
            </div>
        </div>
        <div className="mt-auto flex flex-nowrap items-center justify-between gap-1 border-t border-j-gray-200/80 pt-3">
            <div className="flex min-w-0 items-center gap-1">
                <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-semibold ${DEPENDENT_STATUS_BADGE_CLASS[relative.status]}`}>{DEPENDENT_STATUS_LABEL[relative.status]}</span>
                {selected && <span className="whitespace-nowrap rounded-full bg-j-blue-100 px-2 py-1 text-[11px] font-semibold text-j-blue-800">Selecionado</span>}
            </div>
            <div className="flex shrink-0 items-center gap-1">
                {canEdit && <button type="button" onClick={() => onEditDependent(relative)} aria-label={`Editar ${relative.name}`} title="Editar dependente" className="inline-flex min-h-11 min-w-10 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-j-blue-800 transition-colors hover:bg-j-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-j-blue-800"><Pencil size={15} aria-hidden="true" /><span className="hidden md:inline">Editar</span></button>}
                <button type="button" onClick={() => onOpenDependent(relative)} aria-label={`Abrir cadastro de ${relative.name}`} title="Ver cadastro" className="inline-flex min-h-11 min-w-10 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-j-blue-800 transition-colors hover:bg-j-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-j-blue-800"><Eye size={15} aria-hidden="true" /><span className="hidden md:inline">Ver cadastro</span></button>
            </div>
        </div>
    </li>;
}



function FamilyMemberCard({
    relative,
    selected,
    parent = false,
    onOpenDependent,
}: {
    relative: AdminDependentItem;
    selected: boolean;
    parent?: boolean;
    onOpenDependent: (dependent: AdminDependentItem) => void;
}) {
    const photoUrl = getAdminDependentPhotoUrl(relative);

    return <li className={`min-w-0 rounded-2xl border p-3 shadow-xs ${parent ? "border-j-blue-300 bg-j-blue-50/70" : "border-j-gray-200 bg-j-white"} ${selected ? "ring-2 ring-j-blue-700/25" : ""}`}>
        <div className="flex min-w-0 items-center gap-3">
            {photoUrl ? <Avatar src={photoUrl} alt={`Foto de ${relative.name}`} className="h-14 w-14 shrink-0 rounded-xl bg-j-gray-100" /> : <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-j-blue-800 text-j-yellow-300"><UserRound size={22} /></span>}
            <div className="min-w-0 flex-1">
                <p className="break-words font-bold leading-tight text-j-blue-800">{relative.name}</p>
                <p className="mt-1 text-sm text-j-gray-600">{DEPENDENT_RELATIONSHIP_LABEL[relative.relationshipType] ?? relative.relationshipType}</p>
                <p className="mt-1 text-xs text-j-gray-500">Nasc.: {formatDependentBirthDate(relative.birthDate)}</p>
            </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-j-gray-200/80 pt-3">
            <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${DEPENDENT_STATUS_BADGE_CLASS[relative.status]}`}>{DEPENDENT_STATUS_LABEL[relative.status]}</span>
                {selected && <span className="rounded-full bg-j-blue-100 px-2.5 py-1 text-xs font-semibold text-j-blue-800">Selecionado</span>}
            </div>
            <button type="button" onClick={() => onOpenDependent(relative)} aria-label={`Abrir cadastro de ${relative.name}`} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-j-blue-800 transition-colors hover:bg-j-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-j-blue-800"><Eye size={15} aria-hidden="true" />Ver cadastro</button>
        </div>
    </li>;
}



export function DependentFamilyTreeView({
    ownerName,
    ownerPhotoUrl,
    ownerId,
    relatives,
    selectedDependentId,
    canEdit,
    onOpenDependent,
    onEditDependent,
}: {
    ownerName?: string | null;
    ownerPhotoUrl?: string | null;
    ownerId: number;
    relatives: AdminDependentItem[];
    selectedDependentId: number;
    canEdit: boolean;
    onOpenDependent: (dependent: AdminDependentItem) => void;
    onEditDependent: (dependent: AdminDependentItem) => void;
}) {
    const displayOwner = ownerName?.trim() || `Titular #${ownerId}`;
    const parents = useMemo(() => relatives.filter((relative) => relative.relationshipType === "PARENT"), [relatives]);
    const sameGeneration = useMemo(() => relatives.filter((relative) => relative.relationshipType === "SIBLING" || relative.relationshipType === "SPOUSE"), [relatives]);
    const children = useMemo(() => relatives.filter((relative) => relative.relationshipType === "CHILD"), [relatives]);
    const otherRelatives = useMemo(() => relatives.filter((relative) => relative.relationshipType === "GUEST" || relative.relationshipType === "OTHER"), [relatives]);
    const diagramRef = useRef<HTMLDivElement>(null);
    const ownerRef = useRef<HTMLLIElement>(null);
    const relativeRefs = useRef(new Map<number, HTMLLIElement>());
    const [diagramSize, setDiagramSize] = useState({ width: 0, height: 0 });
    const [connections, setConnections] = useState<string[]>([]);

    const registerRelativeNode = useCallback((id: number, node: HTMLLIElement | null) => {
        if (node) relativeRefs.current.set(id, node);
        else relativeRefs.current.delete(id);
    }, []);

    useEffect(() => {
        const diagram = diagramRef.current;
        if (!diagram || !ownerRef.current) return;

        const updateConnections = () => {
            const owner = ownerRef.current;
            if (!owner || !diagram.isConnected) return;
            const bounds = diagram.getBoundingClientRect();
            const ownerRect = owner.getBoundingClientRect();
            const centerX = (rect: DOMRect) => rect.left - bounds.left + rect.width / 2;
            const topY = (rect: DOMRect) => rect.top - bounds.top;
            const bottomY = (rect: DOMRect) => rect.bottom - bounds.top;
            const centerY = (rect: DOMRect) => rect.top - bounds.top + rect.height / 2;
            const ownerCenterX = centerX(ownerRect);
            const paths: string[] = [];
            const localLeft = (rect: DOMRect) => rect.left - bounds.left;
            const verticallyStacked = (rects: DOMRect[]) => rects.some((rect, index) => rects.some((other, otherIndex) => otherIndex !== index && Math.abs(centerX(rect) - centerX(other)) < Math.min(rect.width, other.width) * 0.5));
            const routeThroughLeftRail = (rects: DOMRect[], anchor: DOMRect, side: "parents" | "children" | "peers") => {
                const railX = 3;
                const anchorY = centerY(anchor);
                const centers = rects.map(centerY);
                if (side === "parents") {
                    const busY = (Math.max(...rects.map(bottomY)) + topY(anchor)) / 2;
                    rects.forEach((rect) => paths.push(`M ${localLeft(rect)} ${centerY(rect)} H ${railX}`));
                    paths.push(`M ${railX} ${Math.min(...centers)} V ${busY} H ${centerX(anchor)} V ${topY(anchor)}`);
                } else if (side === "children") {
                    const busY = (bottomY(anchor) + Math.min(...rects.map(topY))) / 2;
                    paths.push(`M ${centerX(anchor)} ${bottomY(anchor)} V ${busY} H ${railX}`);
                    paths.push(`M ${railX} ${busY} V ${Math.max(...centers)}`);
                    rects.forEach((rect) => paths.push(`M ${railX} ${centerY(rect)} H ${localLeft(rect)}`));
                } else {
                    const peerCenters = rects.map(centerY);
                    const minY = Math.min(anchorY, ...peerCenters);
                    const maxY = Math.max(anchorY, ...peerCenters);
                    paths.push(`M ${localLeft(anchor)} ${anchorY} H ${railX} V ${minY}`);
                    if (maxY !== minY) paths.push(`M ${railX} ${minY} V ${maxY}`);
                    rects.forEach((rect) => paths.push(`M ${railX} ${centerY(rect)} H ${localLeft(rect)}`));
                }
            };

            const connectVertically = (from: DOMRect, to: DOMRect, upward = false) => {
                const startX = centerX(from);
                const endX = centerX(to);
                const startY = upward ? topY(from) : bottomY(from);
                const endY = upward ? bottomY(to) : topY(to);
                const bend = (endY - startY) / 2;
                paths.push(`M ${startX} ${startY} C ${startX} ${startY + bend}, ${endX} ${endY - bend}, ${endX} ${endY}`);
            };

            const parentRects = parents.map((relative) => relativeRefs.current.get(relative.id)?.getBoundingClientRect()).filter((rect): rect is DOMRect => Boolean(rect));
            if (parentRects.length > 0) {
                if (verticallyStacked(parentRects)) routeThroughLeftRail(parentRects, ownerRect, "parents");
                else {
                    const busY = (Math.max(...parentRects.map(bottomY)) + topY(ownerRect)) / 2;
                    parentRects.forEach((rect) => paths.push(`M ${centerX(rect)} ${bottomY(rect)} V ${busY}`));
                    paths.push(`M ${Math.min(ownerCenterX, ...parentRects.map(centerX))} ${busY} H ${Math.max(ownerCenterX, ...parentRects.map(centerX))} M ${ownerCenterX} ${busY} V ${topY(ownerRect)}`);
                }
            }

            const sameGenerationRects = sameGeneration.map((relative) => relativeRefs.current.get(relative.id)?.getBoundingClientRect()).filter((rect): rect is DOMRect => Boolean(rect));
            if (sameGenerationRects.length > 0) {
                if (verticallyStacked([ownerRect, ...sameGenerationRects])) routeThroughLeftRail(sameGenerationRects, ownerRect, "peers");
                else sameGenerationRects.forEach((rect) => {
                const relativeCenterX = centerX(rect);
                const relativeCenterY = centerY(rect);
                const ownerCenterY = centerY(ownerRect);

                if (Math.abs(relativeCenterX - ownerCenterX) >= Math.abs(relativeCenterY - ownerCenterY)) {
                    const toRight = relativeCenterX > ownerCenterX;
                    const startX = toRight ? ownerRect.right - bounds.left : ownerRect.left - bounds.left;
                    const endX = toRight ? rect.left - bounds.left : rect.right - bounds.left;
                    const middleX = (startX + endX) / 2;
                    paths.push(`M ${startX} ${ownerCenterY} C ${middleX} ${ownerCenterY}, ${middleX} ${relativeCenterY}, ${endX} ${relativeCenterY}`);
                } else {
                    connectVertically(ownerRect, rect, relativeCenterY < ownerCenterY);
                }
                });
            }

            const childRects = children.map((relative) => relativeRefs.current.get(relative.id)?.getBoundingClientRect()).filter((rect): rect is DOMRect => Boolean(rect));
            if (childRects.length > 0) {
                if (verticallyStacked(childRects)) routeThroughLeftRail(childRects, ownerRect, "children");
                else {
                    const busY = (bottomY(ownerRect) + Math.min(...childRects.map(topY))) / 2;
                    paths.push(`M ${ownerCenterX} ${bottomY(ownerRect)} V ${busY} M ${Math.min(ownerCenterX, ...childRects.map(centerX))} ${busY} H ${Math.max(ownerCenterX, ...childRects.map(centerX))}`);
                    childRects.forEach((rect) => paths.push(`M ${centerX(rect)} ${busY} V ${topY(rect)}`));
                }
            }

            const width = diagram.clientWidth;
            const height = diagram.clientHeight;
            setDiagramSize((current) => current.width === width && current.height === height ? current : { width, height });
            setConnections((current) => current.length === paths.length && current.every((path, index) => path === paths[index]) ? current : paths);
        };

        const observer = new ResizeObserver(updateConnections);
        observer.observe(diagram);
        observer.observe(ownerRef.current);
        relativeRefs.current.forEach((node) => observer.observe(node));
        const frame = requestAnimationFrame(updateConnections);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [children, parents, sameGeneration]);

    return <div ref={diagramRef} className="relative isolate min-w-0 space-y-4 px-3">
        {diagramSize.width > 0 && diagramSize.height > 0 && <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 size-full overflow-visible" viewBox={`0 0 ${diagramSize.width} ${diagramSize.height}`} preserveAspectRatio="none">
            {connections.map((path, index) => <path key={index} d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-j-blue-300" />)}
        </svg>}

        <h3 className="relative z-10 flex items-center gap-2 font-bold text-j-blue-800"><Users size={18} aria-hidden="true" />Familiares cadastrados <span className="rounded-full bg-j-gray-100 px-2 py-0.5 text-xs font-semibold text-j-gray-600">{relatives.length}</span></h3>

        {parents.length > 0 && <section aria-label="Pais do titular" className="relative z-10 space-y-3">
            <h3 className="text-center text-sm font-bold text-j-blue-800">Pais do titular</h3>
            <ul className={`mx-auto grid w-full max-w-4xl grid-cols-1 justify-items-center gap-3 ${parents.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
                {parents.map((relative) => <FamilyMemberCard key={relative.id} relative={relative} parent canEdit={canEdit} selected={relative.id === selectedDependentId} registerNode={registerRelativeNode} onOpenDependent={onOpenDependent} onEditDependent={onEditDependent} />)}
            </ul>
        </section>}

        <section aria-label="Titular, cônjuge e irmãos" className="relative z-10 space-y-3">
            <h3 className="mx-auto w-fit bg-j-white px-2 text-center text-sm font-bold text-j-blue-800">Núcleo do titular</h3>
            <ul className="mx-auto grid w-full max-w-4xl grid-cols-1 justify-items-center gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <li ref={ownerRef} className={`relative z-10 mx-auto flex h-44 w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-j-blue-800 bg-j-blue-800 p-4 text-j-white shadow-sm ${sameGeneration.length === 0 ? "sm:col-span-2 lg:col-span-3" : ""}`}>
                    {ownerPhotoUrl ? <Avatar src={ownerPhotoUrl} alt={`Foto de ${displayOwner}`} className="h-12 w-12 shrink-0 rounded-full bg-j-white/15" /> : <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-j-white/15 text-j-yellow-300"><UserRound size={23} /></span>}
                    <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wide text-j-white/75">Titular</span><span className="block break-words font-bold">{displayOwner}</span><span className="block text-xs text-j-white/75">Associado #{ownerId}</span></span>
                </li>
                {sameGeneration.map((relative) => <FamilyMemberCard key={relative.id} relative={relative} canEdit={canEdit} selected={relative.id === selectedDependentId} registerNode={registerRelativeNode} onOpenDependent={onOpenDependent} onEditDependent={onEditDependent} />)}
            </ul>
        </section>

        {children.length > 0 && <section aria-label="Filhos do titular" className="relative z-10 space-y-3">
            <h3 className="mx-auto w-fit bg-j-white px-2 text-center text-sm font-bold text-j-blue-800">Filhos do titular</h3>
            <ul className={`mx-auto grid w-full max-w-4xl grid-cols-1 justify-items-center gap-3 ${children.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
                {children.map((relative) => <FamilyMemberCard key={relative.id} relative={relative} canEdit={canEdit} selected={relative.id === selectedDependentId} registerNode={registerRelativeNode} onOpenDependent={onOpenDependent} onEditDependent={onEditDependent} />)}
            </ul>
        </section>}

        {otherRelatives.length > 0 && <section aria-label="Outros familiares cadastrados" className="relative z-10 space-y-3 border-t border-j-gray-200 pt-4">
            <h3 className="text-sm font-bold text-j-blue-800">Outros familiares cadastrados</h3>
            <ul className={`grid min-w-0 grid-cols-1 justify-items-center gap-3 ${otherRelatives.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "mx-auto w-full max-w-4xl"}`}>
                {otherRelatives.map((relative) => <FamilyMemberCard key={relative.id} relative={relative} canEdit={canEdit} selected={relative.id === selectedDependentId} registerNode={registerRelativeNode} onOpenDependent={onOpenDependent} onEditDependent={onEditDependent} />)}
            </ul>
        </section>}

        {relatives.length === 0 && <p className="relative z-10 rounded-xl border border-dashed border-j-gray-300 p-5 text-sm text-j-gray-600">Nenhum familiar encontrado para este titular.</p>}

        <p className="relative z-10 rounded-xl bg-j-gray-100 p-3 text-xs leading-relaxed text-j-gray-600">A posição dos cards usa o parentesco cadastrado em relação ao titular. O sistema não registra vínculos diretos entre dependentes nem diferencia pai de mãe, então não presume relações mais específicas do que as informadas no cadastro.</p>

    </div>;
}
