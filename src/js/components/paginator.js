import { el } from '../core/dom.js';

function visiblePages(current, last) {
  const pages = new Set([1, last, current - 1, current, current + 1]);
  return Array.from(pages).filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
}

/** Pagination: Previous, numbers with gaps, Next. Links point to hash URLs. */
export class Paginator {
  constructor(nav, hrefFor) {
    this.nav = nav;
    this.list = nav.querySelector('.pagination__list');
    this.hrefFor = hrefFor;
  }

  link(page, label, { current = false, rel, ariaLabel } = {}) {
    return el('a', {
      className: 'pagination__link' + (current ? ' pagination__link--active' : ''),
      href: this.hrefFor(page),
      'aria-current': current ? 'page' : null,
      'aria-label': ariaLabel,
      rel,
    }, [label]);
  }

  static disabled(label) {
    return el('span', { className: 'pagination__link pagination__link--disabled', 'aria-disabled': 'true' }, [label]);
  }

  render({ page, total, pageSize }) {
    const last = Math.max(1, Math.ceil(total / pageSize));
    this.nav.hidden = last <= 1;
    const items = [page > 1 ? this.link(page - 1, 'Previous', { rel: 'prev' }) : Paginator.disabled('Previous')];
    let previous = 0;
    visiblePages(page, last).forEach((number) => {
      if (number - previous > 1) items.push(el('span', { className: 'pagination__gap', 'aria-hidden': 'true' }, ['…']));
      items.push(this.link(number, String(number), { current: number === page, ariaLabel: 'Page ' + number }));
      previous = number;
    });
    items.push(page < last ? this.link(page + 1, 'Next', { rel: 'next' }) : Paginator.disabled('Next'));
    this.list.replaceChildren(...items.map((node) => el('li', { className: 'pagination__item' }, [node])));
  }
}
