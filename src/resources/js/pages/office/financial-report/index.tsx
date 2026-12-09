import { Head } from '@inertiajs/react';
import { money, receiptNumber, visitTable } from '@/components/boutique-sales';
import type { Page } from '@/components/boutique-sales';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { usePeriodFilter } from '@/components/finance/period-filter';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { index, print } from '@/routes/office/financial-report';

type Entry = {
    id: number;
    entry_date: string;
    kind: 'expense' | 'sale';
    description: string;
    amount: number;
};

export default function FinancialReport({
    entries,
    summary,
    filters,
}: {
    entries: Page<Entry>;
    summary: { income: number; expenses: number; balance: number };
    filters: DataTableState;
}) {
    const period = usePeriodFilter(index.url(), filters);
    const printQuery = {
        from: filters.from,
        to: filters.to,
        search: filters.search,
        sort: filters.sort,
        direction: filters.direction,
    };

    return (
        <>
            <Head title="Laporan Keuangan" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Laporan Keuangan
                </h1>
                <p className="text-sm text-muted-foreground">
                    {filters.from || 'Awal pencatatan'} –{' '}
                    {filters.to || 'Tanggal terakhir'}
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                    {(
                        [
                            ['Penerimaan penjualan', summary.income],
                            ['Pengeluaran operasional', summary.expenses],
                            ['Selisih', summary.balance],
                        ] as const
                    ).map(([label, total]) => (
                        <Card key={label}>
                            <CardHeader>
                                <p className="text-sm text-muted-foreground">
                                    {label}
                                </p>
                                <CardTitle>{money(total)}</CardTitle>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
                <DataTable
                    {...period}
                    columns={[
                        {
                            accessorKey: 'entry_date',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Tanggal"
                                />
                            ),
                        },
                        {
                            accessorKey: 'kind',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Jenis"
                                />
                            ),
                            cell: ({ row }) =>
                                row.original.kind === 'sale'
                                    ? 'Penjualan'
                                    : 'Pengeluaran',
                        },
                        {
                            accessorKey: 'description',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Keterangan"
                                />
                            ),
                            cell: ({ row }) => {
                                const entry = row.original;

                                return entry.kind === 'sale'
                                    ? `${receiptNumber(entry.id)} · ${entry.description}`
                                    : entry.description;
                            },
                        },
                        {
                            accessorKey: 'amount',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Nominal"
                                />
                            ),
                            cell: ({ row }) => money(row.original.amount),
                        },
                    ]}
                    data={entries.data}
                    pageCount={entries.last_page}
                    rowCount={entries.total}
                    initialState={filters}
                    searchPlaceholder="Cari pelanggan atau keterangan..."
                    onStateChange={(state) => visitTable(index.url(), state)}
                    toolbar={
                        <div className="flex flex-wrap gap-2">
                            <Button asChild variant="outline">
                                <a
                                    href={print.url('summary', {
                                        query: printQuery,
                                    })}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Cetak ringkasan
                                </a>
                            </Button>
                            <Button asChild variant="outline">
                                <a
                                    href={print.url('detail', {
                                        query: printQuery,
                                    })}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Cetak rincian
                                </a>
                            </Button>
                        </div>
                    }
                />
            </div>
        </>
    );
}
