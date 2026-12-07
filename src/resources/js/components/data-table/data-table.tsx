import type { ColumnDef, SortingState } from '@tanstack/react-table';
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useRef, useState } from 'react';
import { DataTablePagination } from '@/components/data-table/data-table-pagination';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export type DataTableState = {
    search?: string;
    sort?: string;
    direction?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
    [key: string]: string | number | undefined;
};

export function useDataTableFilterDraft<T extends DataTableState>(filters: T) {
    const [draftFilters, setDraftFilters] = useState<T>(filters);

    useEffect(() => {
        // Keep the draft aligned when Inertia replaces the server-applied filters.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraftFilters(filters);
    }, [filters]);

    return { draftFilters, setDraftFilters };
}

type Props<TData> = {
    columns: ColumnDef<TData, unknown>[];
    data: TData[];
    pageCount: number;
    rowCount: number;
    initialState?: DataTableState;
    searchPlaceholder?: string;
    onStateChange: (state: DataTableState) => void;
    filterContent?: React.ReactNode;
    onFilterApply?: () => void;
    onFilterReset?: () => void;
    onFilterCancel?: () => void;
    toolbar?: React.ReactNode;
};

export function DataTable<TData>({
    columns,
    data,
    pageCount,
    rowCount,
    initialState,
    searchPlaceholder = 'Search...',
    onStateChange,
    filterContent,
    onFilterApply,
    onFilterReset,
    onFilterCancel,
    toolbar,
}: Props<TData>) {
    // Server (initialState) is the source of truth for display state.
    const pageIndex = Math.max((initialState?.page ?? 1) - 1, 0);
    const pageSize = initialState?.per_page ?? 15;
    const sorting: SortingState = initialState?.sort
        ? [{ id: initialState.sort, desc: initialState.direction === 'desc' }]
        : [];

    const [searchInput, setSearchInput] = useState(initialState?.search ?? '');
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setSearchInput(initialState?.search ?? '');
    }, [initialState?.search]);

    // TanStack Table owns a mutable instance, so React Compiler cannot safely memoize it.
    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data,
        columns,
        pageCount,
        rowCount,
        state: { pagination: { pageIndex, pageSize }, sorting },
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        onPaginationChange: (updater) => {
            const next =
                typeof updater === 'function'
                    ? updater({ pageIndex, pageSize })
                    : updater;
            onStateChange({
                ...initialState,
                page: next.pageIndex + 1,
                per_page: next.pageSize,
            });
        },
        onSortingChange: (updater) => {
            const next =
                typeof updater === 'function' ? updater(sorting) : updater;
            const column = next[0];
            onStateChange({
                ...initialState,
                sort: column?.id ?? '',
                direction: column?.desc ? 'desc' : 'asc',
                page: 1,
            });
        },
        getCoreRowModel: getCoreRowModel(),
    });

    const handleSearch = (value: string) => {
        setSearchInput(value);

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            onStateChange({ ...initialState, search: value, page: 1 });
        }, 350);
    };

    return (
        <div className="space-y-4">
            <DataTableToolbar
                searchValue={searchInput}
                onSearchChange={handleSearch}
                searchPlaceholder={searchPlaceholder}
                filterContent={filterContent}
                onFilterApply={onFilterApply}
                onFilterReset={onFilterReset}
                onFilterCancel={onFilterCancel}
            >
                {toolbar}
            </DataTableToolbar>

            <div className="rounded-xl border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        colSpan={header.colSpan}
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && 'selected'
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataTablePagination
                pageIndex={pageIndex}
                pageSize={pageSize}
                rowCount={rowCount}
                onPageChange={(page) =>
                    onStateChange({ ...initialState, page, per_page: pageSize })
                }
                onPageSizeChange={(size) =>
                    onStateChange({ ...initialState, per_page: size, page: 1 })
                }
            />
        </div>
    );
}
