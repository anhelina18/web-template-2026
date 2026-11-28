# Recipe Finder — AI-powered recipes

Course project for "Web technologies and web design" (topic 10 — API-driven Recipe Finder).
One site that grows lab by lab: Figma design → HTML skeleton → SCSS → JS + API.

- Live preview (latest): https://USERNAME.github.io/REPO/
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
| 4 — JS + API | ✅ | data from json-server via axios, ItemService / ListView / Paginator, filters, search, sort, pagination, validated generator form, cache, loading / error states, hash router, optimistic favorites with rollback |

## Lab 4 — JavaScript and API

Run with the API (Vite on 5173, json-server on 5174, Vite proxies /topic10 to json-server):

    npm install
    npm run dev

json-server only: npm run api. api/routes.json maps "/topic10/*" to "/t10_$1", so /topic10/recipes?_page=2&_limit=4&_sort=title works with any query string.

Live preview without a server (demo mode). GitHub Pages cannot run json-server, so the build publishes the topic data as data/db.json.
src/js/api/backend.js uses json-server when it answers and otherwise switches to StaticApi, which supports the same query
parameters (_page, _limit, _sort, _order, q, field=value, _like, _gte, _lte, _ne) and stores changes in localStorage.
A note under the header says when demo mode is on.

| Requirement | Where |
| --- | --- |
| axios client api/http.js | src/js/api/http.js: base URL /topic10, timeout, arrays as repeated params, error normalization |
| ItemService, ListView, Paginator | src/js/services/item-service.js, src/js/components/list-view.js, src/js/components/paginator.js |
| filter / search / sort, state in URL | Recipes: search (debounced), category, diet, cooking time, sort. State lives in the hash: #/list?q=pasta&category=dinner&sort=time&page=2 |
| pagination | Paginator on Recipes: _page / _limit + X-Total-Count, 4 recipes per page |
| form with validation | Home: "What's in your kitchen?" — ingredient input (pattern, maxlength), custom rule "at least one ingredient", diet and time selects → POST /topic10/generations, ingredients saved in localStorage. Recipe page: servings input (min / max) with − / + buttons scales the ingredients. Messages under fields with aria-invalid (src/js/components/form-validator.js) |
| cache | src/js/core/cache.js: in-memory cache with 30 s TTL, invalidated after writes |
| loading / error states | skeleton cards, error block with "Try again", empty states, toasts |
| hash router | src/js/core/router.js: #/list?... on Recipes, #/item/:id on the recipe page (similar recipes open without reload) |
| optimistic UI with rollback (bonus) | heart buttons on all cards and on the recipe page, Remove on Favorites: UI changes at once, PATCH favorite runs in the background and rolls back with a toast on error. Add ?fail=1 to the page URL to make every write fail, e.g. recipes.html?fail=1 |

Other interactivity: ingredient chips (Enter or comma adds, × removes), "AI" suggestion — the recipe that uses the most of your ingredients
(the AI is simulated on the client), "Recently searched" = recently opened recipes from localStorage, ingredient checklist,
favorites search / category / sort, burger menu and filter panels on phones.

JS structure:

    src/js/
      main.js         entry: i18n, menu, filter panels, demo note, page controller by <body> class
      api/            http.js (axios), endpoints.js, backend.js (live / demo), static-api.js
      core/           cache.js, router.js, store.js, dom.js (el() builder), icons.js, images.js, utils.js, i18n.js
      services/       item-service.js (ItemService, recipeService, generationService)
      components/     list-view, paginator, renderers, favorite-toggle, form-validator, toast, menu, disclosure
      pages/          home.js, recipes.js, recipe.js, favorites.js

All DOM work is our own code (no React / Vue / jQuery); only axios is used. ESLint: flat config in eslint.config.js, run with npm run lint.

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
- Breakpoints (mobile-first): base styles for 360–390 px, respond(md) from 768 px, respond(lg) from 1280 px.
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
    npm run dev         # Vite on http://localhost:5173 + json-server on http://localhost:5174
    npm run build:vite  # production build to dist/

## Deploy

.github/workflows/deploy.yml builds main into the site root and every git tag labN into /labN/,
then publishes to GitHub Pages (Settings → Pages → Source: GitHub Actions).
