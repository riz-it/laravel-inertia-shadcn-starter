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
import { index as activityLogsIndex } from '@/routes/office/activity-logs';
import { columns } from './columns';
import type { ActivityRow } from './columns';

const LOG_TYPES = [
    'auth',
    'role',
    'permission',
    'settings',
    'sales',
    'rpl-regulation',
    'rpl-information',
    'rpl-application-requirement',
    'rpl-program-study',
    'rpl-assessor',
];

type Props = {
    activities: {
        data: ActivityRow[];
        total: number;
        last_page: number;
    };
    filters: DataTableState;
};

export default function Index({ activities, filters }: Props) {
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);

    const handleStateChange = (state: DataTableState) => {
        router.get(activityLogsIndex.url(), state, {
            preserveState: true,
            replace: true,
        });
    };

    const handleLogNameChange = (logName: string) => {
        setDraftFilters((current) => ({
            ...current,
            log_name: logName === 'all' ? '' : logName,
            page: 1,
        }));
    };

    const handleFilterApply = () => {
        handleStateChange(draftFilters);
    };

    const handleFilterReset = () => {
        setDraftFilters((current) => ({ ...current, log_name: '', page: 1 }));
    };

    const handleFilterCancel = () => {
        setDraftFilters(filters);
    };

    return (
        <>
            <Head title="Log Aktivitas" />

            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Log Aktivitas
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Audit trail of meaningful actions across the app
                        (read-only).
                    </p>
                </div>

                <DataTable
                    columns={columns}
                    data={activities.data}
                    pageCount={activities.last_page}
                    rowCount={activities.total}
                    initialState={filters}
                    searchPlaceholder="Search activities..."
                    onStateChange={handleStateChange}
                    onFilterApply={handleFilterApply}
                    onFilterReset={handleFilterReset}
                    onFilterCancel={handleFilterCancel}
                    filterContent={
                        <Select
                            value={String(draftFilters.log_name || 'all')}
                            onValueChange={handleLogNameChange}
                        >
                            <SelectTrigger className="h-10 w-40">
                                <SelectValue placeholder="All types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All types</SelectItem>
                                {LOG_TYPES.map((type) => (
                                    <SelectItem key={type} value={type}>
                                        {type}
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
