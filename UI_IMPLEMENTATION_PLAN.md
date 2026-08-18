# UI Implementation Plan

## Constraints

- Preserve React, TypeScript, Tailwind CSS, React Query, API calls, auth cookies, routing behavior, mutations, and backend integration.
- Do not introduce unnecessary dependencies.

## Phase 1: Foundation

1. Expand CSS tokens for light/dark themes.
2. Add reusable UI primitives: `Alert`, `EmptyState`, `StatCard`, `DataToolbar`, `Pagination`.
3. Improve existing primitives: `Button`, `Input`, `Select`, `Badge`, `Panel`, `Table`.

## Phase 2: Layout

1. Extract admin shell from `App.tsx`.
2. Add section-aware page header.
3. Improve desktop sidebar and mobile section navigation.
4. Replace full reload with query invalidation where possible.

## Phase 3: Tables

1. Add client-side search/filter/pagination per table.
2. Preserve existing row actions and mutation calls.
3. Add empty/loading states.
4. Improve responsive behavior.

## Phase 4: Forms

1. Normalize form layouts.
2. Add inline validation aligned with backend DTOs.
3. Improve error/success states.
4. Add confirmation around destructive mutations.

## Phase 5: Verification

1. Run `npm run build`.
2. Review changed files for accidental behavior changes.
3. Check major responsive breakpoints manually when possible.
