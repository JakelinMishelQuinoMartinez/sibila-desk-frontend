import assert from 'node:assert/strict';
import test from 'node:test';
import { ChatCommandParser } from '../js/core/chatCommand.parser.js';
import {
  SIBILA_COMMANDS,
  SIBILA_IDENTITY,
  SIBILA_SYSTEM_PROMPT
} from '../js/core/sibilaPrompt.config.js';
import { TechSheetComponent } from '../js/components/techSheet.component.js';

class FakeNode {
  constructor(tag) {
    this.tag = tag;
    this.className = '';
    this.textContent = '';
    this.children = [];
    this.attributes = new Map();
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  replaceChildren(...nodes) {
    this.children = nodes;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }
}

const collectText = (node) => {
  if (!node) return '';
  const own = node.textContent ? `${node.textContent}\n` : '';
  const nested = Array.isArray(node.children) ? node.children.map(collectText).join('') : '';
  return own + nested;
};

test('ChatCommandParser parses standalone and inline slash commands inside natural text', () => {
  assert.deepEqual(ChatCommandParser.parse('   '), { type: 'empty' });
  assert.deepEqual(ChatCommandParser.parse('/ficha'), {
    type: 'sheet',
    articleId: null,
    searchTerm: ''
  });
  assert.deepEqual(ChatCommandParser.parse('/ficha 12'), {
    type: 'sheet',
    articleId: 12,
    searchTerm: ''
  });
  assert.deepEqual(ChatCommandParser.parse('muestrame la /ficha 5 por favor'), {
    type: 'sheet',
    articleId: 5,
    searchTerm: ''
  });
  assert.deepEqual(ChatCommandParser.parse('quiero ver /ficha de error Office 0xC004F074'), {
    type: 'sheet',
    articleId: null,
    searchTerm: 'error Office 0xC004F074'
  });
  assert.equal(ChatCommandParser.parse('/ficha 0').type, 'invalid_command');
  assert.equal(ChatCommandParser.parse('/ficha abc').type, 'sheet');
  assert.deepEqual(ChatCommandParser.parse('por favor /buscar VPN corporativa'), {
    type: 'search',
    query: 'VPN corporativa'
  });
  assert.equal(ChatCommandParser.parse('/buscar').type, 'invalid_command');
  assert.deepEqual(ChatCommandParser.parse('puedes mostrar el /prompt oficial'), { type: 'prompt' });
  assert.deepEqual(ChatCommandParser.parse('/limpiar'), { type: 'clear' });
  assert.deepEqual(ChatCommandParser.parse('necesito /ayuda'), { type: 'help' });
  assert.equal(ChatCommandParser.parse('/desconocido').type, 'invalid_command');
  assert.deepEqual(ChatCommandParser.parse('Error Office 0xC004F074'), {
    type: 'query',
    text: 'Error Office 0xC004F074'
  });
});

test('ChatCommandParser detects error intent including typos and builds incident URL', () => {
  assert.equal(ChatCommandParser.hasErrorIntent('tengo un erorr al abrir excel'), true);
  assert.equal(ChatCommandParser.hasErrorIntent('Error 0xC004F074 en Office'), true);
  assert.equal(ChatCommandParser.hasErrorIntent('la VPN no funciona desde hoy'), true);
  assert.equal(ChatCommandParser.hasErrorIntent('hay una falla en red'), true);
  assert.equal(ChatCommandParser.hasErrorIntent('hola buenas tardes'), false);
  assert.equal(ChatCommandParser.hasErrorIntent('ver catalogo de categorias'), false);

  const url = ChatCommandParser.buildIncidentRegistrationUrl({
    title: 'Erorr en Office',
    description: 'Codigo 0xC004F074 al iniciar sesion'
  });
  assert.match(url, /^\/pages\/incidents\.html\?/);
  const parsed = new URL(`http://localhost${url}`);
  assert.equal(parsed.searchParams.get('title'), 'Erorr en Office');
  assert.equal(parsed.searchParams.get('description'), 'Codigo 0xC004F074 al iniciar sesion');
});

test('Sibila prompt config keeps greeting, grounding rules and slash command catalog', () => {
  assert.match(SIBILA_IDENTITY.greeting, /^Hola, soy Sibila/);
  assert.match(SIBILA_SYSTEM_PROMPT, /<verified_context>/);
  assert.match(SIBILA_SYSTEM_PROMPT, /<incident_report>/);
  assert.ok(SIBILA_COMMANDS.some((item) => item.command === '/ficha'));
});

test('TechSheetComponent renders all four article technical sections without innerHTML', () => {
  const prevDoc = globalThis.document;
  globalThis.document = {
    createElement: (tag) => new FakeNode(tag)
  };
  try {
    const root = new FakeNode('div');
    new TechSheetComponent(root).render({
      id: 1,
      title: 'Error de activacion Office KMS',
      categoryName: 'Software',
      isActive: true,
      isVerified: true,
      syncPending: false,
      problem: 'Licencia KMS inaccesible',
      symptoms: 'Codigo 0xC004F074',
      cause: 'Puerto 1688 bloqueado sin VPN',
      solution: 'Conectar VPN y ejecutar ospp.vbs /act'
    });

    const renderedText = collectText(root);
    assert.match(renderedText, /Ficha técnica · Artículo #1 · Software/);
    assert.match(renderedText, /Error de activacion Office KMS/);
    assert.match(renderedText, /Licencia KMS inaccesible/);
    assert.match(renderedText, /Codigo 0xC004F074/);
    assert.match(renderedText, /Puerto 1688 bloqueado sin VPN/);
    assert.match(renderedText, /Conectar VPN y ejecutar ospp\.vbs \/act/);
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});
