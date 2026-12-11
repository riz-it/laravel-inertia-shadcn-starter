import { Head, useForm } from '@inertiajs/react';
import { Building2, MessageCircle, ReceiptText } from 'lucide-react';
import { useRef, useState } from 'react';
import { Field } from '@/components/boutique-sales';
import { ReceiptPreview } from '@/components/receipt-preview';
import type { ReceiptDraft } from '@/components/receipt-preview';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { update } from '@/routes/office/shop-profile';

const receiptTabs = [
    { channel: 'print', field: 'template', title: 'Nota Cetak' },
    { channel: 'whatsapp', field: 'whatsapp_template', title: 'Nota WhatsApp' },
] as const;

const variableGroups = [
    {
        title: 'Perusahaan',
        keys: ['nama_perusahaan', 'alamat_perusahaan', 'telepon_perusahaan'],
    },
    {
        title: 'Transaksi',
        keys: ['nomor_nota', 'tanggal', 'pelanggan', 'metode_pembayaran'],
    },
    {
        title: 'Barang & pembayaran',
        keys: ['daftar_barang', 'total', 'dibayar', 'kembalian'],
    },
];

export default function ShopSettings({
    shop,
    variables,
}: {
    shop: ReceiptDraft;
    variables: string[];
}) {
    const form = useForm(shop);
    const editor = useRef<HTMLTextAreaElement>(null);
    const [tab, setTab] = useState('company');

    function save(event: React.FormEvent) {
        event.preventDefault();
        form.patch(update.url(), {
            preserveScroll: true,
            onSuccess: () => form.setDefaults(),
            onError: (errors) =>
                setTab(
                    errors.name || errors.address || errors.phone
                        ? 'company'
                        : errors.template
                          ? 'print'
                          : 'whatsapp',
                ),
        });
    }

    function insert(field: 'template' | 'whatsapp_template', variable: string) {
        const tag = `{{${variable}}}`;
        const start = editor.current?.selectionStart ?? form.data[field].length;
        const end = editor.current?.selectionEnd ?? start;
        const draft =
            form.data[field].slice(0, start) +
            tag +
            form.data[field].slice(end);

        if (draft.length > 5000) {
            form.setError(field, 'Template nota maksimal 5.000 karakter.');

            return;
        }

        form.clearErrors(field);
        form.setData(field, draft);
        requestAnimationFrame(() => {
            editor.current?.focus();
            editor.current?.setSelectionRange(
                start + tag.length,
                start + tag.length,
            );
        });
    }

    return (
        <>
            <Head title="Profil Perusahaan & Nota" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Profil Perusahaan & Nota
                </h1>
                <form className="grid w-full min-w-0 gap-4" onSubmit={save}>
                    <Tabs value={tab} onValueChange={setTab} className="gap-4">
                        <TabsList
                            aria-label="Pengaturan perusahaan dan nota"
                            className="h-auto max-w-full flex-wrap justify-start"
                        >
                            <TabsTrigger value="company">
                                <Building2 /> Profil Perusahaan
                            </TabsTrigger>
                            <TabsTrigger value="print">
                                <ReceiptText /> Nota Cetak
                            </TabsTrigger>
                            <TabsTrigger value="whatsapp">
                                <MessageCircle /> Nota WhatsApp
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="company">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Informasi Perusahaan</CardTitle>
                                    <CardDescription>
                                        Informasi ini dapat ditampilkan di nota
                                        dan pesan WhatsApp.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Nama perusahaan"
                                        error={form.errors.name}
                                    >
                                        {(id) => (
                                            <Input
                                                id={id}
                                                required
                                                maxLength={150}
                                                value={form.data.name}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'name',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        )}
                                    </Field>
                                    <Field
                                        label="Telepon perusahaan"
                                        error={form.errors.phone}
                                    >
                                        {(id) => (
                                            <Input
                                                id={id}
                                                type="tel"
                                                maxLength={40}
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
                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Alamat perusahaan"
                                            error={form.errors.address}
                                        >
                                            {(id) => (
                                                <Textarea
                                                    id={id}
                                                    maxLength={500}
                                                    rows={3}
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
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {receiptTabs.map(({ channel, field, title }) => (
                            <TabsContent key={channel} value={channel}>
                                <Card>
                                    <CardHeader>
                                        <CardTitle>{title}</CardTitle>
                                        <CardDescription>
                                            Perubahan berlaku untuk transaksi
                                            berikutnya.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                                        <div className="grid content-start gap-3">
                                            <Field
                                                label={
                                                    channel === 'print'
                                                        ? 'Editor template HTML'
                                                        : 'Editor pesan WhatsApp'
                                                }
                                                error={form.errors[field]}
                                            >
                                                {(id) => (
                                                    <Textarea
                                                        id={id}
                                                        ref={editor}
                                                        required
                                                        maxLength={5000}
                                                        spellCheck={false}
                                                        rows={15}
                                                        className="font-mono text-sm"
                                                        value={form.data[field]}
                                                        onChange={(event) => {
                                                            form.clearErrors(
                                                                field,
                                                            );
                                                            form.setData(
                                                                field,
                                                                event.target
                                                                    .value,
                                                            );
                                                        }}
                                                    />
                                                )}
                                            </Field>
                                            <p className="text-xs text-muted-foreground">
                                                {channel === 'print'
                                                    ? 'Gunakan tag sederhana seperti <p>, <br>, <h2>, dan <strong> tanpa atribut.'
                                                    : 'Gunakan teks dengan baris baru. Untuk cetak tebal di WhatsApp, apit teks dengan tanda bintang, misalnya *Total*.'}
                                            </p>
                                            <section className="grid content-start gap-4 rounded-lg border bg-muted/40 p-4">
                                                <div>
                                                    <h2 className="text-sm font-medium">
                                                        Variabel template
                                                    </h2>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Klik variabel untuk
                                                        menyisipkannya di posisi
                                                        kursor.
                                                    </p>
                                                </div>
                                                {variableGroups.map(
                                                    ({ title, keys }) => (
                                                        <div
                                                            key={title}
                                                            className="grid gap-1.5"
                                                        >
                                                            <h3 className="text-xs font-medium text-muted-foreground">
                                                                {title}
                                                            </h3>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {keys
                                                                    .filter(
                                                                        (key) =>
                                                                            variables.includes(
                                                                                key,
                                                                            ),
                                                                    )
                                                                    .map(
                                                                        (
                                                                            key,
                                                                        ) => (
                                                                            <Button
                                                                                key={
                                                                                    key
                                                                                }
                                                                                type="button"
                                                                                size="xs"
                                                                                variant="outline"
                                                                                className="font-mono"
                                                                                onClick={() =>
                                                                                    insert(
                                                                                        field,
                                                                                        key,
                                                                                    )
                                                                                }
                                                                            >
                                                                                {`{{${key}}}`}
                                                                            </Button>
                                                                        ),
                                                                    )}
                                                            </div>
                                                        </div>
                                                    ),
                                                )}
                                            </section>
                                        </div>
                                        <ReceiptPreview
                                            draft={form.data}
                                            channel={channel}
                                        />
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        ))}
                    </Tabs>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Button disabled={form.processing || !form.isDirty}>
                            {form.processing
                                ? 'Menyimpan…'
                                : 'Simpan pengaturan'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
