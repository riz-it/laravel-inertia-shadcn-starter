import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Props = {
    pageIndex: number;
    pageSize: number;
    rowCount: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
};

export function DataTablePagination({
    pageIndex,
    pageSize,
    rowCount,
    onPageChange,
    onPageSizeChange,
}: Props) {
    const pageCount = Math.max(Math.ceil(rowCount / pageSize), 1);
    const currentPage = pageIndex + 1;

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Rows</span>
                <Select
                    value={String(pageSize)}
                    onValueChange={(v) => onPageSizeChange(Number(v))}
                >
                    <SelectTrigger className="h-8 w-16">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {[15, 25, 50, 100].map((n) => (
                            <SelectItem key={n} value={String(n)}>
                                {n}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <span>of {rowCount}</span>
            </div>

            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    Previous
                </Button>
                <span className="px-2 text-sm text-muted-foreground">
                    Page {currentPage} of {pageCount}
                </span>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= pageCount}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
