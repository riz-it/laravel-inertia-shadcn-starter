import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import type { DataTableState } from '@/components/data-table/data-table';
import {
    DataTable,
    useDataTableFilterDraft,
} from '@/components/data-table/data-table';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index as rolesIndex, create } from '@/routes/office/roles';
import { columns } from './columns';
import type { RoleRow } from './columns';

type Props = {
    roles: {
        data: RoleRow[];
        total: number;
        last_page: number;
    };
    filters: DataTableState;
};

export default function Index({ roles, filters }: Props) {
    const { permissions } = usePage().props;
    const canCreate = permissions.includes('roles.create');
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);

    const handleStateChange = (state: DataTableState) => {
        router.get(rolesIndex.url(), state, {
            preserveState: true,
            replace: true,
        });
    };

    const handleStatusChange = (status: string) => {
        setDraftFilters((current) => ({ ...current, status, page: 1 }));
    };

    const handleFilterApply = () => {
        handleStateChange(draftFilters);
    };

    const handleFilterReset = () => {
        setDraftFilters((current) => ({
            ...current,
            status: 'active',
            page: 1,
        }));
    };

    const handleFilterCancel = () => {
        setDraftFilters(filters);
    };

    return (
        <>
            <Head title="Roles" />

            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="font-heading text-xl font-medium">
                            Roles
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Manage roles and their permissions.
                        </p>
                    </div>
                    {canCreate && (
                        <Button asChild>
                            <Link href={create.url()}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create role
                            </Link>
                        </Button>
                    )}
                </div>

                <DataTable
                    columns={columns}
                    data={roles.data}
                    pageCount={roles.last_page}
                    rowCount={roles.total}
                    initialState={filters}
                    searchPlaceholder="Search roles..."
                    onStateChange={handleStateChange}
                    onFilterApply={handleFilterApply}
                    onFilterReset={handleFilterReset}
                    onFilterCancel={handleFilterCancel}
                    filterContent={
                        <Select
                            value={String(draftFilters.status ?? 'active')}
                            onValueChange={handleStatusChange}
                        >
                            <SelectTrigger className="h-10 w-36">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="trashed">Trashed</SelectItem>
                                <SelectItem value="all">All</SelectItem>
                            </SelectContent>
                        </Select>
                    }
                />
            </div>
        </>
    );
}
