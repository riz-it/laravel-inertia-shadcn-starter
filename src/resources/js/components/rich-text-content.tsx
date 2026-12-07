import { cn } from '@/lib/utils';

type RichTextContentProps = {
    html: string;
    className?: string;
};

/**
 * Render HTML that has already been sanitized by the backend rich-text flow.
 */
export function RichTextContent({ html, className }: RichTextContentProps) {
    return (
        <div
            className={cn(
                'leading-relaxed break-words whitespace-normal [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:my-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:my-1 [&_ul]:my-2 [&_ul]:ml-5 [&_ul]:list-disc',
                className,
            )}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
