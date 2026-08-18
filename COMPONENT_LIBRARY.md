# Component Library

## Implemented Core

- `Button`: variants, sizes, loading-aware disabled usage, visible focus.
- `Input`: consistent control sizing, focus, disabled, error-compatible styling.
- `Select`: consistent control sizing and focus.
- `Badge`: semantic variants for status and risk.
- `Panel`: reusable surface with header/content composition.
- `Table`: responsive wrapper, sticky-compatible header styling, consistent cells.

## Added/Planned Shared Components

- `AppShell`: dashboard layout with sidebar, mobile navigation, and sticky page header.
- `PageHeader`: section title, description, and actions.
- `StatCard`: summary card for dashboard metrics.
- `DataToolbar`: search/filter/action row above tables.
- `Pagination`: client-side pagination controls.
- `EmptyState`: icon/title/body/action.
- `LoadingState`: structured skeletons and spinner states.
- `Alert`: tokenized success/warning/error messaging.
- `ConfirmDialog`: accessible browser-confirm backed destructive confirmation.

## Components To Add Later If Needed

- Textarea
- Checkbox
- Radio
- Switch
- Dropdown
- Modal
- Drawer
- Tooltip
- Popover
- Toast
- Avatar
- Breadcrumb
- Tabs
- Data Grid
- Navbar
- Footer

These are documented as target primitives, but this transformation avoids unnecessary dependencies and only implements primitives used by the current app.

## Usage Rules

- Use semantic tokens only; no raw color utilities inside page components.
- Prefer composition: `Panel` + `DataToolbar` + `Table`.
- Use `EmptyState` for no-data states, not plain text.
- Use `Alert` for errors/warnings/success.
- Keep API calls in existing API layer.
