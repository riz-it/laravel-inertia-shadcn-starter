import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';

export type ActivityRow = {
    id: number;
    description: string;
    log_name: string;
    causer: {
        id: number;
        name: string;
        email: string;
        username: string;
    } | null;
    created_at: string;
};

export const columns: ColumnDef<ActivityRow>[] = [
    {
        accessorKey: 'description',
        header: 'Description',
        cell: ({ row }) => <span>{row.original.description}</span>,
    },
    {
        accessorKey: 'log_name',
        header: 'Type',
        cell: ({ row }) => (
            <Badge variant="secondary">{row.original.log_name}</Badge>
        ),
    },
    {
        id: 'causer',
        header: 'User',
        cell: ({ row }) =>
            row.original.causer ? (
                <span>
                    {row.original.causer.name}
                    <span className="text-muted-foreground">
                        {' '}
                        (@{row.original.causer.username})
                    </span>
                </span>
            ) : (
                <span className="text-muted-foreground">—</span>
            ),
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Time" />
        ),
        cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
    },
];
