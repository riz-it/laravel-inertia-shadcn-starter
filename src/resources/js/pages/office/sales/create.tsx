import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Field, money, variantColumns, visitTable } from '@/components/boutique-sales';
import type { Methods, Page, Variant } from '@/components/boutique-sales';
import { DataTable } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { create, store } from '@/routes/office/sales';

type CartLine = { variant: Variant; quantity: string };

export default function Cashier({
    variants,
    filters,
    methods,
    checkoutKey,
}: {
    variants: Page<Variant>;
    filters: DataTableState;
    methods: Methods;
    checkoutKey: string;
}) {
    const [cart, setCart] = useState<CartLine[]>([]);
    const form = useForm({
        checkout_key: checkoutKey,
        customer: '',
        phone: '',
        payment_method: 'cash',
        paid: '',
        items: [] as { id: number; price: number; quantity: string }[],
    });

    const total = cart.reduce(
        (sum, line) => sum + line.variant.price * Number(line.quantity),
        0,
    );
    const cash = form.data.payment_method === 'cash';

    function add(variant: Variant) {
        setCart((current) => {
            const line = current.find(
                (entry) => entry.variant.id === variant.id,
            );

            if (!line) {
return [...current, { variant, quantity: '1' }];
}

            return current.map((entry) =>
                entry === line
                    ? {
                          variant,
                          quantity: String(
                              Math.min(
                                  variant.stock,
                                  1000,
                                  Number(entry.quantity) + 1,
                              ),
                          ),
                      }
                    : entry,
            );
        });
        form.clearErrors();
    }

    function submit(event: React.FormEvent) {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            paid: cash ? data.paid : '',
            items: cart.map(({ variant, quantity }) => ({
                id: variant.id,
                price: variant.price,
                quantity,
            })),
        }));
        form.post(store.url(), { preserveScroll: true, replace: true });
    }

    return (
        <>
            <Head title="Kasir" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">Kasir</h1>
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
                    <div className="min-w-0 overflow-x-auto">
                        <DataTable
                            columns={[
                                ...variantColumns,
                                {
                                    id: 'add',
                                    cell: ({ row }) => (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={
                                                form.processing ||
                                                (cart.length >= 50 &&
                                                    !cart.some(
                                                        (line) =>
                                                            line.variant.id ===
                                                            row.original.id,
                                                    ))
                                            }
                                            onClick={() => add(row.original)}
                                        >
                                            Tambah
                                        </Button>
                                    ),
                                },
                            ]}
                            data={variants.data}
                            pageCount={variants.last_page}
                            rowCount={variants.total}
                            initialState={filters}
                            searchPlaceholder="Cari barang atau SKU..."
                            onStateChange={(state) =>
                                visitTable(create.url(), state)
                            }
                        />
                    </div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Keranjang</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit}>
                                <fieldset
                                    disabled={form.processing}
                                    className="grid min-w-0 gap-4"
                                >
                                    {cart.length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            Tambahkan barang dari katalog.
                                        </p>
                                    )}
                                    {cart.map(
                                        ({ variant, quantity }, index) => (
                                            <div
                                                key={variant.id}
                                                className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2 border-b pb-3"
                                            >
                                                <div>
                                                    <p className="font-medium">
                                                        {variant.name}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {variant.sku} ·{' '}
                                                        {variant.size}
                                                        {variant.color &&
                                                            ` · ${variant.color}`}
                                                    </p>
                                                    <p className="text-sm">
                                                        {money(
                                                            variant.price *
                                                                Number(
                                                                    quantity,
                                                                ),
                                                        )}
                                                    </p>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setCart((current) =>
                                                                current.filter(
                                                                    (entry) =>
                                                                        entry
                                                                            .variant
                                                                            .id !==
                                                                        variant.id,
                                                                ),
                                                            );
                                                            form.clearErrors();
                                                        }}
                                                    >
                                                        Hapus
                                                    </Button>
                                                </div>
                                                <Field
                                                    label="Qty"
                                                    error={
                                                        form.errors[
                                                            `items.${index}.quantity`
                                                        ]
                                                    }
                                                >
                                                    {(id) => (
                                                        <Input
                                                            id={id}
                                                            type="number"
                                                            min={1}
                                                            max={Math.min(
                                                                variant.stock,
                                                                1000,
                                                            )}
                                                            required
                                                            value={quantity}
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const nextQuantity =
                                                                    event.target
                                                                        .value;
                                                                setCart(
                                                                    (current) =>
                                                                        current.map(
                                                                            (
                                                                                entry,
                                                                            ) =>
                                                                                entry
                                                                                    .variant
                                                                                    .id ===
                                                                                variant.id
                                                                                    ? {
                                                                                          ...entry,
                                                                                          quantity:
                                                                                              nextQuantity,
                                                                                      }
                                                                                    : entry,
                                                                        ),
                                                                );
                                                            }}
                                                        />
                                                    )}
                                                </Field>
                                            </div>
                                        ),
                                    )}
                                    <InputError message={form.errors.items} />
                                    <Field
                                        label="Nama pelanggan (opsional)"
                                        error={form.errors.customer}
                                    >
                                        {(id) => (
                                            <Input
                                                id={id}
                                                value={form.data.customer}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'customer',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        )}
                                    </Field>
                                    <Field
                                        label="Nomor WhatsApp (opsional)"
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
                                        label="Metode pembayaran"
                                        error={form.errors.payment_method}
                                    >
                                        {(id) => (
                                            <Select
                                                value={form.data.payment_method}
                                                disabled={form.processing}
                                                onValueChange={(value) =>
                                                    form.setData(
                                                        'payment_method',
                                                        value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    id={id}
                                                    className="w-full"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(
                                                        methods,
                                                    ).map(([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    </Field>
                                    <p className="flex justify-between font-semibold">
                                        <span>Total</span>
                                        <span>{money(total)}</span>
                                    </p>
                                    {cash ? (
                                        <>
                                            <Field
                                                label="Uang diterima (Rp)"
                                                error={form.errors.paid}
                                            >
                                                {(id) => (
                                                    <Input
                                                        id={id}
                                                        type="number"
                                                        min={total}
                                                        required
                                                        value={form.data.paid}
                                                        onChange={(event) =>
                                                            form.setData(
                                                                'paid',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    />
                                                )}
                                            </Field>
                                            <p className="flex justify-between text-sm">
                                                <span>Kembalian</span>
                                                <span>
                                                    {money(
                                                        Math.max(
                                                            0,
                                                            Number(
                                                                form.data.paid,
                                                            ) - total,
                                                        ),
                                                    )}
                                                </span>
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            Pastikan pembayaran sudah diterima
                                            sebelum menyimpan transaksi.
                                        </p>
                                    )}
                                    <Button
                                        disabled={
                                            form.processing || cart.length === 0
                                        }
                                    >
                                        {form.processing
                                            ? 'Menyimpan…'
                                            : 'Simpan dan buka nota'}
                                    </Button>
                                </fieldset>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
