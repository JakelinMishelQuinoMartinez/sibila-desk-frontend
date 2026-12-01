import { ChartRenderer } from './chartRenderer.js';

export class DonutChart extends ChartRenderer {
  constructor(root, options) { super(root, { ...options, type: 'donut' }); }
}
