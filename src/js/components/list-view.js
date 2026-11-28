import { el } from '../core/dom.js';

function skeleton(variant) {
  return el('div', { className: 'skeleton skeleton--' + variant, 'aria-hidden': 'true' }, [
    el('div', { className: 'skeleton__media' }),
    el('div', { className: 'skeleton__body' }, [
      el('div', { className: 'skeleton__line skeleton__line--title' }),
      el('div', { className: 'skeleton__line' }),
      el('div', { className: 'skeleton__line skeleton__line--short' }),
    ]),
  ]);
}

/** Renders items into a list with loading (skeletons), empty and error states. */
export class ListView {
  constructor(container, {
    renderItem, emptyText = 'Nothing found.', skeletons = 3, skeletonVariant = 'vertical', itemClass = 'card-list__item',
  } = {}) {
    this.container = container;
    this.renderItem = renderItem;
    this.emptyText = emptyText;
    this.skeletons = skeletons;
    this.skeletonVariant = skeletonVariant;
    this.itemClass = itemClass;
  }

  item(child, wide = false) {
    return el('li', { className: this.itemClass + (wide ? ' card-list__item--wide' : '') }, [child]);
  }

  setLoading() {
    this.container.setAttribute('aria-busy', 'true');
    const items = Array.from({ length: this.skeletons }, () => this.item(skeleton(this.skeletonVariant)));
    this.container.replaceChildren(...items);
  }

  render(items) {
    this.container.removeAttribute('aria-busy');
    if (!items.length) {
      const empty = el('div', { className: 'state' }, [el('p', { className: 'state__text' }, [this.emptyText])]);
      this.container.replaceChildren(this.item(empty, true));
      return;
    }
    this.container.replaceChildren(...items.map((entry) => this.item(this.renderItem(entry))));
  }

  setError(error, onRetry) {
    this.container.removeAttribute('aria-busy');
    const box = el('div', { className: 'state state--error', role: 'alert' }, [
      el('p', { className: 'state__text' }, ['Could not load data. ' + error.message + '.']),
      onRetry ? el('button', { className: 'button button--outline', type: 'button', onClick: onRetry }, ['Try again']) : null,
    ]);
    this.container.replaceChildren(this.item(box, true));
  }
}
