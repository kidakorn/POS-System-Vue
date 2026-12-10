# shadcn-vue UI

## CLI
- Use the `shadcn-vue` CLI, NOT the React `shadcn` CLI:
  - `npx shadcn-vue@latest add <component> --yes`
- Config lives in `components.json` (style `new-york`, base color `neutral`, JS).

## Installed components
`button`, `input`, `label`, `card`, `badge`, `separator`, `dropdown-menu`, `sheet`,
`avatar`, `tooltip`, `sonner`, `table`, `dialog`, `checkbox`, `switch`, `select`,
`textarea`, `skeleton`.

## Conventions
- Import from `@/components/ui/<name>` (e.g. `import { Button } from '@/components/ui/button'`).
- Components use `reka-ui` primitives and the `cn` package for class merging.
- Sizes use Tailwind `size-*` and shadcn tokens (`text-muted-foreground`, `bg-primary`, etc.).
- Dialogs/sheets use `v-model:open` for control.

## Adding a component
- Only add components that are actually used. Do not duplicate existing ones.
- If a required component is missing, request approval before adding it.

## Tailwind v4
- CSS-first config in `src/style.css` (`@theme inline`, `:root`/`.dark` variables).
- There is no `tailwind.config.js`.
