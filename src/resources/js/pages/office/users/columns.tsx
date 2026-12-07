import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { UserRowActions } from '@/components/users/user-row-actions';

export type UserRow = {
    id: number;
    name: string;
    username: string;
    email: string;
    is_active: boolean;
    roles: { id: number; name: string }[];
    deleted_at: string | null;
    created_at: string;
};

export const columns: ColumnDef<UserRow>[] = [
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Nama" />
        ),
        cell: ({ row }) => (
            <div>
                <div className="font-medium">{row.original.name}</div>
                <div className="text-sm text-muted-foreground">
                    @{row.original.username}
                </div>
            </div>
        ),
    },
    {
        accessorKey: 'email',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Email" />
        ),
    },
    {
        id: 'roles',
        header: 'Role',
        cell: ({ row }) => (
            <div className="flex flex-wrap gap-1">
                {row.original.roles.map((role) => (
                    <Badge key={role.id} variant="outline">
                        {role.name}
                    </Badge>
                ))}
            </div>
        ),
    },
    {
        id: 'status',
        header: 'Status',
        cell: ({ row }) =>
            row.original.deleted_at ? (
                <Badge variant="secondary">Terhapus</Badge>
            ) : row.original.is_active ? (
                <Badge>Aktif</Badge>
            ) : (
                <Badge variant="outline">Nonaktif</Badge>
            ),
    },
    {
        id: 'actions',
        cell: ({ row }) => <UserRowActions user={row.original} />,
    },
];
