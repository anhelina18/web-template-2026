import { getBackend } from '../api/backend.js';
import { ENDPOINTS } from '../api/endpoints.js';
import { Cache, cache as sharedCache } from '../core/cache.js';

function cleanParams(params) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => {
    if (value === '' || value === undefined || value === null) return false;
    return !(Array.isArray(value) && value.length === 0);
  }));
}

/** CRUD for one json-server resource, GET requests are cached. */
export class ItemService {
  constructor(resource, cache = sharedCache) {
    this.resource = resource;
    this.cache = cache;
  }

  async cached(key, load) {
    const hit = this.cache.get(key);
    if (hit !== undefined) return hit;
    const value = await load();
    this.cache.set(key, value);
    return value;
  }

  /** @returns {Promise<{items: object[], total: number}>} */
  list(params = {}) {
    const query = cleanParams(params);
    return this.cached(Cache.key(this.resource, query), async () => {
      const api = await getBackend();
      const response = await api.get('/' + this.resource, { params: query });
      const header = response.headers ? response.headers['x-total-count'] : undefined;
      const total = header === undefined ? response.data.length : Number(header);
      return { items: response.data, total };
    });
  }

  get(id) {
    return this.cached(Cache.key(this.resource + '/' + id), async () => {
      const api = await getBackend();
      const response = await api.get('/' + this.resource + '/' + id);
      return response.data;
    });
  }

  async update(id, patch) {
    const api = await getBackend();
    const response = await api.patch('/' + this.resource + '/' + id, patch);
    this.cache.invalidate(this.resource);
    return response.data;
  }

  async create(data) {
    const api = await getBackend();
    const response = await api.post('/' + this.resource, data);
    this.cache.invalidate(this.resource);
    return response.data;
  }
}

export const recipeService = new ItemService(ENDPOINTS.recipes);
export const generationService = new ItemService(ENDPOINTS.generations);
