import { BaseComponent } from '../core/base.component.js';

export class FilterBarComponent extends BaseComponent {
  render({ filters = [] } = {}) {
    const form = document.createElement('form');
    form.className = 'filter-bar';
    for (const { name, label, options = [] } of filters) {
      const fieldLabel = document.createElement('label');
      const select = document.createElement('select');
      select.name = String(name ?? '');
      fieldLabel.append(document.createTextNode(`${String(label ?? '')} `), select);
      const all = document.createElement('option');
      all.value = '';
      all.textContent = 'Todos';
      select.append(all);
      for (const { value, text } of options) {
        const option = document.createElement('option');
        option.value = String(value ?? '');
        option.textContent = String(text ?? '');
        select.append(option);
      }
      form.append(fieldLabel);
    }
    const submit = document.createElement('button');
    submit.className = 'button button--primary';
    submit.type = 'submit';
    submit.textContent = 'Aplicar filtros';
    form.append(submit);
    this.root.replaceChildren(form);
    return this.root;
  }
}
