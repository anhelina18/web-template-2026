import { recipeService } from '../services/item-service.js';
import { ListView } from '../components/list-view.js';
import { Paginator } from '../components/paginator.js';
import { recipeCard } from '../components/renderers.js';
import { bindFavoriteButtons } from '../components/favorite-toggle.js';
import { Router } from '../core/router.js';
import { createStore } from '../core/store.js';
import { el } from '../core/dom.js';
import { capitalize, debounce } from '../core/utils.js';
import { PAGE_SIZE } from '../api/endpoints.js';

const DEFAULTS = {
  q: '', category: '', diet: [], maxTime: '', sort: 'popular', page: 1,
};

const SORTS = {
  popular: { _sort: 'popularity', _order: 'desc' },
  time: { _sort: 'time', _order: 'asc' },
  title: { _sort: 'title', _order: 'asc' },
};

function stateFromQuery(query) {
  const sort = query.get('sort');
  return {
    q: query.get('q') || '',
    category: query.get('category') || '',
    diet: query.getAll('diet'),
    maxTime: query.get('maxTime') || '',
    sort: SORTS[sort] ? sort : DEFAULTS.sort,
    page: Math.max(1, Number(query.get('page')) || 1),
  };
}

function stateToQuery(state) {
  const query = new URLSearchParams();
  if (state.q) query.set('q', state.q);
  if (state.category) query.set('category', state.category);
  state.diet.forEach((value) => query.append('diet', value));
  if (state.maxTime) query.set('maxTime', state.maxTime);
  if (state.sort !== DEFAULTS.sort) query.set('sort', state.sort);
  if (state.page > 1) query.set('page', String(state.page));
  return query;
}

/** UI state → json-server query */
function toApiParams(state) {
  return {
    q: state.q,
    category: capitalize(state.category),
    diets_like: state.diet,
    time_lte: state.maxTime,
    ...SORTS[state.sort],
    _page: state.page,
    _limit: PAGE_SIZE,
  };
}

/** Links without the hash (?q=..., ?category=..., the generator form without JS). */
function queryFromSearch() {
  const search = new URLSearchParams(window.location.search);
  const query = new URLSearchParams();
  ['q', 'category', 'diet', 'maxTime', 'sort', 'page'].forEach((key) => {
    search.getAll(key).forEach((value) => query.append(key, value));
  });
  const ingredient = search.get('ingredient');
  if (ingredient && !query.has('q')) query.set('q', ingredient);
  return query;
}

export function initRecipes() {
  const results = document.querySelector('.catalog__list');
  if (!results) return;
  const pagination = document.querySelector('.pagination');
  const searchForm = document.querySelector('.catalog__search');
  const searchInput = document.getElementById('catalog-query');
  const filtersForm = document.querySelector('.filters__form');
  const sortSelect = document.getElementById('sort');
  const count = document.querySelector('.catalog__count');

  const store = createStore(DEFAULTS);
  const view = new ListView(results, {
    renderItem: (recipe) => recipeCard(recipe, { variant: 'horizontal' }),
    emptyText: 'No recipes match these filters. Try removing some of them.',
    skeletons: PAGE_SIZE,
    skeletonVariant: 'horizontal',
  });
  const paginator = new Paginator(pagination, (page) => Router.href('/list', stateToQuery({ ...store.getState(), page })));

  let router;
  let requestId = 0;

  async function load(state) {
    requestId += 1;
    const current = requestId;
    view.setLoading();
    try {
      const { items, total } = await recipeService.list(toApiParams(state));
      if (current !== requestId) return; // a newer request has started
      view.render(items);
      count.replaceChildren(
        el('span', { className: 'catalog__count-value' }, [String(total)]),
        total === 1 ? ' recipe found' : ' recipes found',
      );
      paginator.render({ page: state.page, total, pageSize: PAGE_SIZE });
      if (state.page > 1 && !items.length) {
        router.navigate('/list', stateToQuery({ ...state, page: 1 }), { replace: true });
      }
    } catch (error) {
      if (current !== requestId) return;
      pagination.hidden = true;
      view.setError(error, () => load(store.getState()));
    }
  }

  function syncForm(state) {
    if (document.activeElement !== searchInput) searchInput.value = state.q;
    filtersForm.querySelectorAll('input[name="category"]').forEach((input) => {
      input.checked = input.value === state.category;
    });
    filtersForm.querySelectorAll('input[name="diet"]').forEach((input) => {
      input.checked = state.diet.includes(input.value);
    });
    filtersForm.querySelectorAll('input[name="maxTime"]').forEach((input) => {
      input.checked = input.value === state.maxTime;
    });
    sortSelect.value = state.sort;
  }

  function readFilters() {
    const data = new FormData(filtersForm);
    return {
      category: data.get('category') || '',
      diet: data.getAll('diet'),
      maxTime: data.get('maxTime') || '',
    };
  }

  const update = (patch, options) => {
    router.navigate('/list', stateToQuery({ ...store.getState(), page: 1, ...patch }), options);
  };

  store.subscribe((state) => {
    syncForm(state);
    load(state);
  });

  router = new Router([
    { path: '/list', handler: ({ query }) => store.setState(stateFromQuery(query)) },
    {
      path: '/item/:id',
      handler: ({ params }) => window.location.replace('./recipe.html#/item/' + params.id),
    },
  ], () => router.navigate('/list', queryFromSearch(), { replace: true }));

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    update({ q: searchInput.value.trim() });
  });
  searchInput.addEventListener('input', debounce(() => update({ q: searchInput.value.trim() }, { replace: true }), 400));

  filtersForm.addEventListener('change', () => update(readFilters()));
  filtersForm.addEventListener('submit', (event) => {
    event.preventDefault();
    update(readFilters());
  });
  filtersForm.addEventListener('reset', () => {
    setTimeout(() => update({ category: '', diet: [], maxTime: '' }));
  });
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));

  pagination.addEventListener('click', (event) => {
    if (event.target.closest('a')) results.closest('section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  bindFavoriteButtons(results);
  router.start();
}
