import { http } from './http.js';
import { StaticApi } from './static-api.js';
import { sleep } from '../core/utils.js';

let backendPromise = null;

function failRequested() {
  return new URLSearchParams(window.location.search).has('fail');
}

async function failWrite() {
  await sleep(600);
  const error = new Error('Simulated server error (?fail=1)');
  error.status = 500;
  throw error;
}

/** ?fail=1 in the page URL makes every write fail, to show the optimistic rollback. */
function withFailSwitch(api, mode) {
  return {
    mode,
    get: (url, config) => api.get(url, config),
    patch: (url, body) => (failRequested() ? failWrite() : api.patch(url, body)),
    post: (url, body) => (failRequested() ? failWrite() : api.post(url, body)),
  };
}

async function isLiveAvailable() {
  try {
    const response = await http.get('/recipes', { params: { _limit: 1 }, timeout: 2500 });
    return Array.isArray(response.data);
  } catch {
    return false;
  }
}

/** json-server when it answers (npm run dev), otherwise demo mode with data/db.json. */
export function getBackend() {
  if (!backendPromise) {
    backendPromise = isLiveAvailable().then((live) => (live
      ? withFailSwitch(http, 'live')
      : withFailSwitch(new StaticApi(new URL('data/db.json', document.baseURI).href), 'demo')));
  }
  return backendPromise;
}
