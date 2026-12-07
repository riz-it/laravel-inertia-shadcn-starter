import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';

export type PermissionRow = {
    id: number;
    name: string;
    roles: { id: number; name: string }[];
    created_at: string;
};

export const columns: ColumnDef<PermissionRow>[] = [
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
            <span className="font-mono text-xs">{row.original.name}</span>
        ),
    },
    {
        id: 'resource',
        header: 'Resource',
        cell: ({ row }) => {
            const resource = row.original.name.split('.')[0];

            return <Badge variant="secondary">{resource}</Badge>;
        },
    },
    {
        id: 'roles',
        header: 'Roles',
        cell: ({ row }) =>
            row.original.roles.length ? (
                <div className="flex flex-wrap gap-1">
                    {row.original.roles.map((role) => (
                        <Badge key={role.id} variant="outline">
                            {role.name}
                        </Badge>
                    ))}
                </div>
            ) : (
                <span className="text-muted-foreground">—</span>
            ),
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) =>
            new Date(row.original.created_at).toLocaleDateString(),
    },
];
