import { applyTranslations } from './core/i18n.js';
import { el } from './core/dom.js';
import { getBackend } from './api/backend.js';
import { initMenu } from './components/menu.js';
import { initDisclosures } from './components/disclosure.js';
import { initHome } from './pages/home.js';
import { initRecipes } from './pages/recipes.js';
import { initRecipe } from './pages/recipe.js';
import { initFavorites } from './pages/favorites.js';

// page controller is chosen by the <body> class
const PAGES = {
  'page--home': initHome,
  'page--recipes': initRecipes,
  'page--recipe': initRecipe,
  'page--favorites': initFavorites,
};

applyTranslations(document);
initMenu();
initDisclosures();

document.querySelectorAll('[data-action="print"]').forEach((button) => {
  button.addEventListener('click', () => window.print());
});

Object.entries(PAGES).forEach(([className, init]) => {
  if (document.body.classList.contains(className)) init();
});

getBackend().then((backend) => {
  if (backend.mode !== 'demo') return;
  const banner = el('p', { className: 'demo-banner', role: 'note' }, [
    'Demo mode: json-server is not running, so data comes from a static copy of db.json and your changes are saved in this browser.',
  ]);
  document.querySelector('.header').after(banner);
});
