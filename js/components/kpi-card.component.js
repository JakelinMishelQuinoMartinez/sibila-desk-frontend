import { BaseComponent } from '../core/base.component.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';

export class KpiCardComponent extends BaseComponent {
  render({ title, value, description = '' } = {}) {
    this.root.classList.add('kpi-card');
    this.root.replaceChildren();
    const heading = document.createElement('h2');
    const metric = document.createElement('p');
    const detail = document.createElement('p');
    DomSanitizer.setText(heading, title);
    DomSanitizer.setText(metric, value);
    DomSanitizer.setText(detail, description);
    detail.className = 'muted';
    this.root.append(heading, metric, detail);
    return this.root;
  }
}
