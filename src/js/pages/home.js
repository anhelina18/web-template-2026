
import { recipeService, generationService } from '../services/item-service.js';
import { ListView } from '../components/list-view.js';
import { FormValidator } from '../components/form-validator.js';
import { recipeCard } from '../components/renderers.js';
import { bindFavoriteButtons } from '../components/favorite-toggle.js';
import { toast } from '../components/toast.js';
import { el } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { capitalize, storage } from '../core/utils.js';
import { generateRecipe } from '../services/recipe-generator.js';

const RECENT_KEY = 'rf-recent';
const KITCHEN_KEY = 'rf-kitchen';
const MAX_INGREDIENTS = 8;

function initSearch() {
  const form = document.querySelector('.hero__search');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = String(new FormData(form).get('q') || '').trim();
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    window.location.href = './recipes.html#/list' + (q ? '?' + query.toString() : '');
  });
}

async function initFeatured() {
  const container = document.querySelector('.hero__featured');
  if (!container) return;

  try {
    const { items } = await recipeService.list({
      _sort: 'popularity',
      _order: 'desc',
      _limit: 1,
    });

    if (items[0]) {
      container.replaceChildren(recipeCard(items[0], {
        headingLevel: 2,
        idPrefix: 'featured',
      }));
    }
  } catch {
    // Keep the server-rendered card.
  }
}

function initRecent() {
  const container = document.querySelector('.recent__list');
  if (!container) return;

  const view = new ListView(container, {
    renderItem: (recipe) => recipeCard(recipe, {
      idPrefix: 'recent',
    }),
    skeletons: 3,
  });

  const load = async () => {
    view.setLoading();

    try {
      const ids = storage.get(RECENT_KEY, []).slice(0, 3);
      let items;

      if (ids.length) {
        const result = await recipeService.list({ id: ids });

        items = ids.map((id) =>
          result.items.find((recipe) => recipe.id === id)
        ).filter(Boolean);
      } else {
        items = (await recipeService.list({
          _sort: 'popularity',
          _order: 'desc',
          _limit: 3,
        })).items;
      }

      view.render(items);
    } catch (error) {
      view.setError(error, load);
    }
  };

  load();
}

function initGenerator() {
  const form = document.querySelector('.generator__form');
  if (!form) return;

  const chipsList = form.querySelector('.generator__chips');
  const input = document.getElementById('ingredient-input');
  const status = form.querySelector('.generator__status-text');
  const submit = form.querySelector('.generator__submit');

  const result = el('div', {
    className: 'generator__result',
    'aria-live': 'polite',
  });

  form.after(result);

  const initial = Array.from(
    chipsList.querySelectorAll('.chips__text')
  ).map((node) => node.textContent.trim());

  let kitchen = storage.get(KITCHEN_KEY, initial);

  input.dataset.patternMessage =
    'Use 2 to 30 Latin letters for one ingredient.';

  function syncRequirement() {
    input.setCustomValidity(
      kitchen.length || input.value.trim()
        ? ''
        : 'Add at least one ingredient.'
    );
  }

  function renderChips() {
    chipsList.replaceChildren(
      ...kitchen.map((name) =>
        el('li', { className: 'chips__item' }, [
          el('span', {
            className: 'chips__text',
          }, [name]),

          el('button', {
            className: 'chips__remove',
            type: 'button',
            'aria-label': 'Remove ' + name,
            dataset: { name },
          }, [icon('close', { size: 12 })]),

          el('input', {
            type: 'hidden',
            name: 'ingredient',
            value: name,
          }),
        ])
      )
    );

    const count = kitchen.length;

    status.textContent = count
      ? count + (count === 1
        ? ' ingredient added'
        : ' ingredients added')
      : 'No ingredients yet';

    storage.set(KITCHEN_KEY, kitchen);
    syncRequirement();
  }

  const validator = new FormValidator(form, {
    onSubmit: generate,
  });

  function addIngredient() {
    const value = input.value.replace(/,/g, ' ').trim();
    if (!value) return;

    input.value = value;
    syncRequirement();

    if (!validator.validateField(input)) return;

    if (kitchen.length >= MAX_INGREDIENTS) {
      toast(
        'You can add up to ' + MAX_INGREDIENTS + ' ingredients.',
        'error'
      );
      return;
    }

    if (!kitchen.some(
      (item) => item.toLowerCase() === value.toLowerCase()
    )) {
      kitchen = kitchen.concat(capitalize(value));
    }

    input.value = '';
    renderChips();
    validator.validateField(input);
  }

  async function generate(values) {
    if (input.value.trim()) {
      addIngredient();
      if (input.value.trim()) return;
    }

    if (!kitchen.length || submit.disabled) return;

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');

    result.replaceChildren(
      el('p', {
        className: 'generator__result-title',
      }, ['Generating your recipe…'])
    );

    try {
      const generated = generateRecipe(kitchen, values);
      const ingredientsText = kitchen.join(' ').toLowerCase();

      let image = 'category-dinner';
      if (/pasta|spaghetti|noodles/.test(ingredientsText)) {
        image = 'creamy-tomato-pasta';
      } else if (/chicken|rice/.test(ingredientsText)) {
        image = 'chicken-rice-bowl';
      } else if (/banana|apple|strawberry|berries|yogurt/.test(ingredientsText)) {
        image = 'berry-yogurt-parfait';
      } else if (/tomato|cucumber|lettuce|vegetables/.test(ingredientsText)) {
        image = 'roasted-vegetable-salad'; 
      } else if (/egg|bread|avocado/.test(ingredientsText)) {
        image = 'avocado-toast';
      }

      if (
        values.maxTime &&
        generated.time > Number(values.maxTime)
      ) {
        result.replaceChildren(
          el('p', {
            className: 'state__text',
          }, ['Choose more cooking time.'])
        );
        return;
      }

      const recipe = await recipeService.create({
        ...generated,
        summary: generated.description,
        category: 'Generated',
        image: image,
        alt: 'Illustrative food photograph',
        prepTime: 5,
        cookTime: generated.time - 5,
        favorite: false,
        savedAt: null,
        similar: [],
        tip: 'Season to taste and serve fresh.',

        ingredients: generated.ingredients.map((item) => ({
          name: item.name,
          qty: Number.parseFloat(item.amount),
          unit: item.amount.replace(/[\d.]/g, '').trim(),
        })),

        steps: generated.steps.map((step, index) => ({
          title: 'Step ' + (index + 1),
          text: step,
        })),
      });

      await generationService.create({
        ingredients: [...kitchen],
        diet: values.diet || null,
        maxTime: values.maxTime
          ? Number(values.maxTime)
          : null,
        recipeId: recipe.id,
        createdAt: new Date().toISOString(),
      });

      result.replaceChildren(
        el('p', {
          className: 'generator__result-title',
        }, ['Your new recipe is ready!']),

        recipeCard(recipe, {
          variant: 'horizontal',
          idPrefix: 'generated',
        })
      );
    } catch (error) {
      result.replaceChildren();
      toast(
        'Could not generate a recipe: ' + error.message,
        'error'
      );
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  }

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addIngredient();
    }
  });

  input.addEventListener('input', syncRequirement);

  chipsList.addEventListener('click', (event) => {
    const button = event.target.closest('.chips__remove');
    if (!button) return;

    kitchen = kitchen.filter(
      (item) => item !== button.dataset.name
    );

    renderChips();
    input.focus();
  });

  renderChips();
}

export function initHome() {
  initSearch();
  initFeatured();
  initRecent();
  initGenerator();
  bindFavoriteButtons(document.querySelector('main'));
}
