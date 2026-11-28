import { applyTranslations } from './core/i18n.js';
import { initMenu } from './components/menu.js';
import { initDisclosures } from './components/disclosure.js';

applyTranslations(document);
initMenu();
initDisclosures();

document.querySelectorAll('[data-action="print"]').forEach((button) => {
  button.addEventListener('click', () => window.print());
});
