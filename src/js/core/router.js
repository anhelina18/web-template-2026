function compile(path) {
  const keys = [];
  const pattern = path.replace(/:(\w+)/g, (match, key) => {
    keys.push(key);
    return '([^/]+)';
  });
  return { regex: new RegExp('^' + pattern + '/?$'), keys };
}

/** Hash router without libraries: #/list?page=2, #/item/3 */
export class Router {
  constructor(routes, fallback) {
    this.routes = routes.map((route) => ({ ...route, ...compile(route.path) }));
    this.fallback = fallback;
    this.handleChange = () => this.resolve();
  }

  static parse(hash = window.location.hash) {
    const raw = hash.replace(/^#/, '') || '/';
    const index = raw.indexOf('?');
    const path = index === -1 ? raw : raw.slice(0, index);
    const search = index === -1 ? '' : raw.slice(index + 1);
    return { path: path || '/', query: new URLSearchParams(search) };
  }

  static href(path, query) {
    const search = query ? query.toString() : '';
    return '#' + path + (search ? '?' + search : '');
  }

  start() {
    window.addEventListener('hashchange', this.handleChange);
    this.resolve();
  }

  navigate(path, query, { replace = false } = {}) {
    const hash = Router.href(path, query);
    if (hash === window.location.hash) return;
    if (replace) {
      window.history.replaceState(null, '', hash);
      this.resolve();
    } else {
      window.location.hash = hash;
    }
  }

  resolve() {
    const { path, query } = Router.parse();
    const route = this.routes.find((item) => item.regex.test(path));
    if (!route) {
      if (this.fallback) this.fallback({ path, query });
      return;
    }
    const match = route.regex.exec(path);
    const params = {};
    route.keys.forEach((key, i) => {
      params[key] = decodeURIComponent(match[i + 1]);
    });
    route.handler({ params, query, path });
  }
}
