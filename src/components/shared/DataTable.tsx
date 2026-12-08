import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn, toPersianDigits } from '@/lib/utils';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  pageNumber?: number;
  totalPages?: number;
  onPrevPage?: () => void;
  onNextPage?: () => void;
  emptyText?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  pageNumber = 0,
  totalPages = 1,
  onPrevPage,
  onNextPage,
  emptyText = 'موردی برای نمایش وجود ندارد.',
  className,
}: DataTableProps<T>) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentPageDisplay = Math.min(pageNumber + 1, safeTotalPages);

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-hh-border bg-hh-raised/60 text-xs font-semibold text-hh-muted">
              {columns.map((col) => (
                <th key={col.key} className={cn('px-4 py-3 text-start', col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-hh-border/70">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-hh-muted">
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={rowKey(row)} className="transition hover:bg-hh-raised/35">
                  {columns.map((col) => (
                    <td key={col.key} className={cn('px-4 py-3.5 text-start', col.className)}>
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPrevPage || onNextPage ? (
        <div className="flex items-center justify-center gap-4 border-t border-hh-border px-4 py-3 text-xs text-hh-muted">
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrevPage}
            disabled={!onPrevPage || pageNumber <= 0}
          >
            ‹ قبلی
          </Button>
          <span className="hh-tabular">
            {toPersianDigits(currentPageDisplay)} از {toPersianDigits(safeTotalPages)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onNextPage}
            disabled={!onNextPage || currentPageDisplay >= safeTotalPages}
          >
            بعدی ›
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

