/** Filter buttons on phones: open / close the panel from aria-controls. */
export function initDisclosures() {
  document.querySelectorAll('.search-form__filters, .toolbar__filters').forEach((button) => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Hide filters' : 'Show filters');
      panel.classList.toggle('is-open', open);
    });
  });
}
