import { ChartRenderer } from './chartRenderer.js';

export class LineChart extends ChartRenderer {
  constructor(root, options) { super(root, { ...options, type: 'line' }); }
}
