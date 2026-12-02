const SVG_NS = 'http://www.w3.org/2000/svg';
const COLORS = ['#c88725', '#1d4ed8', '#15803d', '#b91c1c', '#7c3aed', '#0f766e'];
const VALUE_KEYS = ['value', 'total', 'count', 'amount', 'totalIncidents', 'avgResolutionHours'];
const numberOf = (row) => {
  if (!row || typeof row !== 'object') return null;
  const raw = VALUE_KEYS.map((key) => row[key]).find((value) => value !== null && value !== undefined && value !== '');
  if (raw === undefined) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
};
const labelOf = (row) => String(
  row.label ?? row.name ?? row.categoryName ?? row.priorityName ?? row.period ?? row.period_label ?? row.code ?? 'Sin etiqueta'
);

export class ChartRendererStrategy {
  constructor(root, { title, type = 'bar', formatter = (value) => new Intl.NumberFormat('es').format(value) } = {}) {
    this.root = root;
    this.title = title;
    this.type = type;
    this.formatter = formatter;
  }

  render(rows = []) {
    if (!Array.isArray(rows)) {
      throw new TypeError('La respuesta del gráfico debe ser una lista.');
    }
    const heading = document.createElement('h2');
    heading.textContent = this.title;
    const chart = document.createElement('div');
    chart.className = 'chart-panel__visual';
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'Sin datos para los filtros seleccionados.';
      chart.append(empty);
    } else {
      const values = rows.map(numberOf);
      if (values.some((value) => value === null)) {
        throw new Error('La respuesta del gráfico contiene valores numéricos inválidos o incompletos.');
      }
      chart.append(this.#svg(rows, values));
    }
    this.root.replaceChildren(heading, chart);
  }

  #svg(rows, values) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 280');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', this.title);
    const title = document.createElementNS(SVG_NS, 'title');
    title.textContent = this.title;
    svg.append(title);
    const max = Math.max(...values, 1);
    if (this.type === 'donut') this.#donut(svg, rows, values);
    else if (this.type === 'line') this.#line(svg, rows, values, max);
    else this.#bars(svg, rows, values, max);
    return svg;
  }

  #tooltip(shape, row, value) {
    const title = document.createElementNS(SVG_NS, 'title');
    title.textContent = `${labelOf(row)}: ${this.formatter(value)}`;
    shape.append(title);
    shape.setAttribute('tabindex', '0');
    shape.setAttribute('aria-label', title.textContent);
  }

  #bars(svg, rows, values, max) {
    const slot = 540 / rows.length;
    rows.forEach((row, index) => {
      const height = values[index] / max * 190;
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(42 + index * slot + slot * 0.18));
      rect.setAttribute('y', String(220 - height));
      rect.setAttribute('width', String(Math.max(5, slot * 0.64)));
      rect.setAttribute('height', String(height));
      rect.setAttribute('rx', '5');
      rect.setAttribute('fill', COLORS[index % COLORS.length]);
      this.#tooltip(rect, row, values[index]);
      svg.append(rect, this.#label(labelOf(row), 42 + index * slot + slot / 2, 246));
    });
  }

  #line(svg, rows, values, max) {
    const step = rows.length > 1 ? 540 / (rows.length - 1) : 0;
    const points = values.map((value, index) => `${30 + index * step},${220 - value / max * 190}`).join(' ');
    const line = document.createElementNS(SVG_NS, 'polyline');
    line.setAttribute('points', points);
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', COLORS[0]);
    line.setAttribute('stroke-width', '4');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    svg.append(line);
    rows.forEach((row, index) => {
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', String(30 + index * step));
      circle.setAttribute('cy', String(220 - values[index] / max * 190));
      circle.setAttribute('r', '6');
      circle.setAttribute('fill', COLORS[0]);
      this.#tooltip(circle, row, values[index]);
      svg.append(circle, this.#label(labelOf(row), 30 + index * step, 250));
    });
  }

  #donut(svg, rows, values) {
    const total = values.reduce((sum, value) => sum + value, 0) || 1;
    let offset = 0;
    rows.forEach((row, index) => {
      const length = values[index] / total * 440;
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', '160'); circle.setAttribute('cy', '140'); circle.setAttribute('r', '70');
      circle.setAttribute('fill', 'none'); circle.setAttribute('stroke', COLORS[index % COLORS.length]);
      circle.setAttribute('stroke-width', '34'); circle.setAttribute('stroke-dasharray', `${length} ${440 - length}`);
      circle.setAttribute('stroke-dashoffset', String(-offset)); circle.setAttribute('transform', 'rotate(-90 160 140)');
      this.#tooltip(circle, row, values[index]);
      svg.append(circle);
      const legend = this.#label(`${labelOf(row)} · ${this.formatter(values[index])}`, 285, 65 + index * 28, 'start');
      svg.append(legend);
      offset += length;
    });
  }

  #label(text, x, y, anchor = 'middle') {
    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', String(x)); label.setAttribute('y', String(y));
    label.setAttribute('text-anchor', anchor); label.setAttribute('class', 'chart-label');
    label.textContent = text.length > 18 ? `${text.slice(0, 16)}…` : text;
    return label;
  }
}
