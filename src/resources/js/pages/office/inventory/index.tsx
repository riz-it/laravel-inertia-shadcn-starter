import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Field, variantColumns, visitTable } from '@/components/boutique-sales';
import type { Page, Variant } from '@/components/boutique-sales';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    destroy,
    forceDelete,
    index,
    restore,
    store,
    update,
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
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Variant>();
    const [confirmation, setConfirmation] = useState<{
        action: Action;
        variant: Variant;
    }>();
    const [processingAction, setProcessingAction] = useState(false);
    const form = useForm({
        sku: '',
        name: '',
        size: '',
        color: '',
        price: '',
        stock_delta: '0',
    });
    const archived = filters.archived === 'yes';

    function open(variant?: Variant) {
        setEditing(variant);
        form.clearErrors();
        form.setData({
            sku: variant?.sku ?? '',
            name: variant?.name ?? '',
            size: variant?.size ?? '',
            color: variant?.color ?? '',
            price: variant ? String(variant.price) : '',
            stock_delta: '0',
        });
        setFormOpen(true);
    }

    function save(event: React.FormEvent) {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setFormOpen(false),
        };

        if (editing) {
            form.patch(update.url(editing.id), options);
        } else {
            form.post(store.url(), options);
        }
    }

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
                        ...variantColumns,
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
                                                        open(variant)
                                                    }
                                                >
                                                    Edit / stok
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
                    searchPlaceholder="Cari SKU, nama, warna, ukuran..."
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
                                permissions.includes(
                                    'inventory.create',
                                ) && (
                                    <Button onClick={() => open()}>
                                        Tambah SKU
                                    </Button>
                                )}
                        </div>
                    }
                />
            </div>
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Edit SKU' : 'Tambah SKU'}
                        </DialogTitle>
                        <DialogDescription>
                            Satu SKU untuk setiap kombinasi barang, warna, dan
                            ukuran.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={save} className="grid gap-4">
                        {(
                            [
                                ['sku', 'SKU'],
                                ['name', 'Nama barang'],
                                ['size', 'Ukuran'],
                                ['color', 'Warna'],
                                ['price', 'Harga jual (Rp)'],
                                [
                                    'stock_delta',
                                    editing
                                        ? `Penyesuaian stok (stok saat ini: ${editing.stock})`
                                        : 'Stok awal',
                                ],
                            ] as const
                        ).map(([key, label]) => (
                            <Field
                                key={key}
                                label={label}
                                error={form.errors[key]}
                            >
                                {(id) => (
                                    <Input
                                        id={id}
                                        type={
                                            key === 'price' ||
                                            key === 'stock_delta'
                                                ? 'number'
                                                : 'text'
                                        }
                                        value={form.data[key]}
                                        required={key !== 'color'}
                                        onChange={(event) =>
                                            form.setData(
                                                key,
                                                event.target.value,
                                            )
                                        }
                                    />
                                )}
                            </Field>
                        ))}
                        {editing && (
                            <p className="text-sm text-muted-foreground">
                                Isi 5 untuk menambah 5 pcs atau -5 untuk
                                mengurangi 5 pcs.
                            </p>
                        )}
                        <DialogFooter>
                            <Button disabled={form.processing}>Simpan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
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
                            SKU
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
