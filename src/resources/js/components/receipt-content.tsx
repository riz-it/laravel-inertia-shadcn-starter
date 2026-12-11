export function ReceiptContent({ html }: { html: string }) {
    return (
        <div
            className="space-y-2 wrap-break-word [&_h2]:text-lg [&_h2]:font-semibold [&_ol]:list-decimal [&_ul]:list-disc"
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
