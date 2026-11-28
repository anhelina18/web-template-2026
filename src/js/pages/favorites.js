import { recipeService } from '../services/item-service.js';
import { ListView } from '../components/list-view.js';
import { recipeCard } from '../components/renderers.js';
import { toast } from '../components/toast.js';
import { el } from '../core/dom.js';
import { capitalize, debounce } from '../core/utils.js';

const SORTS = {
  recent: { _sort: 'savedAt', _order: 'desc' },
  title: { _sort: 'title', _order: 'asc' },
  time: { _sort: 'time', _order: 'asc' },
};

export function initFavorites() {
  const list = document.querySelector('.favorites__list');
  if (!list) return;
  const badge = document.querySelector('.favorites__badge');
  const empty = document.querySelector('.favorites__empty');
  const toolbar = document.querySelector('.favorites__toolbar');
  const search = document.getElementById('favorites-query');
  const categorySelect = document.getElementById('favorites-category');
  const sortSelect = document.getElementById('favorites-sort');
  const chips = toolbar.querySelectorAll('input[name="category-chip"]');

  const state = { q: '', category: '', sort: 'recent' };
  let total = 0;
  const view = new ListView(list, {
    renderItem: (recipe) => recipeCard(recipe, { variant: 'horizontal', idPrefix: 'favorite' }),
    emptyText: 'No favorites match your search.',
    skeletons: 4,
    skeletonVariant: 'horizontal',
  });

  function setTotal(value) {
    total = Math.max(0, value);
    badge.replaceChildren(
      el('span', { className: 'favorites__count' }, [String(total)]),
      total === 1 ? ' saved recipe' : ' saved recipes',
    );
    empty.hidden = total > 0;
    list.hidden = total === 0;
    toolbar.hidden = total === 0;
  }

  async function load() {
    view.setLoading();
    try {
      const [all, filtered] = await Promise.all([
        recipeService.list({ favorite: true, _limit: 1 }),
        recipeService.list({
          favorite: true, q: state.q, category: capitalize(state.category), ...SORTS[state.sort],
        }),
      ]);
      setTotal(all.total);
      view.render(filtered.items);
    } catch (error) {
      view.setError(error, load);
    }
  }

  function syncControls() {
    categorySelect.value = state.category;
    chips.forEach((chip) => {
      chip.checked = chip.value === state.category;
    });
    sortSelect.value = state.sort;
  }

  const update = (patch) => {
    Object.assign(state, patch);
    syncControls();
    load();
  };

  toolbar.addEventListener('submit', (event) => {
    event.preventDefault();
    update({ q: search.value.trim() });
  });
  search.addEventListener('input', debounce(() => update({ q: search.value.trim() }), 300));
  categorySelect.addEventListener('change', () => update({ category: categorySelect.value }));
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));
  chips.forEach((chip) => chip.addEventListener('change', () => update({ category: chip.value })));

  // optimistic remove: the card disappears at once and comes back if the server fails
  list.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action="toggle-favorite"]');
    if (!button) return;
    const item = button.closest('.card-list__item');
    const id = Number(button.closest('[data-recipe-id]').dataset.recipeId);
    const next = item.nextElementSibling;
    item.remove();
    setTotal(total - 1);
    try {
      await recipeService.update(id, { favorite: false, savedAt: null });
      toast('Removed from favorites.', 'success');
      if (!list.children.length && total > 0) load();
    } catch (error) {
      list.insertBefore(item, next);
      setTotal(total + 1);
      toast('Could not update favorites: ' + error.message + '. Rolled back.', 'error');
    }
  });

  load();
}
