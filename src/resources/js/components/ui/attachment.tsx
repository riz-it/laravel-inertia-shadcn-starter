import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Attachment({
    state = 'done',
    orientation = 'horizontal',
    className,
    ...props
}: ComponentProps<'div'> & {
    state?: 'idle' | 'uploading' | 'processing' | 'error' | 'done';
    orientation?: 'horizontal' | 'vertical';
}) {
    return (
        <div
            data-slot="attachment"
            data-state={state}
            data-orientation={orientation}
            className={cn(
                'group/attachment relative flex min-w-0 items-center gap-3 rounded-lg border bg-card p-2.5 text-card-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[state=error]:border-destructive/60',
                className,
            )}
            {...props}
        />
    );
}

export function AttachmentMedia({
    variant = 'icon',
    className,
    ...props
}: ComponentProps<'div'> & { variant?: 'icon' | 'image' }) {
    return (
        <div
            data-slot="attachment-media"
            className={cn(
                'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground group-data-[orientation=vertical]/attachment:aspect-video group-data-[orientation=vertical]/attachment:h-auto group-data-[orientation=vertical]/attachment:w-full',
                variant === 'image' && '[&_img]:size-full [&_img]:object-cover',
                className,
            )}
            {...props}
        />
    );
}

export function AttachmentContent({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('min-w-0 flex-1', className)} {...props} />;
}

export function AttachmentTitle({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'truncate text-sm font-medium group-data-[state=processing]/attachment:animate-pulse group-data-[state=uploading]/attachment:animate-pulse motion-reduce:animate-none',
                className,
            )}
            {...props}
        />
    );
}

export function AttachmentDescription({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('text-xs text-muted-foreground', className)} {...props} />;
}

export function AttachmentActions({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('relative z-10 flex shrink-0 gap-1', className)} {...props} />;
}

export function AttachmentAction(props: ComponentProps<typeof Button>) {
    return <Button type="button" size="icon-sm" variant="ghost" {...props} />;
}

export function AttachmentTrigger({ className, ...props }: ComponentProps<'a'>) {
    return (
        <a
            className={cn('absolute inset-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none', className)}
            {...props}
        />
    );
}

export function AttachmentGroup({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('flex snap-x gap-2 overflow-x-auto p-1', className)} {...props} />;
}
