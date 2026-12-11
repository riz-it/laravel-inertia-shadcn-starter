import { useForm } from '@inertiajs/react';
import { Field } from '@/components/boutique-sales';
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
import { store, update } from '@/routes/office/customers';

export type Customer = {
    id: number;
    name: string | null;
    phone: string | null;
    address: string | null;
};

export function CustomerForm({
    customer,
    close,
}: {
    customer?: Customer;
    close: () => void;
}) {
    const form = useForm({
        name: customer?.name ?? '',
        phone: customer?.phone ?? '',
        address: customer?.address ?? '',
    });

    function submit(event: React.FormEvent) {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: close };

        if (customer) {
            form.patch(update.url(customer.id), options);
        } else {
            form.post(store.url(), options);
        }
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
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {customer ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
                    </DialogTitle>
                    <DialogDescription>
                        Isi nama atau nomor HP agar pelanggan bisa dicari di
                        Kasir.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <fieldset
                        disabled={form.processing}
                        className="grid min-w-0 gap-4"
                    >
                        <Field label="Nama pelanggan" error={form.errors.name}>
                            {(id) => (
                                <Input
                                    id={id}
                                    maxLength={120}
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                            )}
                        </Field>
                        <Field
                            label="Nomor HP / WhatsApp"
                            error={form.errors.phone}
                        >
                            {(id) => (
                                <Input
                                    id={id}
                                    type="tel"
                                    placeholder="0812… atau +62812…"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </Field>
                        <Field
                            label="Alamat (opsional)"
                            error={form.errors.address}
                        >
                            {(id) => (
                                <Textarea
                                    id={id}
                                    rows={3}
                                    maxLength={1000}
                                    value={form.data.address}
                                    onChange={(event) =>
                                        form.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </Field>
                    </fieldset>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={form.processing}
                            onClick={close}
                        >
                            Batal
                        </Button>
                        <Button disabled={form.processing}>
                            {form.processing
                                ? 'Menyimpan…'
                                : 'Simpan pelanggan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
