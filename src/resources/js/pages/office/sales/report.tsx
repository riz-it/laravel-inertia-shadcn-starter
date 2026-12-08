import { Head, Link, usePage } from '@inertiajs/react';
import { Field, money, receiptNumber, visitTable } from '@/components/boutique-sales';
import type { Methods, Page } from '@/components/boutique-sales';
import {
    DataTable,
    useDataTableFilterDraft,
} from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { report } from '@/routes/office/sales';
import { show } from '@/routes/office/sales';

type Sale = {
    id: number;
    customer: string | null;
    created_at: string;
    payment_method: string;
    total: number;
    voided_at: string | null;
};

export default function Report({
    sales,
    summary,
    filters,
    methods,
    timezone,
}: {
    sales: Page<Sale>;
    summary: { revenue: number; sales: number };
    filters: DataTableState;
    methods: Methods;
    timezone: string;
}) {
    const { errors } = usePage().props;
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);
    const dateFormat = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: timezone,
    });
    const visit = (state: DataTableState) => visitTable(report.url(), state);
    const invalidRange = Boolean(
        draftFilters.from &&
        draftFilters.to &&
        String(draftFilters.from) > String(draftFilters.to),
    );

    return (
        <>
            <Head title="Laporan Penjualan" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Laporan Penjualan
                </h1>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <p className="text-sm text-muted-foreground">
                                Omzet sesuai filter
                            </p>
                            <CardTitle>{money(summary.revenue)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader>
                            <p className="text-sm text-muted-foreground">
                                Transaksi selesai
                            </p>
                            <CardTitle>{summary.sales}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>
                <DataTable<Sale>
                    columns={[
                        {
                            accessorKey: 'id',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="No. nota"
                                />
                            ),
                            cell: ({ row }) => (
                                <Button asChild variant="link" className="px-0">
                                    <Link href={show.url(row.original.id)}>
                                        {receiptNumber(row.original.id)}
                                    </Link>
                                </Button>
                            ),
                        },
                        {
                            accessorKey: 'created_at',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Tanggal"
                                />
                            ),
                            cell: ({ row }) =>
                                dateFormat.format(
                                    new Date(row.original.created_at),
                                ),
                        },
                        {
                            accessorKey: 'customer',
                            header: 'Pelanggan',
                            cell: ({ row }) => row.original.customer || 'Umum',
                            enableSorting: false,
                        },
                        {
                            accessorKey: 'payment_method',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Pembayaran"
                                />
                            ),
                            cell: ({ row }) =>
                                methods[row.original.payment_method] ??
                                row.original.payment_method,
                        },
                        {
                            accessorKey: 'total',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Total"
                                />
                            ),
                            cell: ({ row }) => money(row.original.total),
                        },
                        {
                            id: 'status',
                            header: 'Status',
                            cell: ({ row }) =>
                                row.original.voided_at ? (
                                    <Badge variant="destructive">Batal</Badge>
                                ) : (
                                    <Badge variant="secondary">Selesai</Badge>
                                ),
                        },
                    ]}
                    data={sales.data}
                    pageCount={sales.last_page}
                    rowCount={sales.total}
                    initialState={filters}
                    searchPlaceholder="Cari nomor nota atau pelanggan..."
                    onStateChange={visit}
                    onFilterApply={() => {
                        if (!invalidRange) {
visit({ ...draftFilters, page: 1 });
}
                    }}
                    onFilterReset={() =>
                        setDraftFilters({
                            ...draftFilters,
                            from: '',
                            to: '',
                            method: '',
                        })
                    }
                    onFilterCancel={() => setDraftFilters(filters)}
                    filterContent={
                        <div className="grid gap-4">
                            <Field label="Dari tanggal" error={errors.from}>
                                {(id) => (
                                    <Input
                                        id={id}
                                        type="date"
                                        value={draftFilters.from ?? ''}
                                        onChange={(event) =>
                                            setDraftFilters({
                                                ...draftFilters,
                                                from: event.target.value,
                                            })
                                        }
                                    />
                                )}
                            </Field>
                            <Field
                                label="Sampai tanggal"
                                error={
                                    invalidRange
                                        ? 'Tanggal akhir harus sama atau setelah tanggal awal.'
                                        : errors.to
                                }
                            >
                                {(id) => (
                                    <Input
                                        id={id}
                                        type="date"
                                        value={draftFilters.to ?? ''}
                                        onChange={(event) =>
                                            setDraftFilters({
                                                ...draftFilters,
                                                to: event.target.value,
                                            })
                                        }
                                    />
                                )}
                            </Field>
                            <Field label="Metode pembayaran">
                                {(id) => (
                                    <Select
                                        value={String(
                                            draftFilters.method || 'all',
                                        )}
                                        onValueChange={(method) =>
                                            setDraftFilters({
                                                ...draftFilters,
                                                method:
                                                    method === 'all'
                                                        ? ''
                                                        : method,
                                            })
                                        }
                                    >
                                        <SelectTrigger id={id}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua metode
                                            </SelectItem>
                                            {Object.entries(methods).map(
                                                ([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                )}
                            </Field>
                        </div>
                    }
                />
            </div>
        </>
    );
}
