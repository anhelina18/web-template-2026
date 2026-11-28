/** In-memory cache for GET requests with time-to-live. */
export class Cache {
  constructor(ttl = 30000) {
    this.ttl = ttl;
    this.entries = new Map();
  }

  static key(resource, params = {}) {
    const sorted = Object.keys(params).sort().map((name) => [name, params[name]]);
    return resource + '?' + JSON.stringify(sorted);
  }

  get(key) {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.entries.set(key, { value, expires: Date.now() + this.ttl });
  }

  /** Drops every entry that starts with prefix ("recipes" drops lists and single recipes). */
  invalidate(prefix = '') {
    Array.from(this.entries.keys()).forEach((key) => {
      if (key.startsWith(prefix)) this.entries.delete(key);
    });
  }
}

export const cache = new Cache();
