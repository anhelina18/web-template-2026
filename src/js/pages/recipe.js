import { recipeService } from '../services/item-service.js';
import { ListView } from '../components/list-view.js';
import { recipeCard, picture } from '../components/renderers.js';
import { bindFavoriteButtons, syncFavoriteButtons } from '../components/favorite-toggle.js';
import { Router } from '../core/router.js';
import { el } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { ingredientText, storage } from '../core/utils.js';

const RECENT_KEY = 'rf-recent';

/** Remember opened recipes for "Recently searched" on the home page. */
function remember(id) {
  const list = storage.get(RECENT_KEY, []).filter((item) => item !== id);
  list.unshift(id);
  storage.set(RECENT_KEY, list.slice(0, 6));
}

function metaItem(name, child) {
  return el('li', { className: 'meta__item' }, [icon(name, { size: 20 }), child]);
}

function fact(term, value) {
  return el('div', { className: 'facts__item' }, [
    el('dt', { className: 'facts__term' }, [term]),
    el('dd', { className: 'facts__value' }, [value]),
  ]);
}

function minutes(prop, value) {
  return el('time', { itemprop: prop, datetime: 'PT' + value + 'M' }, [value + ' min']);
}

export function initRecipe() {
  const article = document.querySelector('.recipe');
  if (!article) return;
  const find = (selector) => article.querySelector(selector);
  const ui = {
    tag: find('.recipe__tag'),
    title: find('.recipe__title'),
    description: find('.recipe__description'),
    meta: find('.recipe__meta'),
    media: find('.recipe__media'),
    facts: find('.recipe__facts'),
    servings: document.getElementById('servings'),
    ingredients: find('.ingredients__list'),
    steps: find('.instructions__list'),
    tip: find('.tip__text'),
    similar: document.querySelector('.similar__list'),
  };

  let recipe = null;
  let errorBlock = null;
  const checked = new Set();

  const similarView = new ListView(ui.similar, {
    renderItem: (item) => recipeCard(item, { variant: 'horizontal', idPrefix: 'similar' }),
    skeletons: 2,
    skeletonVariant: 'horizontal',
    emptyText: 'No similar recipes yet.',
  });

  function renderIngredients() {
    const servings = Number(ui.servings.value) || recipe.servings;
    const factor = servings / recipe.servings;
    ui.ingredients.replaceChildren(...recipe.ingredients.map((item, index) => el('li', { className: 'ingredients__item' }, [
      el('label', { className: 'check' }, [
        el('input', {
          className: 'check__input', type: 'checkbox', checked: checked.has(index), dataset: { index },
        }),
        el('span', { className: 'check__label', itemprop: 'recipeIngredient' }, [ingredientText(item, factor)]),
      ]),
    ])));
  }

  function renderRecipe(data) {
    recipe = data;
    checked.clear();
    document.title = data.title + ' | Recipe Finder';
    article.dataset.recipeId = data.id;
    ui.tag.textContent = data.category;
    ui.title.textContent = data.title;
    ui.description.textContent = data.summary;
    ui.meta.replaceChildren(
      metaItem('clock', minutes('totalTime', data.time)),
      metaItem('chef', el('span', {}, [data.difficulty])),
      metaItem('users', el('span', { itemprop: 'recipeYield' }, [data.servings + (data.servings === 1 ? ' serving' : ' servings')])),
    );

    const media = picture(data.image, {
      alt: data.alt,
      widths: [400, 800, 1200],
      sizes: '(min-width: 1280px) 600px, 100vw',
      width: 1200,
      height: 900,
      pictureClass: 'recipe__media',
      imgClass: 'recipe__img',
      itemprop: 'image',
      priority: true,
    });
    ui.media.replaceWith(media);
    ui.media = media;

    syncFavoriteButtons(data.id, Boolean(data.favorite));

    ui.facts.replaceChildren(
      fact('Prep', minutes('prepTime', data.prepTime)),
      fact('Cook', minutes('cookTime', data.cookTime)),
      fact('Serves', String(data.servings)),
    );

    ui.servings.value = data.servings;
    renderIngredients();

    ui.steps.replaceChildren(...data.steps.map((item) => el('li', {
      className: 'instructions__step', itemprop: 'recipeInstructions', itemscope: true, itemtype: 'https://schema.org/HowToStep',
    }, [
      el('h3', { className: 'instructions__step-title', itemprop: 'name' }, [item.title]),
      el('p', { className: 'instructions__text', itemprop: 'text' }, [item.text]),
    ])));

    ui.tip.textContent = data.tip;
  }

  async function loadSimilar(data) {
    similarView.setLoading();
    try {
      const ids = (data.similar || []).filter((id) => id !== data.id);
      let list = [];
      if (ids.length) {
        const result = await recipeService.list({ id: ids });
        list = ids.map((id) => result.items.find((item) => item.id === id)).filter(Boolean);
      }
      if (list.length < 2) {
        const top = await recipeService.list({
          id_ne: data.id, _sort: 'popularity', _order: 'desc', _limit: 4,
        });
        list = list.concat(top.items.filter((item) => !list.some((x) => x.id === item.id))).slice(0, 2);
      }
      similarView.render(list);
    } catch (error) {
      similarView.setError(error, () => loadSimilar(data));
    }
  }

  function clearError() {
    if (errorBlock) errorBlock.remove();
    errorBlock = null;
  }

  async function load(id) {
    clearError();
    article.classList.add('is-loading');
    article.setAttribute('aria-busy', 'true');
    try {
      const data = await recipeService.get(id);
      renderRecipe(data);
      remember(data.id);
      loadSimilar(data);
    } catch (error) {
      errorBlock = el('div', { className: 'state state--error', role: 'alert' }, [
        el('p', { className: 'state__text' }, ['Could not load the recipe. ' + error.message + '.']),
        el('button', { className: 'button button--outline', type: 'button', onClick: () => load(id) }, ['Try again']),
      ]);
      article.before(errorBlock);
    } finally {
      article.classList.remove('is-loading');
      article.removeAttribute('aria-busy');
    }
  }

  // servings stepper: number input with min / max, the buttons change it by 1
  const servingsForm = ui.servings.form;
  servingsForm.addEventListener('submit', (event) => event.preventDefault());
  servingsForm.addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (!button || !recipe) return;
    const min = Number(ui.servings.min) || 1;
    const max = Number(ui.servings.max) || 12;
    const current = Number(ui.servings.value) || recipe.servings;
    ui.servings.value = Math.min(max, Math.max(min, current + Number(button.dataset.step)));
    renderIngredients();
  });
  ui.servings.addEventListener('input', () => {
    if (recipe && ui.servings.checkValidity()) renderIngredients();
  });

  ui.ingredients.addEventListener('change', (event) => {
    const box = event.target.closest('.check__input');
    if (!box) return;
    const index = Number(box.dataset.index);
    if (box.checked) checked.add(index);
    else checked.delete(index);
  });

  const fallbackId = () => Number(new URLSearchParams(window.location.search).get('id'))
    || Number(article.dataset.recipeId) || 1;

  const router = new Router([
    {
      path: '/item/:id',
      handler: ({ params }) => {
        load(Number(params.id));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  ], () => load(fallbackId()));

  bindFavoriteButtons(document.querySelector('main'));
  router.start();
}
