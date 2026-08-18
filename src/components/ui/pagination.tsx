import { Button } from './button'

export function Pagination({
  page,
  pageCount,
  total,
  onPageChange,
}: {
  page: number
  pageCount: number
  total: number
  onPageChange: (page: number) => void
}) {
  if (pageCount <= 1) {
    return (
      <div className="border-t border-divider/80 bg-surface-variant/25 px-4 py-3 text-sm text-muted-foreground sm:px-5">
        {total} result{total === 1 ? '' : 's'}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3 border-t border-divider/80 bg-surface-variant/25 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <span>
        Page {page + 1} of {pageCount} · {total} results
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => onPageChange(Math.max(0, page - 1))}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= pageCount - 1}
          onClick={() => onPageChange(Math.min(pageCount - 1, page + 1))}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
