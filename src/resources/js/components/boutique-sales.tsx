import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useId } from 'react';
import type { ReactNode } from 'react';
import type { DataTableState } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';

export type Variant = {
    id: number;
    sku: string;
    name: string;
    size: string;
    color: string;
    price: number;
    stock: number;
    deleted_at: string | null;
    cost_price?: number | null;
    description?: string | null;
    photos?: { name: string; url: string }[];
};

export type Page<T> = { data: T[]; total: number; last_page: number };
export type Methods = Record<string, string>;

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export const money = (value: number) => rupiah.format(value);
export const receiptNumber = (id: number) =>
    `POS-${String(id).padStart(6, '0')}`;

export function visitTable(url: string, state: DataTableState) {
    router.get(url, state, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: (id: string) => ReactNode;
}) {
    const id = useId();

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            {children(id)}
            <InputError message={error} />
        </div>
    );
}

export const variantColumns: ColumnDef<Variant>[] = [
    {
        accessorKey: 'sku',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Kode Barang" />
        ),
    },
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Barang" />
        ),
        cell: ({ row }) => (
            <div className="max-w-xs">
                <div>{row.original.name}</div>
                {row.original.description && (
                    <div className="line-clamp-2 text-xs whitespace-normal text-muted-foreground">
                        {row.original.description}
                    </div>
                )}
            </div>
        ),
    },
    {
        accessorKey: 'size',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Ukuran" />
        ),
    },
    {
        accessorKey: 'color',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Warna" />
        ),
        cell: ({ row }) => row.original.color || '–',
    },
    {
        accessorKey: 'price',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Harga" />
        ),
        cell: ({ row }) => money(row.original.price),
    },
    {
        accessorKey: 'stock',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Stok" />
        ),
    },
];
