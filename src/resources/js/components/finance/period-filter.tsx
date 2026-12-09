import { usePage } from '@inertiajs/react';
import { Field, visitTable } from '@/components/boutique-sales';
import { useDataTableFilterDraft } from '@/components/data-table/data-table';
import type { DataTableState } from '@/components/data-table/data-table';
import { Input } from '@/components/ui/input';

export function usePeriodFilter(url: string, filters: DataTableState) {
    const { errors } = usePage().props;
    const { draftFilters, setDraftFilters } = useDataTableFilterDraft(filters);
    const from = String(draftFilters.from ?? '');
    const to = String(draftFilters.to ?? '');
    const invalidRange = from !== '' && to !== '' && from > to;

    return {
        filterContent: (
            <div className="grid gap-4">
                <Field label="Dari tanggal" error={errors.from}>
                    {(id) => (
                        <Input
                            id={id}
                            type="date"
                            value={from}
                            onChange={(event) =>
                                setDraftFilters({
                                    ...draftFilters,
                                    from: event.target.value,
                                })
                            }
                        />
                    )}
                </Field>
                <Field
                    label="Sampai tanggal"
                    error={
                        invalidRange
                            ? 'Tanggal akhir harus sama atau setelah tanggal awal.'
                            : errors.to
                    }
                >
                    {(id) => (
                        <Input
                            id={id}
                            type="date"
                            value={to}
                            onChange={(event) =>
                                setDraftFilters({
                                    ...draftFilters,
                                    to: event.target.value,
                                })
                            }
                        />
                    )}
                </Field>
            </div>
        ),
        onFilterApply: () => {
            if (!invalidRange) {
                visitTable(url, { ...filters, from, to, page: 1 });
            }
        },
        onFilterReset: () => setDraftFilters({ ...filters, from: '', to: '' }),
        onFilterCancel: () => setDraftFilters(filters),
    };
}
