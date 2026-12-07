import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { RoleRowActions } from '@/components/roles/role-row-actions';
import { Badge } from '@/components/ui/badge';

export type RoleRow = {
    id: number;
    name: string;
    permissions: { id: number; name: string }[];
    permissions_count: number;
    deleted_at: string | null;
    created_at: string;
};

export const columns: ColumnDef<RoleRow>[] = [
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => {
            const isTrashed = row.original.deleted_at !== null;

            return (
                <span className="font-medium">
                    {row.original.name}
                    {isTrashed && (
                        <Badge variant="secondary" className="ml-2">
                            Trashed
                        </Badge>
                    )}
                </span>
            );
        },
    },
    {
        accessorKey: 'permissions_count',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Permissions" />
        ),
        cell: ({ row }) => row.original.permissions_count,
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) =>
            new Date(row.original.created_at).toLocaleDateString(),
    },
    {
        id: 'actions',
        cell: ({ row }) => <RoleRowActions role={row.original} />,
    },
];
