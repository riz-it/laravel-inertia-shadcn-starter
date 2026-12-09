import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { money, visitTable } from '@/components/boutique-sales';
import type { Page } from '@/components/boutique-sales';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { ExpenseForm } from '@/components/finance/expense-form';
import type { Expense } from '@/components/finance/expense-form';
import { usePeriodFilter } from '@/components/finance/period-filter';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { destroy, forceDelete, index, restore } from '@/routes/office/expenses';

const actions = {
    delete: { label: 'Arsipkan', route: destroy },
    restore: { label: 'Pulihkan', route: restore },
    'force-delete': { label: 'Hapus permanen', route: forceDelete },
};

type Action = keyof typeof actions;

export default function Expenses({
    expenses,
    filters,
    today,
}: {
    expenses: Page<Expense>;
    filters: DataTableState;
    today: string;
}) {
    const { permissions } = usePage().props;
    const [editing, setEditing] = useState<Expense | 'new'>();
    const [confirmation, setConfirmation] = useState<{
        expense: Expense;
        action: Action;
    }>();
    const [processing, setProcessing] = useState(false);
    const period = usePeriodFilter(index.url(), filters);
    const archived = filters.archived === 'yes';
    const allowedActions: Action[] = archived
        ? ['restore', 'force-delete']
        : ['delete'];

    function confirm() {
        if (!confirmation || processing) {
            return;
        }

        setProcessing(true);
        const { expense, action } = confirmation;
        router.visit(actions[action].route(expense.id), {
            preserveScroll: true,
            onSuccess: () => setConfirmation(undefined),
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <>
            <Head title="Pengeluaran" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Pengeluaran
                </h1>
                <DataTable
                    {...period}
                    columns={[
                        {
                            accessorKey: 'spent_on',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Tanggal"
                                />
                            ),
                        },
                        {
                            accessorKey: 'description',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Keterangan"
                                />
                            ),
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
                        {
                            id: 'actions',
                            cell: ({ row }) => (
                                <div className="flex flex-wrap gap-2">
                                    {!archived &&
                                        permissions.includes(
                                            'expenses.update',
                                        ) && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    setEditing(row.original)
                                                }
                                            >
                                                Edit
                                            </Button>
                                        )}
                                    {allowedActions
                                        .filter((action) =>
                                            permissions.includes(
                                                `expenses.${action}`,
                                            ),
                                        )
                                        .map((action) => (
                                            <Button
                                                key={action}
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    setConfirmation({
                                                        expense: row.original,
                                                        action,
                                                    })
                                                }
                                            >
                                                {actions[action].label}
                                            </Button>
                                        ))}
                                </div>
                            ),
                        },
                    ]}
                    data={expenses.data}
                    pageCount={expenses.last_page}
                    rowCount={expenses.total}
                    initialState={filters}
                    searchPlaceholder="Cari keterangan..."
                    onStateChange={(state) => visitTable(index.url(), state)}
                    toolbar={
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                onClick={() =>
                                    visitTable(index.url(), {
                                        ...filters,
                                        archived: archived ? 'no' : 'yes',
                                        page: 1,
                                    })
                                }
                            >
                                {archived
                                    ? 'Lihat pengeluaran aktif'
                                    : 'Lihat arsip'}
                            </Button>
                            {!archived &&
                                permissions.includes('expenses.create') && (
                                    <Button onClick={() => setEditing('new')}>
                                        Catat pengeluaran
                                    </Button>
                                )}
                        </div>
                    }
                />
            </div>
            {editing && (
                <ExpenseForm
                    expense={editing === 'new' ? undefined : editing}
                    today={today}
                    onClose={() => setEditing(undefined)}
                />
            )}
            <Dialog
                open={Boolean(confirmation)}
                onOpenChange={(open) =>
                    !open && !processing && setConfirmation(undefined)
                }
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {confirmation && actions[confirmation.action].label}{' '}
                            pengeluaran
                        </DialogTitle>
                        <DialogDescription>
                            {confirmation?.expense.description}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={processing}
                            onClick={() => setConfirmation(undefined)}
                        >
                            Kembali
                        </Button>
                        <Button
                            variant={
                                confirmation?.action === 'restore'
                                    ? 'default'
                                    : 'destructive'
                            }
                            disabled={processing}
                            onClick={confirm}
                        >
                            {confirmation && actions[confirmation.action].label}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
