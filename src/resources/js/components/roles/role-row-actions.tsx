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
import { destroy, edit, forceDelete, restore } from '@/routes/office/roles';

type Props = {
    role: { id: number; name: string; deleted_at: string | null };
};

export function RoleRowActions({ role }: Props) {
    const { permissions } = usePage().props;
    const [open, setOpen] = useState(false);
    const isTrashed = role.deleted_at !== null;

    const canUpdate = permissions.includes('roles.update');
    const canDelete = permissions.includes('roles.delete');
    const canRestore = permissions.includes('roles.restore');
    const canForceDelete = permissions.includes('roles.force-delete');

    const handleDelete = () => {
        router.delete(destroy.url(role), {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    {canUpdate && !isTrashed && (
                        <DropdownMenuItem asChild>
                            <Link href={edit.url(role)} prefetch>
                                Edit
                            </Link>
                        </DropdownMenuItem>
                    )}
                    {canRestore && isTrashed && (
                        <DropdownMenuItem
                            onSelect={() =>
                                router.patch(restore.url(role), undefined, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restore
                        </DropdownMenuItem>
                    )}
                    {canDelete && !isTrashed && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setOpen(true)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                        </>
                    )}
                    {canForceDelete && isTrashed && (
                        <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onSelect={() =>
                                router.delete(forceDelete.url(role), {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <XCircle className="mr-2 h-4 w-4" />
                            Force delete
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete role?</DialogTitle>
                        <DialogDescription>
                            This will soft-delete the role &quot;{role.name}
                            &quot;. You can restore it later.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
