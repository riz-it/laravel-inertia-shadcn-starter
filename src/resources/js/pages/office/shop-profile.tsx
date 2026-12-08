import { Head, useForm } from '@inertiajs/react';
import { Field } from '@/components/boutique-sales';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { update } from '@/routes/office/shop-profile';

type Shop = { name: string; address: string; phone: string; template: string };

export default function ShopSettings({
    shop,
    variables,
}: {
    shop: Shop;
    variables: string[];
}) {
    const form = useForm(shop);

    return (
        <>
            <Head title="Profil Perusahaan & Nota" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="font-heading text-xl font-medium">
                    Profil Perusahaan & Nota
                </h1>
                <form
                    className="grid max-w-5xl gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.patch(update.url(), {
                            preserveScroll: true,
                            onSuccess: () => form.setDefaults(),
                        });
                    }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>Profil perusahaan</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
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
                            <Field label="Alamat" error={form.errors.address}>
                                {(id) => (
                                    <Textarea
                                        id={id}
                                        maxLength={500}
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
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Template nota</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <Field
                                label="Sumber HTML"
                                error={form.errors.template}
                            >
                                {(id) => (
                                    <Textarea
                                        id={id}
                                        required
                                        maxLength={5000}
                                        spellCheck={false}
                                        rows={12}
                                        className="font-mono"
                                        value={form.data.template}
                                        onChange={(event) =>
                                            form.setData(
                                                'template',
                                                event.target.value,
                                            )
                                        }
                                    />
                                )}
                            </Field>
                            <p className="text-sm text-muted-foreground">
                                Gunakan tag seperti &lt;p&gt;, &lt;br&gt;,
                                &lt;h2&gt;, dan &lt;strong&gt; tanpa atribut.
                                WhatsApp menggunakan teks dari template ini.
                                Perubahan berlaku untuk transaksi berikutnya.
                            </p>
                            <div
                                className="flex flex-wrap gap-2"
                                aria-label="Variabel template"
                            >
                                {variables.map((variable) => (
                                    <Button
                                        key={variable}
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="font-mono"
                                        onClick={() =>
                                            form.setData(
                                                'template',
                                                `${form.data.template}{{${variable}}}`,
                                            )
                                        }
                                    >{`{{${variable}}}`}</Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    <Button
                        className="w-fit"
                        disabled={form.processing || !form.isDirty}
                    >
                        Simpan pengaturan
                    </Button>
                </form>
            </div>
        </>
    );
}
