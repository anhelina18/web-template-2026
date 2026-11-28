/**
 * Tiny DOM builder: el('a', { className: 'link', href: '#' }, ['Text']).
 * Text always goes in as text nodes, so API data cannot inject HTML.
 */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'dataset') {
      Object.entries(value).forEach(([name, data]) => {
        node.dataset[name] = data;
      });
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  });
  [].concat(children).forEach((child) => {
    if (child === null || child === undefined || child === false) return;
    node.append(child instanceof Node ? child : String(child));
  });
  return node;
}
