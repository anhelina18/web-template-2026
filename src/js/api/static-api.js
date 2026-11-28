import { storage, sleep } from '../core/utils.js';

const STORAGE_KEY = 'rf-demo-db-v2';
const PREFIX = 't10_';

function notFound() {
  const error = new Error('Server responded with 404');
  error.status = 404;
  return error;
}

function field(item, path) {
  return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), item);
}

function deepIncludes(value, needle) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'object') return Object.values(value).some((child) => deepIncludes(child, needle));
  return String(value).toLowerCase().includes(needle);
}

function likeMatch(pattern, value) {
  try {
    return new RegExp(pattern, 'i').test(String(value));
  } catch {
    return String(value).toLowerCase().includes(pattern.toLowerCase());
  }
}

/**
 * The same query language as json-server 0.17:
 * field=value, field_like, field_gte, field_lte, field_ne, q, _sort, _order, _page, _limit.
 */
export function runQuery(items, params = {}) {
  let result = items.slice();

  Object.entries(params).forEach(([key, raw]) => {
    if (raw === undefined || raw === null || raw === '' || key === 'q' || key.startsWith('_')) return;
    const values = [].concat(raw).map(String);
    const op = ['_like', '_gte', '_lte', '_ne'].find((suffix) => key.endsWith(suffix));
    const name = op ? key.slice(0, -op.length) : key;
    result = result.filter((item) => {
      const value = field(item, name);
      if (value === undefined) return false;
      if (op === '_like') return values.some((v) => likeMatch(v, value));
      if (op === '_gte') return Number(value) >= Number(values[0]);
      if (op === '_lte') return Number(value) <= Number(values[0]);
      if (op === '_ne') return values.every((v) => String(value) !== v);
      return values.some((v) => String(value) === v);
    });
  });

  if (params.q) {
    const needle = String(params.q).toLowerCase();
    result = result.filter((item) => deepIncludes(item, needle));
  }

  if (params._sort) {
    const keys = String(params._sort).split(',');
    const orders = String(params._order || 'asc').split(',');
    result.sort((a, b) => {
      for (let i = 0; i < keys.length; i += 1) {
        const x = field(a, keys[i]);
        const y = field(b, keys[i]);
        const direction = orders[i] === 'desc' ? -1 : 1;
        if (x < y) return -direction;
        if (x > y) return direction;
      }
      return 0;
    });
  }

  const total = result.length;
  if (params._page || params._limit) {
    const limit = Number(params._limit) || 10;
    const page = Number(params._page) || 1;
    result = result.slice((page - 1) * limit, page * limit);
  }
  return { data: result, total };
}

/** Demo backend for the static preview: reads data/db.json, keeps writes in localStorage. */
export class StaticApi {
  constructor(url) {
    this.url = url;
    this.db = null;
  }

  async load() {
    if (this.db) return this.db;
    const saved = storage.get(STORAGE_KEY);
    if (saved) {
      this.db = saved;
      return this.db;
    }
    const response = await fetch(this.url);
    if (!response.ok) throw new Error('Demo data is not available');
    this.db = await response.json();
    return this.db;
  }

  save() {
    storage.set(STORAGE_KEY, this.db);
  }

  async collection(url) {
    const db = await this.load();
    const [, resource, id] = url.split('/');
    const items = db[PREFIX + resource];
    if (!items) throw notFound();
    return { items, id: id === undefined ? undefined : Number(id) };
  }

  async get(url, { params } = {}) {
    await sleep(250);
    const { items, id } = await this.collection(url);
    if (id !== undefined) {
      const item = items.find((entry) => entry.id === id);
      if (!item) throw notFound();
      return { data: structuredClone(item), headers: {} };
    }
    const { data, total } = runQuery(items, params);
    return { data: structuredClone(data), headers: { 'x-total-count': String(total) } };
  }

  async patch(url, body) {
    await sleep(400);
    const { items, id } = await this.collection(url);
    const item = items.find((entry) => entry.id === id);
    if (!item) throw notFound();
    Object.assign(item, body);
    this.save();
    return { data: structuredClone(item) };
  }

  async post(url, body) {
    await sleep(400);
    const { items } = await this.collection(url);
    const id = items.reduce((max, entry) => Math.max(max, Number(entry.id) || 0), 0) + 1;
    const item = { id, ...body };
    items.push(item);
    this.save();
    return { data: structuredClone(item) };
  }
}
