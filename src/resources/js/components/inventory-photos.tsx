import { ImageIcon, Undo2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Variant } from '@/components/boutique-sales';
import { Field } from '@/components/boutique-sales';
import {
    Attachment,
    AttachmentAction,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentGroup,
    AttachmentMedia,
    AttachmentTitle,
    AttachmentTrigger,
} from '@/components/ui/attachment';
import { Input } from '@/components/ui/input';

function PhotoPreview({ file }: { file: File }) {
    const image = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const preview = URL.createObjectURL(file);
        const element = image.current;

        if (element) {
            element.src = preview;
        }

        return () => URL.revokeObjectURL(preview);
    }, [file]);

    return <img ref={image} alt="" />;
}

export function InventoryPhotos({
    saved,
    files,
    removed,
    onFiles,
    onRemoved,
    errors,
    processing,
    progress,
}: {
    saved: NonNullable<Variant['photos']>;
    files: File[];
    removed: string[];
    onFiles: (files: File[]) => void;
    onRemoved: (paths: string[]) => void;
    errors: Readonly<Record<string, string | undefined>>;
    processing: boolean;
    progress?: number;
}) {
    const remaining = 5 - (saved.length - removed.length + files.length);
    const overflow = remaining < 0;

    return (
        <section className="grid gap-3 border-t pt-4">
            <Field
                label="Foto barang"
                error={
                    errors.photos ??
                    (overflow
                        ? 'Maksimal 5 foto per barang. Kurangi foto sebelum menyimpan.'
                        : undefined)
                }
            >
                {(id) => (
                    <Input
                        id={id}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        disabled={processing || remaining <= 0}
                        onChange={(event) => {
                            onFiles([
                                ...files,
                                ...Array.from(event.currentTarget.files ?? []),
                            ]);
                            event.currentTarget.value = '';
                        }}
                    />
                )}
            </Field>
            <p className="text-xs text-muted-foreground">
                Maksimal 5 foto. JPG, PNG, atau WebP hingga 1 MB per foto.
            </p>
            {Object.entries(errors)
                .filter(([key]) => key.startsWith('remove_photos'))
                .map(([key, message]) => (
                    <p key={key} className="text-sm text-destructive">
                        {message}
                    </p>
                ))}
            {(saved.length > 0 || files.length > 0) && (
                <AttachmentGroup
                    className="flex-col overflow-visible"
                    role="group"
                    aria-label="Lampiran foto"
                >
                    {saved.map((photo, index) => {
                        const deleting = removed.includes(photo.name);
                        const title = `Foto ${index + 1}`;

                        return (
                            <Attachment
                                key={photo.name}
                                className={deleting ? 'opacity-60' : undefined}
                            >
                                <AttachmentMedia variant="image">
                                    <img src={photo.url} alt="" />
                                </AttachmentMedia>
                                <AttachmentContent>
                                    <AttachmentTitle>{title}</AttachmentTitle>
                                    <AttachmentDescription>
                                        {deleting
                                            ? 'Akan dihapus saat disimpan'
                                            : 'Tersimpan'}
                                    </AttachmentDescription>
                                </AttachmentContent>
                                <AttachmentActions>
                                    <AttachmentAction
                                        disabled={processing}
                                        aria-label={
                                            deleting
                                                ? `Batal hapus ${title}`
                                                : `Hapus ${title}`
                                        }
                                        onClick={() =>
                                            onRemoved(
                                                deleting
                                                    ? removed.filter(
                                                          (path) =>
                                                              path !==
                                                              photo.name,
                                                      )
                                                    : [...removed, photo.name],
                                            )
                                        }
                                    >
                                        {deleting ? <Undo2 /> : <X />}
                                    </AttachmentAction>
                                </AttachmentActions>
                                <AttachmentTrigger
                                    href={photo.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Buka ${title}`}
                                />
                            </Attachment>
                        );
                    })}
                    {files.map((file, index) => {
                        const error = errors[`photos.${index}`];

                        return (
                            <Attachment
                                key={index}
                                state={
                                    error
                                        ? 'error'
                                        : processing
                                          ? progress === 100
                                              ? 'processing'
                                              : 'uploading'
                                          : 'idle'
                                }
                            >
                                <AttachmentMedia
                                    variant={
                                        file.type.startsWith('image/')
                                            ? 'image'
                                            : 'icon'
                                    }
                                >
                                    {file.type.startsWith('image/') ? (
                                        <PhotoPreview file={file} />
                                    ) : (
                                        <ImageIcon />
                                    )}
                                </AttachmentMedia>
                                <AttachmentContent>
                                    <AttachmentTitle>
                                        {file.name}
                                    </AttachmentTitle>
                                    <AttachmentDescription>
                                        {error ??
                                            (processing
                                                ? progress === 100
                                                    ? 'Memproses…'
                                                    : `Mengunggah ${progress ?? 0}%`
                                                : `Siap diunggah · ${Math.ceil(file.size / 1024)} KB`)}
                                    </AttachmentDescription>
                                </AttachmentContent>
                                <AttachmentActions>
                                    <AttachmentAction
                                        disabled={processing}
                                        aria-label={`Batalkan unggahan ${file.name}`}
                                        onClick={() =>
                                            onFiles(
                                                files.filter(
                                                    (_, position) =>
                                                        position !== index,
                                                ),
                                            )
                                        }
                                    >
                                        <X />
                                    </AttachmentAction>
                                </AttachmentActions>
                            </Attachment>
                        );
                    })}
                </AttachmentGroup>
            )}
        </section>
    );
}
