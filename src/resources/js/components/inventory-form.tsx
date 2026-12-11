import { useForm } from '@inertiajs/react';
import { Field } from '@/components/boutique-sales';
import type { Variant } from '@/components/boutique-sales';
import { InventoryPhotos } from '@/components/inventory-photos';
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
import { Textarea } from '@/components/ui/textarea';
import { store, update } from '@/routes/office/inventory';

export function InventoryForm({
    variant,
    close,
}: {
    variant?: Variant;
    close: () => void;
}) {
    const form = useForm({
        sku: variant?.sku ?? '',
        name: variant?.name ?? '',
        size: variant?.size ?? '',
        color: variant?.color ?? '',
        description: variant?.description ?? '',
        cost_price:
            variant?.cost_price == null ? '' : String(variant.cost_price),
        price: variant ? String(variant.price) : '',
        stock_delta: '0',
        photos: [] as File[],
        remove_photos: [] as string[],
    });
    const savedPhotos = variant?.photos ?? [];
    const photoCount =
        savedPhotos.length -
        form.data.remove_photos.length +
        form.data.photos.length;

    function submit(event: React.FormEvent) {
        event.preventDefault();

        if (form.processing || photoCount > 5) {
            return;
        }

        form.transform((data) =>
            variant ? { ...data, _method: 'PATCH' } : data,
        );
        form.post(variant ? update.url(variant.id) : store.url(), {
            preserveScroll: true,
            onSuccess: close,
        });
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) {
                    close();
                }
            }}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {variant ? 'Edit Barang' : 'Tambah Barang'}
                    </DialogTitle>
                    <DialogDescription>
                        Satu kode barang untuk setiap kombinasi model, warna,
                        dan ukuran.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <fieldset
                        disabled={form.processing}
                        className="grid min-w-0 gap-4 sm:grid-cols-2"
                    >
                        {(
                            [
                                ['name', 'Nama barang'],
                                ['sku', 'Kode barang'],
                                ['size', 'Ukuran'],
                                ['color', 'Warna (opsional)'],
                                ['cost_price', 'Harga modal per unit (Rp)'],
                                ['price', 'Harga jual per unit (Rp)'],
                                [
                                    'stock_delta',
                                    variant
                                        ? `Penyesuaian stok (saat ini ${variant.stock} pcs)`
                                        : 'Stok awal',
                                ],
                            ] as const
                        ).map(([key, label]) => {
                            const numeric = [
                                'price',
                                'cost_price',
                                'stock_delta',
                            ].includes(key);

                            return (
                                <Field
                                    key={key}
                                    label={label}
                                    error={form.errors[key]}
                                >
                                    {(id) => (
                                        <Input
                                            id={id}
                                            type={numeric ? 'number' : 'text'}
                                            min={
                                                key === 'price'
                                                    ? 1
                                                    : variant &&
                                                        key === 'stock_delta'
                                                      ? undefined
                                                      : 0
                                            }
                                            placeholder={
                                                key === 'sku'
                                                    ? 'Contoh: BLUS-PUTIH-M'
                                                    : undefined
                                            }
                                            value={form.data[key]}
                                            required={
                                                key !== 'color' &&
                                                key !== 'cost_price'
                                            }
                                            onChange={(event) =>
                                                form.setData(
                                                    key,
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    )}
                                </Field>
                            );
                        })}
                    </fieldset>
                    {variant && (
                        <p className="text-xs text-muted-foreground">
                            Isi 5 untuk menambah 5 pcs atau -5 untuk mengurangi
                            5 pcs.
                        </p>
                    )}
                    <Field
                        label="Deskripsi (opsional)"
                        error={form.errors.description}
                    >
                        {(id) => (
                            <Textarea
                                id={id}
                                rows={3}
                                maxLength={2000}
                                disabled={form.processing}
                                placeholder="Contoh: Blus linen dengan kancing depan."
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </Field>
                    <InventoryPhotos
                        saved={savedPhotos}
                        files={form.data.photos}
                        removed={form.data.remove_photos}
                        onFiles={(files) => {
                            form.setData('photos', files);
                            form.clearErrors(
                                'photos',
                                ...Object.keys(form.errors).filter(
                                    (key): key is `photos.${number}` =>
                                        key.startsWith('photos.'),
                                ),
                            );
                        }}
                        onRemoved={(paths) => {
                            form.setData('remove_photos', paths);
                            form.clearErrors('photos');
                        }}
                        errors={form.errors}
                        processing={form.processing}
                        progress={form.progress?.percentage}
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={form.processing}
                            onClick={close}
                        >
                            Batal
                        </Button>
                        <Button disabled={form.processing || photoCount > 5}>
                            {form.processing ? 'Menyimpan…' : 'Simpan barang'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
