import { ChartRenderer } from './chartRenderer.js';

export class BarChart extends ChartRenderer {
  constructor(root, options) { super(root, { ...options, type: 'bar' }); }
}
