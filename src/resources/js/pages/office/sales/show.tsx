import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { receiptNumber } from '@/components/boutique-sales';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { report } from '@/routes/office/sales';
import { create, voidMethod } from '@/routes/office/sales';

type Sale = { id: number; receipt_html: string; voided_at: string | null };

export default function Receipt({
    sale,
    whatsapp,
}: {
    sale: Sale;
    whatsapp: string | null;
}) {
    const { permissions } = usePage().props;
    const [confirm, setConfirm] = useState(false);
    const [processing, setProcessing] = useState(false);

    return (
        <>
            <Head title={receiptNumber(sale.id)} />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap gap-2 print:hidden">
                    {permissions.includes('sales.create') && (
                        <Button asChild variant="outline">
                            <Link href={create.url()}>Transaksi baru</Link>
                        </Button>
                    )}
                    {permissions.includes('sales-reports.view') && (
                        <Button asChild variant="outline">
                            <Link href={report.url()}>Laporan penjualan</Link>
                        </Button>
                    )}
                    {!sale.voided_at && (
                        <Button
                            variant="outline"
                            onClick={() => window.print()}
                        >
                            Cetak nota
                        </Button>
                    )}
                    {whatsapp && (
                        <Button asChild>
                            <a
                                href={whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Buka WhatsApp
                            </a>
                        </Button>
                    )}
                </div>
                {!sale.voided_at && !whatsapp && (
                    <p className="text-sm text-muted-foreground print:hidden">
                        Nomor WhatsApp pelanggan belum diisi pada transaksi ini.
                    </p>
                )}
                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>{receiptNumber(sale.id)}</CardTitle>
                        {sale.voided_at && (
                            <p className="font-medium text-destructive">
                                Transaksi dibatalkan
                            </p>
                        )}
                    </CardHeader>
                    <CardContent>
                        <div
                            className="space-y-2 break-words [&_h2]:text-lg [&_h2]:font-semibold [&_ol]:list-decimal [&_ul]:list-disc"
                            dangerouslySetInnerHTML={{
                                __html: sale.receipt_html,
                            }}
                        />
                    </CardContent>
                </Card>
                {!sale.voided_at && permissions.includes('sales.void') && (
                    <Button
                        variant="outline"
                        className="w-fit print:hidden"
                        onClick={() => setConfirm(true)}
                    >
                        Batalkan transaksi
                    </Button>
                )}
            </div>
            <Dialog
                open={confirm}
                onOpenChange={(open) => {
                    if (!processing) {
setConfirm(open);
}
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Batalkan {receiptNumber(sale.id)}?
                        </DialogTitle>
                        <DialogDescription>
                            Stok dikembalikan dan penjualan dikeluarkan dari
                            omzet. Jika uang sudah diterima, lakukan
                            pengembalian melalui metode pembayaran terkait.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={processing}
                            onClick={() => setConfirm(false)}
                        >
                            Kembali
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={processing}
                            onClick={() => {
                                setProcessing(true);
                                router.patch(
                                    voidMethod.url(sale.id),
                                    {},
                                    {
                                        preserveScroll: true,
                                        onSuccess: () => setConfirm(false),
                                        onFinish: () => setProcessing(false),
                                    },
                                );
                            }}
                        >
                            Batalkan transaksi
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
