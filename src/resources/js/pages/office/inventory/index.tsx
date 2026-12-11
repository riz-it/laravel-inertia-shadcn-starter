import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { money, variantColumns, visitTable } from '@/components/boutique-sales';
import type { Page, Variant } from '@/components/boutique-sales';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import InputError from '@/components/input-error';
import { InventoryForm } from '@/components/inventory-form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    destroy,
    forceDelete,
    index,
    restore,
} from '@/routes/office/inventory';

type Action = 'archive' | 'restore' | 'purge';
const actionLabels: Record<Action, string> = {
    archive: 'Arsipkan',
    restore: 'Pulihkan',
    purge: 'Hapus permanen',
};

export default function Inventory({
    variants,
    filters,
}: {
    variants: Page<Variant>;
    filters: DataTableState;
}) {
    const { permissions, errors } = usePage().props;
    const [form, setForm] = useState<{ variant?: Variant }>();
    const [confirmation, setConfirmation] = useState<{
        action: Action;
        variant: Variant;
    }>();
    const [processingAction, setProcessingAction] = useState(false);
    const archived = filters.archived === 'yes';

    function applyAction() {
        if (!confirmation || processingAction) {
            return;
        }

        const { action, variant } = confirmation;
        setProcessingAction(true);
        const options = {
            preserveScroll: true,
            onSuccess: () => setConfirmation(undefined),
            onFinish: () => setProcessingAction(false),
        };

        if (action === 'restore') {
            router.patch(restore.url(variant.id), {}, options);
        } else {
            router.delete(
                action === 'archive'
                    ? destroy.url(variant.id)
                    : forceDelete.url(variant.id),
                options,
            );
        }
    }

    return (
        <>
            <Head title="Stok Barang" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Stok Barang
                </h1>
                <DataTable
                    columns={[
                        {
                            id: 'photos',
                            header: 'Foto',
                            cell: ({ row }) => (
                                <div className="flex flex-wrap gap-1">
                                    {row.original.photos?.map(
                                        (photo, index) => (
                                            <a
                                                key={photo.name}
                                                href={photo.url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img
                                                    src={photo.url}
                                                    alt={`Foto ${index + 1} ${row.original.sku}`}
                                                    loading="lazy"
                                                    className="size-10 rounded border object-cover"
                                                />
                                            </a>
                                        ),
                                    )}
                                </div>
                            ),
                        },
                        ...variantColumns,
                        {
                            id: 'cost_price',
                            header: 'Harga Modal',
                            cell: ({ row }) =>
                                row.original.cost_price == null
                                    ? '–'
                                    : money(row.original.cost_price),
                        },
                        {
                            id: 'actions',
                            cell: ({ row }) => {
                                const variant = row.original;

                                return (
                                    <div className="flex flex-wrap gap-2">
                                        {!archived &&
                                            permissions.includes(
                                                'inventory.update',
                                            ) && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setForm({ variant })
                                                    }
                                                >
                                                    Edit barang
                                                </Button>
                                            )}
                                        {(
                                            [
                                                'archive',
                                                'restore',
                                                'purge',
                                            ] as const
                                        ).map((action) => {
                                            const permission = {
                                                archive: 'delete',
                                                restore: 'restore',
                                                purge: 'force-delete',
                                            }[action];

                                            return (
                                                (archived
                                                    ? action !== 'archive'
                                                    : action === 'archive') &&
                                                permissions.includes(
                                                    `inventory.${permission}`,
                                                ) && (
                                                    <Button
                                                        key={action}
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setConfirmation({
                                                                action,
                                                                variant,
                                                            })
                                                        }
                                                    >
                                                        {actionLabels[action]}
                                                    </Button>
                                                )
                                            );
                                        })}
                                    </div>
                                );
                            },
                        },
                    ]}
                    data={variants.data}
                    pageCount={variants.last_page}
                    rowCount={variants.total}
                    initialState={filters}
                    searchPlaceholder="Cari kode, nama, ukuran, warna, atau deskripsi..."
                    onStateChange={(state) => visitTable(index.url(), state)}
                    toolbar={
                        <div className="flex gap-2">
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
                                {archived ? 'Lihat stok aktif' : 'Lihat arsip'}
                            </Button>
                            {!archived &&
                                permissions.includes('inventory.create') && (
                                    <Button onClick={() => setForm({})}>
                                        Tambah Barang
                                    </Button>
                                )}
                        </div>
                    }
                />
            </div>
            {form && (
                <InventoryForm
                    variant={form.variant}
                    close={() => setForm(undefined)}
                />
            )}
            <Dialog
                open={Boolean(confirmation)}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !processingAction) {
                        setConfirmation(undefined);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {confirmation && actionLabels[confirmation.action]}{' '}
                            barang
                        </DialogTitle>
                        <DialogDescription>
                            {confirmation?.variant.sku} ·{' '}
                            {confirmation?.variant.name}
                        </DialogDescription>
                    </DialogHeader>
                    {confirmation?.action === 'purge' && (
                        <InputError message={errors.variant} />
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={processingAction}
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
                            disabled={processingAction}
                            onClick={applyAction}
                        >
                            {confirmation && actionLabels[confirmation.action]}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
