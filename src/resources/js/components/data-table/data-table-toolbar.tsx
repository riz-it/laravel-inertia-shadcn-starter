import { ListFilter, Search } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

type Props = {
    searchValue: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    filterContent?: React.ReactNode;
    onFilterApply?: () => void;
    onFilterReset?: () => void;
    onFilterCancel?: () => void;
    children?: React.ReactNode;
};

export function DataTableToolbar({
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Search...',
    filterContent,
    onFilterApply,
    onFilterReset,
    onFilterCancel,
    children,
}: Props) {
    const [filterOpen, setFilterOpen] = useState(false);
    const closeReasonRef = useRef<'apply' | 'cancel' | null>(null);

    const handleFilterOpenChange = (open: boolean) => {
        if (!open && filterOpen && closeReasonRef.current === null) {
            onFilterCancel?.();
        }

        closeReasonRef.current = null;
        setFilterOpen(open);
    };

    const closeFilter = (reason: 'apply' | 'cancel') => {
        closeReasonRef.current = reason;
        setFilterOpen(false);
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="order-2 flex flex-wrap items-center gap-2 md:order-1">
                {filterContent && (
                    <Dialog
                        open={filterOpen}
                        onOpenChange={handleFilterOpenChange}
                    >
                        <DialogTrigger asChild>
                            <Button type="button" variant="outline">
                                <ListFilter className="mr-2 size-4" />
                                Filter
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                                <DialogTitle>Filter data</DialogTitle>
                                <DialogDescription>
                                    Pilih filter untuk menyaring data pada
                                    tabel.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 [&_[data-slot=select-trigger]]:!w-full [&_[data-slot=select-trigger]]:!max-w-none [&_[data-slot=select-trigger]]:!min-w-0">
                                {filterContent}
                            </div>
                            <DialogFooter className="gap-2 sm:justify-between">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => onFilterReset?.()}
                                >
                                    Reset Filter
                                </Button>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            onFilterCancel?.();
                                            closeFilter('cancel');
                                        }}
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            onFilterApply?.();
                                            closeFilter('apply');
                                        }}
                                    >
                                        Terapkan Filter
                                    </Button>
                                </div>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
                {children}
            </div>
            <div className="relative order-1 ml-auto w-full max-w-sm md:order-2 md:w-auto">
                <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder={searchPlaceholder}
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-8"
                />
            </div>
        </div>
    );
}
