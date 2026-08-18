export const PAGE_SIZE = 8

export function paginate<T>(items: T[], page: number, pageSize = PAGE_SIZE) {
  return items.slice(page * pageSize, page * pageSize + pageSize)
}

export function pageCount(total: number, pageSize = PAGE_SIZE) {
  return Math.max(1, Math.ceil(total / pageSize))
}

export function includesText(value: unknown, search: string) {
  return String(value ?? '').toLowerCase().includes(search.trim().toLowerCase())
}

export function confirmAction(message: string) {
  return window.confirm(message)
}
