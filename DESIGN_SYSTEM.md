# VerifyPay Design System

## Principles

- Operational clarity over decoration.
- Quiet surfaces, strong hierarchy, clear actions.
- Fast scanning for admins managing tenants, subscriptions, risk, and users.
- No arbitrary component colors; use semantic tokens.
- Motion should clarify state changes without slowing expert workflows.

## Color Tokens

All colors are exposed through CSS variables and Tailwind utility names.

| Token | Use |
| --- | --- |
| `background` | App canvas |
| `foreground` | Primary text |
| `surface` | Primary panels/cards |
| `surface-variant` | Subtle elevated or grouped areas |
| `muted` | Secondary fills and row hovers |
| `muted-foreground` | Secondary text |
| `primary` | Primary actions and active navigation |
| `secondary` | Secondary actions |
| `accent` | Informational emphasis |
| `success` | Active, clean, completed |
| `warning` | Trial, attention, expiring |
| `destructive` | Suspended, fraud, destructive action |
| `border` | Structural borders |
| `divider` | Low-emphasis separators |
| `input` | Input border |
| `ring` | Focus ring |
| `disabled` | Disabled surface/text |

## Themes

Light and dark themes are both defined. Dark mode activates via `.dark` on the root element and does not require component rewrites.

## Typography

| Style | Class | Usage |
| --- | --- | --- |
| Display | `text-display` | Large brand/product moments |
| H1 | `text-h1` | Page titles |
| H2 | `text-h2` | Section titles |
| H3 | `text-h3` | Panel titles |
| H4 | `text-h4` | Card titles |
| Title | `text-title` | Form/table section titles |
| Subtitle | `text-subtitle` | Supporting page text |
| Body | `text-body` | Default content |
| Caption | `text-caption` | Metadata and helper text |
| Label | `text-label` | Form labels and table headers |

## Spacing

Use the 8-point system: `1=4px`, `2=8px`, `3=12px`, `4=16px`, `5=20px`, `6=24px`, `8=32px`, `10=40px`, `12=48px`, `16=64px`, `20=80px`, `24=96px`.

## Radius

| Token | Value | Usage |
| --- | --- | --- |
| `sm` | 4px | Small controls |
| `md` | 8px | Inputs, buttons, badges |
| `lg` | 12px | Panels, menus |
| `xl` | 16px | Modals, major cards |
| `2xl` | 24px | Authentication shell |
| `full` | 999px | Avatars, pills |

## Shadows

Use subtle elevation only where hierarchy needs it.

| Token | Usage |
| --- | --- |
| `shadow-elevation-none` | Flat surfaces |
| `shadow-elevation-sm` | Inputs, small floating elements |
| `shadow-elevation-md` | Panels and dialogs |
| `shadow-elevation-lg` | Drawers and modals |
| `shadow-elevation-xl` | Rare hero/login emphasis |

## Motion

- Use `transition-fast` for hover/focus.
- Use `transition-base` for panel and content changes.
- Use fades/short slide/scale changes only.
- Respect `prefers-reduced-motion`.
