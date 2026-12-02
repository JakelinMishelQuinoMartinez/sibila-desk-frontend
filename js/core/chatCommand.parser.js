const INLINE_COMMAND_REGEX = /(?:^|\s)\/(ficha|buscar|prompt|limpiar|ayuda|help)\b/i;

const ERROR_INTENT_REGEX = /\b(error|erorr|eror|errores|falla|fallo|fallos|fallando|caida|caido|problema|problemas|incidente|bug|bloqueo|bloqueado|crash|timeout|no\s+funciona|no\s+carga|no\s+abre|no\s+conecta|0x[0-9a-f]+)\b/i;

const SHEET_STOP_WORDS = new Set([
  'ver', 'dame', 'muestrame', 'muéstrame', 'quiero', 'necesito', 'puedes',
  'mostrar', 'mostrarme', 'consultar', 'consulta', 'abre', 'abrir', 'busca',
  'buscar', 'por', 'favor', 'la', 'el', 'los', 'las', 'un', 'una', 'de',
  'del', 'al', 'sobre', 'con', 'para', 'en', 'este', 'ese', 'esta', 'esa',
  'esto', 'eso', 'mi', 'su', 'tecnica', 'técnica', 'completa', 'articulo', 'artículo'
]);

const extractSheetSearchTerm = (rawText, commandIndex, commandLength) => {
  const before = rawText.slice(0, commandIndex);
  const after = rawText.slice(commandIndex + commandLength);
  const combined = `${before} ${after}`.trim();
  if (!combined) {
    return '';
  }
  const tokens = combined
    .split(/\s+/)
    .map((token) => token.replace(/^[.,;:!?¿¡()[\]"']+|[.,;:!?¿¡()[\]"']+$/g, ''))
    .filter(Boolean);

  const meaningful = tokens.filter((token) => !SHEET_STOP_WORDS.has(token.toLowerCase()));
  return meaningful.join(' ').trim();
};

export class ChatCommandParser {
  static parse(rawText) {
    const normalized = String(rawText ?? '').trim();
    if (!normalized) {
      return { type: 'empty' };
    }

    const match = INLINE_COMMAND_REGEX.exec(normalized);
    if (!match) {
      if (normalized.startsWith('/')) {
        return {
          type: 'invalid_command',
          message: 'Comando no reconocido. Escribe /ayuda para ver los comandos disponibles.'
        };
      }
      return { type: 'query', text: normalized };
    }

    const command = match[1].toLowerCase();
    const slashOffset = match.index + match[0].indexOf('/');
    const commandTokenLength = command.length + 1;
    const afterCommand = normalized.slice(slashOffset + commandTokenLength);

    if (command === 'ficha') {
      const immediateNumber = /^\s*#?(-?\d+)\b/.exec(afterCommand);
      if (immediateNumber) {
        const parsedId = Number.parseInt(immediateNumber[1], 10);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
          return {
            type: 'invalid_command',
            message: 'Indica un identificador de ficha positivo (ejemplo: /ficha 1).'
          };
        }
        return { type: 'sheet', articleId: parsedId, searchTerm: '' };
      }

      const searchTerm = extractSheetSearchTerm(normalized, slashOffset, commandTokenLength);
      return { type: 'sheet', articleId: null, searchTerm };
    }

    if (command === 'buscar') {
      const afterText = afterCommand.trim();
      const beforeText = normalized.slice(0, slashOffset).trim();
      const query = afterText || beforeText;
      if (!query) {
        return {
          type: 'invalid_command',
          message: 'Escribe un término junto a /buscar (ejemplo: /buscar DNS).'
        };
      }
      return { type: 'search', query };
    }

    if (command === 'prompt') {
      return { type: 'prompt' };
    }

    if (command === 'limpiar') {
      return { type: 'clear' };
    }

    if (command === 'ayuda' || command === 'help') {
      return { type: 'help' };
    }

    return {
      type: 'invalid_command',
      message: 'Comando no reconocido. Escribe /ayuda para ver los comandos disponibles.'
    };
  }

  static hasErrorIntent(rawText) {
    const plain = String(rawText ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    if (!plain) {
      return false;
    }
    return ERROR_INTENT_REGEX.test(plain);
  }

  static buildIncidentRegistrationUrl({ title = '', description = '' } = {}) {
    const cleanDesc = String(description ?? '').trim().slice(0, 500);
    const cleanTitle = String(title ?? '').trim().slice(0, 120);
    const params = new URLSearchParams();
    if (cleanTitle) {
      params.set('title', cleanTitle);
    }
    if (cleanDesc) {
      params.set('description', cleanDesc);
    }
    const query = params.toString();
    return query ? `/pages/incidents.html?${query}` : '/pages/incidents.html';
  }
}
