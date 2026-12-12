"use client";

import { Select } from "@/components/common/select/select";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { TableProvider } from "./table-context";
import { TablePagination } from "./table-pagination";
import type { TablePaginationConfig } from "./types";

/** Shared pagination controls for card and row lists outside Table.Root. */
export function ListPagination({ pagination, itemLabel, isFetching = false, globalSelect = false }: {
    pagination: TablePaginationConfig;
    itemLabel: string;
    isFetching?: boolean;
    globalSelect?: boolean;
}) {
    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: [],
        columns: [],
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        pageCount: pagination.pageCount,
        rowCount: pagination.rowCount,
        state: { pagination: { pageIndex: pagination.pageIndex, pageSize: pagination.pageSize } },
        onPaginationChange: (updater) => pagination.onChange(typeof updater === "function"
            ? updater({ pageIndex: pagination.pageIndex, pageSize: pagination.pageSize })
            : updater),
    });

    return <TableProvider value={{ table, pagination, columnCount: 0, isLoading: false, isFetching }}>
        <TablePagination itemLabel={itemLabel} renderPageSize={globalSelect ? (options, disabled) => <Select name="pageSize" label="Itens por página" labelClassName="sr-only" value={String(pagination.pageSize)} disabled={disabled} onValueChange={value => table.setPageSize(Number(value))} options={options.map(size => ({ value: String(size), label: `${size} por página` }))} /> : undefined} />
    </TableProvider>;
}
