import { Link, router, usePage } from '@inertiajs/react';
import { MoreHorizontal, RotateCcw, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { destroy, edit, forceDelete, restore } from '@/routes/office/users';

type Props = { user: { id: number; name: string; deleted_at: string | null } };

export function UserRowActions({ user }: Props) {
    const { permissions } = usePage().props;
    const [open, setOpen] = useState(false);
    const trashed = user.deleted_at !== null;

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Buka menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                    {permissions.includes('users.update') && !trashed && (
                        <DropdownMenuItem asChild>
                            <Link href={edit.url(user)}>Edit</Link>
                        </DropdownMenuItem>
                    )}
                    {permissions.includes('users.restore') && trashed && (
                        <DropdownMenuItem
                            onSelect={() =>
                                router.patch(restore.url(user), undefined, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Pulihkan
                        </DropdownMenuItem>
                    )}
                    {permissions.includes('users.delete') && !trashed && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setOpen(true)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                            </DropdownMenuItem>
                        </>
                    )}
                    {permissions.includes('users.force-delete') && trashed && (
                        <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onSelect={() =>
                                router.delete(forceDelete.url(user), {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <XCircle className="mr-2 h-4 w-4" />
                            Hapus permanen
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus user?</DialogTitle>
                        <DialogDescription>
                            Akun “{user.name}” akan dipindahkan ke sampah dan
                            tidak dapat login.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                router.delete(destroy.url(user), {
                                    preserveScroll: true,
                                    onSuccess: () => setOpen(false),
                                })
                            }
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
