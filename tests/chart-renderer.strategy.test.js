import assert from 'node:assert/strict';
import test from 'node:test';
import { ChartRendererStrategy } from '../js/strategies/chartRenderer.strategy.js';

class FakeElement {
  constructor(name) {
    this.name = name;
    this.children = [];
    this.attributes = new Map();
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }
}

const withFakeDocument = (callback) => {
  const previousDocument = globalThis.document;
  globalThis.document = {
    createElement: (name) => new FakeElement(name),
    createElementNS: (_namespace, name) => new FakeElement(name)
  };
  try {
    return callback();
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
};

test('rejects chart rows with missing or invalid values instead of drawing zero', () => {
  withFakeDocument(() => {
    const root = new FakeElement('root');
    const renderer = new ChartRendererStrategy(root, { title: 'Incidentes' });

    assert.throws(
      () => renderer.render([{ categoryName: 'Software' }]),
      /valores numéricos inválidos o incompletos/
    );
    assert.equal(root.children.length, 0);
  });
});

test('accepts a real zero and renders the chart', () => {
  withFakeDocument(() => {
    const root = new FakeElement('root');
    const renderer = new ChartRendererStrategy(root, { title: 'Incidentes' });

    renderer.render([{ categoryName: 'Software', totalIncidents: 0 }]);

    assert.equal(root.children.length, 2);
    assert.equal(root.children[1].children[0].name, 'svg');
  });
});

test('rejects a response that is not a list', () => {
  withFakeDocument(() => {
    const renderer = new ChartRendererStrategy(new FakeElement('root'), { title: 'Incidentes' });

    assert.throws(() => renderer.render({ totalIncidents: 3 }), /debe ser una lista/);
  });
});
