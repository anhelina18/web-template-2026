// Same icon set as src/views/partials/icon.ejs. The markup is a constant, never user data.
const PATHS = {
  heart: '<path d="M12 20.3s-7.4-4.5-9.2-9.1C1.5 7.8 3.7 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.4 0 5.6 3.3 4.3 6.7-1.8 4.6-9.2 9.1-9.2 9.1z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  chef: '<path d="M7 17.5h10v-4.1a3.6 3.6 0 1 0-2-6.9 3.6 3.6 0 0 0-6 0 3.6 3.6 0 1 0-2 6.9z"/><path d="M7 20.5h10"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6A5 5 0 0 1 21.5 20"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M7 7l10 10M17 7 7 17"/>',
};

export function icon(name, { size = 20 } = {}) {
  const template = document.createElement('template');
  template.innerHTML = '<svg class="icon icon--' + name + '" width="' + size + '" height="' + size
    + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"'
    + ' stroke-linejoin="round" aria-hidden="true" focusable="false">' + PATHS[name] + '</svg>';
  return template.content.firstElementChild;
}
