import { el } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { imageUrl, srcset } from '../core/images.js';

const SCHEMA_RECIPE = 'https://schema.org/Recipe';
const SIZES = {
  vertical: '(min-width: 1280px) 360px, (min-width: 768px) 33vw, 100vw',
  horizontal: '(min-width: 768px) 180px, 96px',
};

/** <picture> with WebP + JPG and srcset, same as the EJS picture partial. */
export function picture(name, {
  alt, sizes, widths = [400, 800], width = 800, height = 600, pictureClass, imgClass, itemprop, priority = false,
}) {
  const largest = widths[widths.length - 1];
  return el('picture', { className: pictureClass }, [
    el('source', { type: 'image/webp', srcset: srcset(name, widths, 'webp'), sizes }),
    el('img', {
      className: imgClass,
      src: imageUrl(name, largest, 'jpg'),
      srcset: srcset(name, widths, 'jpg'),
      sizes,
      width,
      height,
      alt,
      itemprop,
      loading: priority ? 'eager' : 'lazy',
      decoding: 'async',
    }),
  ]);
}

export function favoriteButton(recipe, titleId) {
  const saved = Boolean(recipe.favorite);
  return el('button', {
    className: 'recipe-card__favorite favorite-button',
    type: 'button',
    'aria-pressed': String(saved),
    'aria-label': saved ? 'Remove from favorites' : 'Save to favorites',
    'aria-describedby': titleId,
    dataset: { action: 'toggle-favorite' },
  }, [icon('heart', { size: 22 })]);
}

export function cardMeta(recipe) {
  return el('ul', { className: 'recipe-card__meta meta', 'aria-label': 'Recipe details' }, [
    el('li', { className: 'meta__item' }, [
      icon('clock', { size: 14 }),
      el('time', { itemprop: 'totalTime', datetime: 'PT' + recipe.time + 'M' }, [recipe.time + ' min']),
    ]),
    el('li', { className: 'meta__item' }, [icon('chef', { size: 14 }), el('span', {}, [recipe.difficulty])]),
  ]);
}

/** Recipe card, same markup and microdata as src/views/partials/recipe-card.ejs */
export function recipeCard(recipe, { variant = 'vertical', headingLevel = 3, idPrefix = 'card' } = {}) {
  const titleId = idPrefix + '-' + recipe.id + '-title';
  const href = './recipe.html#/item/' + recipe.id;
  return el('article', {
    className: 'recipe-card recipe-card--' + variant,
    itemscope: true,
    itemtype: SCHEMA_RECIPE,
    dataset: { recipeId: recipe.id },
  }, [
    picture(recipe.image, {
      alt: recipe.alt,
      sizes: SIZES[variant],
      pictureClass: 'recipe-card__media',
      imgClass: 'recipe-card__img',
      itemprop: 'image',
    }),
    el('div', { className: 'recipe-card__body' }, [
      el('div', { className: 'recipe-card__head' }, [
        el('h' + headingLevel, { className: 'recipe-card__title', id: titleId }, [
          el('a', { className: 'recipe-card__link', href, itemprop: 'url' }, [el('span', { itemprop: 'name' }, [recipe.title])]),
        ]),
        favoriteButton(recipe, titleId),
      ]),
      cardMeta(recipe),
      variant === 'horizontal'
        ? el('p', { className: 'recipe-card__description', itemprop: 'description' }, [recipe.description])
        : null,
      el('meta', { itemprop: 'recipeCategory', content: recipe.category }),
      el('a', { className: 'recipe-card__cta button button--outline button--small', href, 'aria-describedby': titleId }, [
        el('span', {}, ['View recipe']),
        icon('arrow-right', { size: 14 }),
      ]),
    ]),
  ]);
}
