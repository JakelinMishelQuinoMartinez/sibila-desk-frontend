export class ChatCommandParser {
  static parse(rawText) {
    const normalized = String(rawText ?? '').trim();
    if (!normalized) {
      return { type: 'empty' };
    }

    if (!normalized.startsWith('/')) {
      return { type: 'query', text: normalized };
    }

    const spaceIndex = normalized.search(/\s/);
    const command = (spaceIndex === -1 ? normalized : normalized.slice(0, spaceIndex)).toLowerCase();
    const argument = spaceIndex === -1 ? '' : normalized.slice(spaceIndex + 1).trim();

    if (command === '/ficha') {
      if (!argument) {
        return { type: 'sheet', articleId: null };
      }
      if (/^\d+$/.test(argument)) {
        const parsedId = Number.parseInt(argument, 10);
        if (Number.isInteger(parsedId) && parsedId > 0) {
          return { type: 'sheet', articleId: parsedId };
        }
      }
      return {
        type: 'invalid_command',
        message: 'Usa /ficha para ver la última solución o /ficha <id> con un número válido (ejemplo: /ficha 1).'
      };
    }

    if (command === '/buscar') {
      if (!argument) {
        return {
          type: 'invalid_command',
          message: 'Escribe un término después de /buscar (ejemplo: /buscar DNS).'
        };
      }
      return { type: 'search', query: argument };
    }

    if (command === '/prompt') {
      return { type: 'prompt' };
    }

    if (command === '/limpiar') {
      return { type: 'clear' };
    }

    if (command === '/ayuda' || command === '/help') {
      return { type: 'help' };
    }

    return {
      type: 'invalid_command',
      message: 'Comando no reconocido. Escribe /ayuda para ver los comandos disponibles.'
    };
  }
}
