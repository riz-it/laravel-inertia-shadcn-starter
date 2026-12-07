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
import { create, index as usersIndex } from '@/routes/office/users';
import { columns } from './columns';
import type { UserRow } from './columns';

type Props = {
    users: { data: UserRow[]; total: number; last_page: number };
    filters: DataTableState;
};

export default function Index({ users, filters }: Props) {
    const { permissions } = usePage().props;
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);
    const navigate = (state: DataTableState) =>
        router.get(usersIndex.url(), state, {
            preserveState: true,
            replace: true,
        });

    return (
        <>
            <Head title="Kelola User" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="font-heading text-xl font-medium">
                            Kelola User
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Kelola akun database, status, dan role pengguna.
                        </p>
                    </div>
                    {permissions.includes('users.create') && (
                        <Button asChild>
                            <Link href={create.url()}>
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah user
                            </Link>
                        </Button>
                    )}
                </div>
                <DataTable
                    columns={columns}
                    data={users.data}
                    pageCount={users.last_page}
                    rowCount={users.total}
                    initialState={filters}
                    searchPlaceholder="Cari nama, username, atau email..."
                    onStateChange={navigate}
                    onFilterApply={() => navigate(draftFilters)}
                    onFilterReset={() =>
                        setDraftFilters((current) => ({
                            ...current,
                            status: 'active',
                            page: 1,
                        }))
                    }
                    onFilterCancel={() => setDraftFilters(filters)}
                    filterContent={
                        <Select
                            value={String(draftFilters.status ?? 'active')}
                            onValueChange={(status) =>
                                setDraftFilters((current) => ({
                                    ...current,
                                    status,
                                    page: 1,
                                }))
                            }
                        >
                            <SelectTrigger className="h-10 w-36">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Aktif</SelectItem>
                                <SelectItem value="trashed">
                                    Terhapus
                                </SelectItem>
                                <SelectItem value="all">Semua</SelectItem>
                            </SelectContent>
                        </Select>
                    }
                />
            </div>
        </>
    );
}
