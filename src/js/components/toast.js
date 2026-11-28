import { el } from '../core/dom.js';

let region = null;

function getRegion() {
  if (!region) {
    region = el('div', { className: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(region);
  }
  return region;
}

/** Short message in the corner: type = info | success | error */
export function toast(message, type = 'info', timeout = 4000) {
  const item = el('p', { className: 'toast toast--' + type }, [message]);
  getRegion().append(item);
  setTimeout(() => item.remove(), timeout);
}
