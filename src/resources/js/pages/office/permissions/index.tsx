import { Head, router } from '@inertiajs/react';
import type { DataTableState } from '@/components/data-table/data-table';
import {
    DataTable,
    useDataTableFilterDraft,
} from '@/components/data-table/data-table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index as permissionsIndex } from '@/routes/office/permissions';
import { columns } from './columns';
import type { PermissionRow } from './columns';

type Props = {
    items: {
        data: PermissionRow[];
        total: number;
        last_page: number;
    };
    resources: string[];
    filters: DataTableState;
};

export default function Index({ items, resources, filters }: Props) {
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);

    const handleStateChange = (state: DataTableState) => {
        router.get(permissionsIndex.url(), state, {
            preserveState: true,
            replace: true,
        });
    };

    const handleResourceChange = (resource: string) => {
        setDraftFilters((current) => ({
            ...current,
            resource: resource === 'all' ? '' : resource,
            page: 1,
        }));
    };

    const handleFilterApply = () => {
        handleStateChange(draftFilters);
    };

    const handleFilterReset = () => {
        setDraftFilters((current) => ({ ...current, resource: '', page: 1 }));
    };

    const handleFilterCancel = () => {
        setDraftFilters(filters);
    };

    return (
        <>
            <Head title="Permissions" />

            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Permissions
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Registered permissions and the roles that hold them.
                    </p>
                </div>

                <DataTable
                    columns={columns}
                    data={items.data}
                    pageCount={items.last_page}
                    rowCount={items.total}
                    initialState={filters}
                    searchPlaceholder="Search permissions..."
                    onStateChange={handleStateChange}
                    onFilterApply={handleFilterApply}
                    onFilterReset={handleFilterReset}
                    onFilterCancel={handleFilterCancel}
                    filterContent={
                        <Select
                            value={String(draftFilters.resource || 'all')}
                            onValueChange={handleResourceChange}
                        >
                            <SelectTrigger className="h-10 w-44">
                                <SelectValue placeholder="All resources" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All resources
                                </SelectItem>
                                {resources.map((resource) => (
                                    <SelectItem key={resource} value={resource}>
                                        {resource}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    }
                />
            </div>
        </>
    );
}
