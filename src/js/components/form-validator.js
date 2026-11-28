import { el } from '../core/dom.js';

function messageFor(field) {
  const v = field.validity;
  if (v.valueMissing) return field.type === 'radio' ? 'Please choose an option.' : 'This field is required.';
  if (v.typeMismatch && field.type === 'email') return 'Please enter a valid email address.';
  if (v.tooShort) return 'Please use at least ' + field.minLength + ' characters.';
  if (v.tooLong) return 'Please use no more than ' + field.maxLength + ' characters.';
  if (v.rangeUnderflow) return 'The value must be at least ' + field.min + '.';
  if (v.rangeOverflow) return 'The value must be at most ' + field.max + '.';
  if (v.patternMismatch) return field.dataset.patternMessage || 'Please match the requested format.';
  return field.validationMessage;
}

/**
 * Uses the HTML constraints (required, pattern, min, max, minlength, maxlength, type)
 * and custom rules (setCustomValidity) and shows messages under the fields.
 */
export class FormValidator {
  constructor(form, { onSubmit } = {}) {
    this.form = form;
    this.onSubmit = onSubmit;
    this.touched = false;
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', (event) => this.handleSubmit(event));
    form.addEventListener('input', (event) => this.revalidate(event.target));
    form.addEventListener('change', (event) => this.revalidate(event.target));
  }

  fields() {
    return Array.from(this.form.elements).filter((field) => field.willValidate && field.tagName !== 'BUTTON');
  }

  revalidate(field) {
    if (this.touched) this.validateField(field);
  }

  validateField(field) {
    if (!field || !field.willValidate || field.tagName === 'BUTTON') return true;
    const isRadio = field.type === 'radio';
    const group = isRadio ? this.fields().filter((item) => item.name === field.name) : [field];
    const id = (isRadio ? field.name : field.id || field.name) + '-error';
    const valid = field.checkValidity();

    group.forEach((item) => {
      const described = (item.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== id);
      if (!valid) described.push(id);
      if (described.length) item.setAttribute('aria-describedby', described.join(' '));
      else item.removeAttribute('aria-describedby');
      item.setAttribute('aria-invalid', String(!valid));
    });

    let error = this.form.querySelector('#' + CSS.escape(id));
    if (valid) {
      if (error) error.remove();
      return true;
    }
    if (!error) {
      error = el('p', { className: 'form__error', id });
      (isRadio ? field.closest('fieldset') : field).after(error);
    }
    error.textContent = messageFor(field);
    return false;
  }

  validate() {
    const seen = new Set();
    let firstInvalid = null;
    this.fields().forEach((field) => {
      const key = field.type === 'radio' ? field.name : field;
      if (seen.has(key)) return;
      seen.add(key);
      if (!this.validateField(field) && !firstInvalid) firstInvalid = field;
    });
    return firstInvalid;
  }

  handleSubmit(event) {
    event.preventDefault();
    this.touched = true;
    const firstInvalid = this.validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    if (this.onSubmit) this.onSubmit(Object.fromEntries(new FormData(this.form)), this);
  }
}
