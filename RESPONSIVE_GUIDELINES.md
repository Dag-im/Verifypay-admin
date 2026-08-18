# Responsive Guidelines

## Breakpoints

- Mobile: `<640px`
- Tablet: `640px-1023px`
- Desktop: `1024px-1535px`
- Ultra-wide: `1536px+`

## Layout

- Use a fixed desktop sidebar from `lg` upward.
- Use horizontal section navigation below the header on mobile/tablet.
- Constrain content with a max width on ultra-wide screens.
- Use `overflow-x-auto` for dense operational tables, but keep controls reachable without horizontal scrolling.

## Tables

- Keep table content horizontally scrollable.
- Preserve sticky headers where panels become scroll containers.
- Use search/filter/pagination to reduce row count.
- Avoid squeezing action buttons into unreadable widths.

## Forms

- Mobile-first single column.
- Use two columns from `md` upward only when fields are short and related.
- Keep primary actions aligned to the end on desktop and full width on mobile where useful.

## Navigation

- Desktop: persistent sidebar.
- Mobile/tablet: scrollable section tabs with clear active state.
- Active section must be visible and keyboard focusable.
