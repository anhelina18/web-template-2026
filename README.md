# Recipe Finder — AI-powered recipes

Course project for "Web technologies and web design" (topic 10 — API-driven Recipe Finder).
One site that grows lab by lab: Figma design → HTML skeleton → SCSS → JS + API.

- Live preview: open the repository’s GitHub Pages URL and append `/lab3/` (published from the `gh-pages` branch).
- Each lab, frozen at its git tag: /lab2/ · /lab3/ · /lab4/
- Figma (Lab 1): https://www.figma.com/design/Jom4oXGntwM0r82YsAPn0Q/WEB---AI-Recipe-Finder---Pavlusenko?node-id=1-261
- Based on the course template web-template-2025

## Pages

| Page | File | Content |
| --- | --- | --- |
| Home | index.html | hero with search and featured recipe, recently searched, "What's in your kitchen?" generator, categories, how it works |
| Recipes | recipes.html | search, filters (category, diet, cooking time), sort, recipe cards, pagination |
| Recipe details | recipe.html | photo, meta, save / print, prep / cook / serves, servings stepper, ingredients checklist, instructions, cooking tip, similar recipes |
| Favorites | favorites.html | saved recipes with search, category filter and sort |

## Progress

| Lab | Status | What was added |
| --- | --- | --- |
| 1 — Figma | ✅ | design system (10 color tokens, Playfair Display + Inter text styles, spacing 4–40), components, 4 pages × desktop 1440 / mobile 360 |
| 2 — HTML | ✅ | semantic markup of 4 pages, relative navigation, picture + srcset (WebP + JPG), EJS partials, schema.org Recipe microdata, i18n data attributes |
| 3 — SCSS | ✅ | SCSS 7-1 + BEM, Figma tokens, mixins & functions, custom grid mixin with gutters, 3 breakpoints, utilities, print styles, animations |
| 4 — JS + API | ⏳ | — |

## Lab 3 — styles

Source SCSS is in src/styles (7-1 architecture). Entry point main.scss is linked from src/views/partials/head.ejs and compiled by Vite (sass).

    styles/
      abstracts/   _variables  Figma tokens: colors, fonts, text styles (desktop + mobile), breakpoints, grid, spacing, radii, shadows
                   _functions  rem(), space(), c(), tint() → color-mix, bp(), radius(), shadow(), z()
                   _mixins     respond, respond-below, container, flex, grid, text, line-clamp, focus-ring, visually-hidden,
                               surface, hover-lift, button-*, icon-button, field, select-arrow, chip-label, card-compact, animate
                   _grid       custom grid: grid-container, grid-row, grid-col with gutters (bonus)
      vendors/     _normalize
      themes/      _default    Sass color map → CSS custom properties
      base/        _reset (page background with pink glows), _typography, _accessibility, _animations, _utilities, _print
      layout/      _grid (4 / 8 / 12 columns as CSS variables + .row / .col-* classes), _main, _header, _footer
      components/  _button (button, icon-button, favorite-button), _logo, _nav, _search-form, _meta (meta, tag, badge),
                   _recipe-card (vertical / horizontal / compact), _chips, _filters (filter-option, check, pill),
                   _pagination, _toolbar
      pages/       _home, _catalog, _recipe, _favorites
      main.scss

- Tokens from the Figma page "01 Tokens": surface #F7F5F0, surface-alt #FFFFFF, text #28282D, text-muted #65656F,
  accent #B82D60, accent-hover #94234D, accent-soft #F6DFE7, border #DDD8D5, success #287653, error #B42318.
- Typography: Playfair Display for headings, Inter for text. text/h1–h3 on desktop, text/m-h1–m-h3 on phones (one text() mixin).
- Breakpoints (mobile-first): base styles below 360 px, respond(sm) from 360 px, respond(md) from 768 px, respond(lg) from 1280 px.
  Grid: 4 cols / gutter 16 / margin 16 → 8 / 24 / 32 → 12 / 24 / 40, content width 1200 px.
- Custom grid mixin (bonus): @include grid-row; @include grid-col((sm: 4, md: 8, lg: 7)); gutters use CSS gap,
  column width = N/M × (100% + gutter) − gutter. Used for the hero, the recipe header (photo + summary) and ingredients + instructions.
- Functions: rem(24) → 1.5rem, space(4) → 1rem, c('accent') → var(--color-accent),
  tint('accent', 20%) → color-mix(in srgb, var(--color-accent) 20%, transparent).
- Utilities: spacing .u-mt-4, .u-px-2, .u-gap-3 …; visibility .u-hidden, .u-sr-only, .u-hide-sm / md / lg, .u-no-print; text .u-text-center, .u-text-muted.
- Animations: keyframes appear, fade, slide; classes .anim-appear, .anim-fade, .anim-slide, .anim-stagger; mixin animate();
  hover lift on cards and tiles, image zoom, transitions on buttons and links; prefers-reduced-motion respected.
- Print: navigation, forms, filters and buttons hidden, plain black on white, external link URLs printed, no breaks inside steps and cards.
- Phones: burger menu, category filters become chips, other filters open with the filter button, compact horizontal cards.

## Lab 2 — markup

- Semantics: header, nav, main, section, article, aside, footer; forms with label, fieldset / legend; dl, time, ol for steps.
- Accessibility: skip link, aria-current="page", aria-pressed on favorite buttons, aria-label on icon buttons, aria-describedby, one h1 per page.
- Responsive images: picture with WebP source and JPG fallback, srcset with several widths and sizes (scripts/images.mjs).
- Templating (EJS): src/views/partials — head, header, footer, recipe-card (vertical / horizontal), picture, icon.
- schema.org: Recipe microdata (with HowToStep) on cards and on the details page.
- i18n: data-i18n, data-i18n-placeholder, data-i18n-aria-label; strings in src/i18n/en.json.

## Run locally

    npm install
    npm run images      # generate webp/jpg sizes from images-src/
    npm run dev:vite    # Vite on http://localhost:5173 (+ json-server)
    npm run lint        # JavaScript checks
    npm run lint:styles # SCSS checks
    npm run build:vite  # production build to dist/
    npm run preview:vite # inspect production build

## Deploy (Lab 3)

Use Vite for this lab. With GitHub Pages configured to deploy from the `gh-pages` branch, root folder:

    npm run deploy:lab3

This publishes `dist/` into `/lab3/`, retaining the existing Lab 2 preview.
Open the repository’s Pages URL with `/lab3/` appended.
The original tag-based GitHub Actions workflow is retained for repositories using that alternative deployment strategy. Do not mix the two Pages source settings.
