# Tailwind CSS

## Version & setup
- Tailwind CSS v4 (CSS-first). There is NO `tailwind.config.js` or `postcss.config.js`.
- The Vite plugin `@tailwindcss/vite` handles processing.
- Theme and tokens live in `src/style.css` (`@theme inline`, `:root`, `.dark`).

## Conventions
- Use utility classes (e.g. `flex`, `gap-4`, `text-sm`).
- Use shadcn design tokens for colors: `bg-background`, `text-foreground`, `text-muted-foreground`, `border-input`, `bg-primary`, `text-primary-foreground`, `bg-accent`, etc.
- Spacing is consistent: page padding `p-4 md:p-6`, section gap `gap-6`, header height `h-14`.
- Sizes use `size-*` for icons (e.g. `size-4`).
- Radius uses `rounded-md` by default.
- Dark mode is supported via the `.dark` class.

## Responsive
- Sidebar is `hidden md:flex`; mobile nav uses a Sheet with `md:hidden` trigger.
- Grids use `sm:grid-cols-2 xl:grid-cols-4` style breakpoints.
