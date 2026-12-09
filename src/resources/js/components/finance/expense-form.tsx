import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Field } from '@/components/boutique-sales';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { store, update } from '@/routes/office/expenses';

export type Expense = {
    id: number;
    spent_on: string;
    description: string;
    amount: number;
};

export function ExpenseForm({
    expense,
    today,
    onClose,
}: {
    expense?: Expense;
    today: string;
    onClose: () => void;
}) {
    const form = useForm({
        spent_on: expense?.spent_on ?? today,
        description: expense?.description ?? '',
        amount: expense ? String(expense.amount) : '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        const options = { preserveScroll: true, onSuccess: onClose };

        if (expense) {
            form.patch(update.url(expense.id), options);
        } else {
            form.post(store.url(), options);
        }
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !form.processing && onClose()}
        >
            <DialogContent aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>
                        {expense ? 'Edit pengeluaran' : 'Catat pengeluaran'}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    {(
                        [
                            ['spent_on', 'Tanggal pengeluaran', 'date'],
                            ['description', 'Keterangan', 'text'],
                            ['amount', 'Nominal (Rp)', 'number'],
                        ] as const
                    ).map(([key, label, type]) => (
                        <Field key={key} label={label} error={form.errors[key]}>
                            {(id) => (
                                <Input
                                    id={id}
                                    type={type}
                                    value={form.data[key]}
                                    onChange={(event) =>
                                        form.setData(key, event.target.value)
                                    }
                                />
                            )}
                        </Field>
                    ))}
                    <DialogFooter>
                        <Button disabled={form.processing}>Simpan</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
