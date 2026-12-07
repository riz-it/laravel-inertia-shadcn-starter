import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Heading2,
    Heading3,
    Italic,
    Link2,
    List,
    ListOrdered,
    Redo2,
    Underline as UnderlineIcon,
    Undo2,
} from 'lucide-react';
import { useEffect } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
};

function escapeHtml(value: string): string {
    const element = document.createElement('div');
    element.textContent = value;

    return element.innerHTML;
}

function normalizeEditorContent(value: string): string {
    if (value.trim() === '') {
        return '';
    }

    if (/<(?:a|br|em|h[2-3]|li|ol|p|strong|u|ul)(?:\s|>)/i.test(value)) {
        return value;
    }

    return value
        .split(/\r?\n/)
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join('');
}

type ToolbarButtonProps = {
    label: string;
    onClick: () => void;
    active?: boolean;
    disabled?: boolean;
    children: React.ReactNode;
};

function ToolbarButton({
    label,
    onClick,
    active = false,
    disabled = false,
    children,
}: ToolbarButtonProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    type="button"
                    variant={active ? 'secondary' : 'ghost'}
                    size="icon-sm"
                    aria-label={label}
                    onClick={onClick}
                    disabled={disabled}
                >
                    {children}
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}

export function RichTextEditor({
    id,
    value,
    onChange,
    error,
    placeholder,
}: Props) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [2, 3] } }),
            Underline,
            Link.configure({
                autolink: false,
                linkOnPaste: false,
                openOnClick: false,
                HTMLAttributes: {
                    rel: 'nofollow noopener noreferrer',
                    target: '_blank',
                },
            }),
        ],
        content: normalizeEditorContent(value),
        editorProps: {
            attributes: {
                id,
                class: 'min-h-36 px-3 py-2 text-sm outline-none',
                'data-placeholder': placeholder ?? '',
            },
        },
        onUpdate: ({ editor: updatedEditor }) => {
            onChange(updatedEditor.getHTML());
        },
    });

    useEffect(() => {
        if (!editor || editor.isDestroyed) {
            return;
        }

        const normalizedValue = normalizeEditorContent(value);

        if (normalizedValue !== editor.getHTML()) {
            editor.commands.setContent(normalizedValue, { emitUpdate: false });
        }
    }, [editor, value]);

    const setLink = () => {
        if (!editor) {
            return;
        }

        const currentHref = editor.getAttributes('link').href ?? '';
        const href = window.prompt('Masukkan URL link', currentHref);

        if (href === null) {
            return;
        }

        if (href.trim() === '') {
            editor.chain().focus().unsetLink().run();

            return;
        }

        editor
            .chain()
            .focus()
            .extendMarkRange('link')
            .setLink({ href: href.trim() })
            .run();
    };

    return (
        <div className="grid gap-2">
            <TooltipProvider>
                <div className="flex flex-wrap items-center gap-0.5 rounded-t-md border border-b-0 border-input bg-muted/40 p-1">
                    <ToolbarButton
                        label="Tebal"
                        onClick={() =>
                            editor?.chain().focus().toggleBold().run()
                        }
                        active={editor?.isActive('bold')}
                        disabled={!editor}
                    >
                        <Bold />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Miring"
                        onClick={() =>
                            editor?.chain().focus().toggleItalic().run()
                        }
                        active={editor?.isActive('italic')}
                        disabled={!editor}
                    >
                        <Italic />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Garis bawah"
                        onClick={() =>
                            editor?.chain().focus().toggleUnderline().run()
                        }
                        active={editor?.isActive('underline')}
                        disabled={!editor}
                    >
                        <UnderlineIcon />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Heading 2"
                        onClick={() =>
                            editor
                                ?.chain()
                                .focus()
                                .toggleHeading({ level: 2 })
                                .run()
                        }
                        active={editor?.isActive('heading', { level: 2 })}
                        disabled={!editor}
                    >
                        <Heading2 />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Heading 3"
                        onClick={() =>
                            editor
                                ?.chain()
                                .focus()
                                .toggleHeading({ level: 3 })
                                .run()
                        }
                        active={editor?.isActive('heading', { level: 3 })}
                        disabled={!editor}
                    >
                        <Heading3 />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Daftar poin"
                        onClick={() =>
                            editor?.chain().focus().toggleBulletList().run()
                        }
                        active={editor?.isActive('bulletList')}
                        disabled={!editor}
                    >
                        <List />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Daftar bernomor"
                        onClick={() =>
                            editor?.chain().focus().toggleOrderedList().run()
                        }
                        active={editor?.isActive('orderedList')}
                        disabled={!editor}
                    >
                        <ListOrdered />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Link"
                        onClick={setLink}
                        active={editor?.isActive('link')}
                        disabled={!editor}
                    >
                        <Link2 />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Urungkan"
                        onClick={() => editor?.chain().focus().undo().run()}
                        disabled={!editor || !editor.can().undo()}
                    >
                        <Undo2 />
                    </ToolbarButton>
                    <ToolbarButton
                        label="Ulangi"
                        onClick={() => editor?.chain().focus().redo().run()}
                        disabled={!editor || !editor.can().redo()}
                    >
                        <Redo2 />
                    </ToolbarButton>
                </div>
            </TooltipProvider>
            <EditorContent
                editor={editor}
                className="rounded-b-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 [&_.ProseMirror]:min-h-36 [&_.ProseMirror]:outline-none [&_.ProseMirror_a]:text-primary [&_.ProseMirror_a]:underline [&_.ProseMirror_h2]:mt-3 [&_.ProseMirror_h2]:text-lg [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h3]:mt-3 [&_.ProseMirror_h3]:font-semibold [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6"
            />
            <InputError message={error} />
        </div>
    );
}
