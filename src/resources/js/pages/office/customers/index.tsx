import { Head, router, usePage } from '@inertiajs/react';
import { AlertDialog } from 'radix-ui';
import { useState } from 'react';
import { visitTable } from '@/components/boutique-sales';
import type { Page } from '@/components/boutique-sales';
import { CustomerForm } from '@/components/customer-form';
import type { Customer } from '@/components/customer-form';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Button } from '@/components/ui/button';
import { DialogFooter, DialogHeader } from '@/components/ui/dialog';
import {
    destroy,
    forceDelete,
    index,
    restore,
} from '@/routes/office/customers';

const actions = [
    {
        id: 'archive',
        permission: 'customers.delete',
        label: 'Arsipkan',
        archived: false,
    },
    {
        id: 'restore',
        permission: 'customers.restore',
        label: 'Pulihkan',
        archived: true,
    },
    {
        id: 'purge',
        permission: 'customers.force-delete',
        label: 'Hapus permanen',
        archived: true,
    },
] as const;

export default function Customers({
    customers,
    filters,
}: {
    customers: Page<Customer>;
    filters: DataTableState;
}) {
    const { permissions } = usePage().props;
    const [form, setForm] = useState<{ customer?: Customer }>();
    const [confirmation, setConfirmation] = useState<{
        action: (typeof actions)[number];
        customer: Customer;
    }>();
    const [busy, setBusy] = useState(false);
    const archived = filters.archived === 'yes';
    const availableActions = actions.filter(
        (action) =>
            action.archived === archived &&
            permissions.includes(action.permission),
    );

    function confirm() {
        if (!confirmation || busy) {
            return;
        }

        const { action, customer } = confirmation;
        setBusy(true);
        const options = {
            preserveScroll: true,
            onSuccess: () => setConfirmation(undefined),
            onFinish: () => setBusy(false),
        };

        if (action.id === 'restore') {
            router.patch(restore.url(customer.id), {}, options);
        } else {
            router.delete(
                action.id === 'archive'
                    ? destroy.url(customer.id)
                    : forceDelete.url(customer.id),
                options,
            );
        }
    }

    return (
        <>
            <Head title="Pelanggan" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">Pelanggan</h1>
                <DataTable
                    columns={[
                        {
                            accessorKey: 'name',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Nama pelanggan"
                                />
                            ),
                            cell: ({ row }) => row.original.name ?? '–',
                        },
                        {
                            accessorKey: 'phone',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Nomor HP"
                                />
                            ),
                            cell: ({ row }) =>
                                row.original.phone
                                    ? `+${row.original.phone}`
                                    : '–',
                        },
                        {
                            accessorKey: 'address',
                            header: ({ column }) => (
                                <DataTableColumnHeader
                                    column={column}
                                    title="Alamat"
                                />
                            ),
                            cell: ({ row }) => (
                                <span className="inline-block max-w-sm whitespace-normal">
                                    {row.original.address ?? '–'}
                                </span>
                            ),
                        },
                        {
                            id: 'actions',
                            cell: ({ row }) => (
                                <div className="flex flex-wrap gap-2">
                                    {!archived &&
                                        permissions.includes(
                                            'customers.update',
                                        ) && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    setForm({
                                                        customer: row.original,
                                                    })
                                                }
                                            >
                                                Edit
                                            </Button>
                                        )}
                                    {availableActions.map((action) => (
                                        <Button
                                            key={action.id}
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                setConfirmation({
                                                    action,
                                                    customer: row.original,
                                                })
                                            }
                                        >
                                            {action.label}
                                        </Button>
                                    ))}
                                </div>
                            ),
                        },
                    ]}
                    data={customers.data}
                    pageCount={customers.last_page}
                    rowCount={customers.total}
                    initialState={filters}
                    searchPlaceholder="Cari nama, nomor HP, atau alamat..."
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
                                    ? 'Lihat pelanggan aktif'
                                    : 'Lihat arsip'}
                            </Button>
                            {!archived &&
                                permissions.includes('customers.create') && (
                                    <Button onClick={() => setForm({})}>
                                        Tambah Pelanggan
                                    </Button>
                                )}
                        </div>
                    }
                />
            </div>
            {form && (
                <CustomerForm
                    customer={form.customer}
                    close={() => setForm(undefined)}
                />
            )}
            {confirmation && (
                <AlertDialog.Root
                    open
                    onOpenChange={(open) => {
                        if (!open && !busy) {
                            setConfirmation(undefined);
                        }
                    }}
                >
                    <AlertDialog.Portal>
                        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs" />
                        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-5 rounded-xl bg-popover p-6 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
                            <DialogHeader>
                                <AlertDialog.Title className="font-heading font-medium">
                                    {confirmation.action.label} pelanggan?
                                </AlertDialog.Title>
                                <AlertDialog.Description className="text-sm text-muted-foreground">
                                    {confirmation.customer.name ??
                                        confirmation.customer.phone}
                                </AlertDialog.Description>
                            </DialogHeader>
                            <DialogFooter>
                                <AlertDialog.Cancel asChild>
                                    <Button variant="outline" disabled={busy}>
                                        Batal
                                    </Button>
                                </AlertDialog.Cancel>
                                <Button
                                    disabled={busy}
                                    variant={
                                        confirmation.action.id === 'restore'
                                            ? 'default'
                                            : 'destructive'
                                    }
                                    onClick={confirm}
                                >
                                    {confirmation.action.label}
                                </Button>
                            </DialogFooter>
                        </AlertDialog.Content>
                    </AlertDialog.Portal>
                </AlertDialog.Root>
            )}
        </>
    );
}
