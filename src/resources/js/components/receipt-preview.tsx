import { useHttp } from '@inertiajs/react';
import { useEffect, useEffectEvent, useState } from 'react';
import { ReceiptContent } from '@/components/receipt-content';
import { preview } from '@/routes/office/shop-profile';

export type ReceiptDraft = {
    name: string;
    address: string;
    phone: string;
    template: string;
    whatsapp_template: string;
};

export type ReceiptChannel = 'print' | 'whatsapp';

type Receipt = { receipt_html: string; receipt_text: string };
type PreviewState =
    | { draft: ReceiptDraft; receipt: Receipt }
    | { draft: ReceiptDraft; errors: string[] };

export function ReceiptPreview({
    draft,
    channel,
}: {
    draft: ReceiptDraft;
    channel: ReceiptChannel;
}) {
    const request = useHttp<
        ReceiptDraft & { channel: ReceiptChannel },
        Receipt
    >({ ...draft, channel });
    const [result, setResult] = useState<PreviewState>();

    const load = useEffectEvent(
        (submitted: ReceiptDraft, signal: AbortSignal) => {
            function showErrors(errors: string[]) {
                if (!signal.aborted) {
                    setResult({ draft: submitted, errors });
                }
            }

            function showTransportError() {
                showErrors([
                    'Preview gagal dimuat. Coba ubah draf untuk memuat ulang.',
                ]);

                return false;
            }

            request.transform(() => ({ ...submitted, channel }));
            void request
                .post(preview.url(), {
                    onSuccess: (receipt) => {
                        if (!signal.aborted) {
                            setResult({ draft: submitted, receipt });
                        }
                    },
                    onError: (errors) => showErrors(Object.values(errors)),
                    onHttpException: showTransportError,
                    onNetworkError: showTransportError,
                })
                .catch(() => {
                    // Validation and transport errors are shown in the preview panel.
                });
        },
    );
    const cancel = useEffectEvent(() => request.cancel());

    useEffect(() => {
        const pending = new AbortController();
        const timer = window.setTimeout(() => load(draft, pending.signal), 350);

        return () => {
            window.clearTimeout(timer);
            pending.abort();
            cancel();
        };
    }, [draft, channel]);

    const current = result?.draft === draft ? result : undefined;
    const receipt =
        current && 'receipt' in current ? current.receipt : undefined;

    return (
        <section
            className="grid min-w-0 content-start gap-3"
            aria-labelledby="receipt-preview-title"
        >
            <div>
                <h2 id="receipt-preview-title" className="text-sm font-medium">
                    Preview Nota
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                    Draf saat ini dengan data transaksi contoh.
                </p>
            </div>
            {!current && (
                <p role="status" className="text-sm text-muted-foreground">
                    Memuat preview…
                </p>
            )}
            {current && 'errors' in current && (
                <ul
                    role="alert"
                    className="list-disc space-y-1 pl-5 text-sm text-destructive"
                >
                    {current.errors.map((message, index) => (
                        <li key={index}>{message}</li>
                    ))}
                </ul>
            )}
            {receipt && (
                <div className="rounded-lg border bg-muted/40 p-4">
                    {channel === 'print' ? (
                        <div className="mx-auto max-w-sm rounded-md border bg-card p-5 text-sm text-card-foreground shadow-sm">
                            <ReceiptContent html={receipt.receipt_html} />
                        </div>
                    ) : (
                        <pre className="font-sans text-sm wrap-break-word whitespace-pre-wrap">
                            {receipt.receipt_text}
                        </pre>
                    )}
                </div>
            )}
        </section>
    );
}
