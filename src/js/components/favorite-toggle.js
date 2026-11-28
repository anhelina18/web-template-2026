import { recipeService } from '../services/item-service.js';
import { toast } from './toast.js';

const pending = new Set();

function paint(button, saved) {
  button.setAttribute('aria-pressed', String(saved));
  if (button.classList.contains('recipe__save')) {
    const label = button.querySelector('span');
    if (label) label.textContent = saved ? 'Saved to favorites' : 'Save to favorites';
  } else {
    button.setAttribute('aria-label', saved ? 'Remove from favorites' : 'Save to favorites');
  }
}

/** Every heart / save button of this recipe on the page shows the same state. */
export function syncFavoriteButtons(id, saved) {
  document
    .querySelectorAll('[data-recipe-id="' + id + '"] [data-action="toggle-favorite"]')
    .forEach((button) => paint(button, saved));
}

/**
 * Optimistic favorite (bonus): the heart changes at once,
 * PATCH runs in the background, on error the old state comes back.
 */
export async function toggleFavorite(id, wasSaved) {
  if (pending.has(id)) return;
  pending.add(id);
  syncFavoriteButtons(id, !wasSaved);
  try {
    await recipeService.update(id, { favorite: !wasSaved, savedAt: wasSaved ? null : new Date().toISOString() });
    toast(wasSaved ? 'Removed from favorites.' : 'Saved to favorites.', 'success');
  } catch (error) {
    syncFavoriteButtons(id, wasSaved);
    toast('Could not update favorites: ' + error.message + '. Rolled back.', 'error');
  } finally {
    pending.delete(id);
  }
}

/** Handles clicks on every [data-action="toggle-favorite"] inside root. */
export function bindFavoriteButtons(root) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="toggle-favorite"]');
    if (!button || !root.contains(button)) return;
    const owner = button.closest('[data-recipe-id]');
    if (owner) toggleFavorite(Number(owner.dataset.recipeId), button.getAttribute('aria-pressed') === 'true');
  });
}
