const CONVERSATIONAL_STOP_WORDS = new Set([
  'a', 'al', 'algo', 'ante', 'aqui', 'asi', 'ayuda', 'ayudame', 'busca', 'buscame',
  'buscar', 'como', 'con', 'cual', 'cuando', 'dame', 'de', 'del', 'desde', 'dime',
  'donde', 'el', 'ella', 'ellos', 'en', 'encuentra', 'entre', 'eror', 'erorr',
  'error', 'errores', 'es', 'esa', 'ese', 'eso', 'esta', 'este', 'esto', 'falla',
  'fallando', 'fallo', 'fallos', 'favor', 'ficha', 'funciona', 'hay', 'hola',
  'incidente', 'la', 'las', 'le', 'les', 'lo', 'los', 'llega', 'llegan', 'me',
  'mi', 'mis', 'mostrar', 'mostrarme', 'muestra', 'muestrame', 'necesito', 'no',
  'nos', 'o', 'para', 'pero', 'por', 'problema', 'problemas', 'puedes', 'puedo',
  'que', 'quiero', 'relacionada', 'relacionado', 'relacionafa', 'relacionafo',
  'se', 'si', 'sin', 'sobre', 'solucion', 'soluciones', 'su', 'sus', 'tengo',
  'tiene', 'tienen', 'tu', 'un', 'una', 'unas', 'uno', 'unos', 'ver', 'y'
]);

const SYNONYM_GROUPS = [
  ['wifi', 'wi-fi', 'wlan', 'wireless', 'inalambrico', 'inalambrica', '802.1x', 'ssid', 'roaming', 'autoconfig'],
  ['impresora', 'impresion', 'imprimir', 'printer', 'print', 'spooler', 'cola'],
  ['bateria', 'battery', 'descarga', 'pilas', 'cargador', 'swelling', 'batteryreport'],
  ['pantalla', 'monitor', 'monitores', 'dock', 'docking', 'usbc', 'usb-c', 'displayport', 'video', 'hdmi'],
  ['contrasena', 'password', 'clave', 'bloqueo', 'bloqueada', 'bloqueado', 'lockout', 'credenciales', 'crendenciales'],
  ['correo', 'email', 'mail', 'buzon', 'mailbox', 'outlook', 'webmail', 'exchange', 'imap'],
  ['autenticador', 'authenticator', 'mfa', 'totp', 'push', 'codigo', 'verificacion', '2fa'],
  ['respaldo', 'respaldos', 'backup', 'copia', 'carpeta', 'borrada', 'borrado', 'eliminada', 'eliminado', 'restore'],
  ['nomina', 'payroll', 'csv', 'utf8', 'utf-8', 'acentos', 'encoding', 'codificacion'],
  ['escaner', 'scanner', 'codigo', 'barras', 'barcode', 'almacen', 'warehouse', '429'],
  ['red', 'ethernet', 'cable', 'apipa', '169.254', 'puerto', 'switch', 'mac'],
  ['navegador', 'browser', 'chromium', 'chrome', 'edge', 'sso', 'redirect', 'cookies', 'saml'],
  ['actualizacion', 'actualizaciones', 'windows', 'update', 'wuauserv', 'bits', '0x800705b4'],
  ['activacion', 'activar', 'office', 'word', 'excel', 'kms', 'licencia', '0xc004f074'],
  ['pdf', 'firmado', 'firmados', 'contrato', 'contratos', 'signed', 'certificado', 'certutil'],
  ['antivirus', 'disco', 'lento', 'lentitud', 'endpoint', 'disk', 'scan'],
  ['calienta', 'calentamiento', 'temperatura', 'ventilador', 'apaga', 'thermal', 'throttling'],
  ['vpn', 'dns', 'nxdomain', 'tunel', 'split-tunnel', 'intranet', 'flushdns', 'mtu', 'pppoe', 'tls', 'ssh'],
  ['proxy', 'pac', 'localhost', 'docker', '127.0.0.1', '502'],
  ['erp', 'timeout', '504', 'reporte', 'reportes', 'exportar'],
  ['crm', 'sesion', 'expira', '401', 'token', 'ticket'],
  ['datos', 'bi', 'tablero', 'desactualizados', 'etl', 'stale'],
  ['disco', 'ssd', 'nvme', 'smart', 'sectores'],
  ['onboarding', 'nuevo', 'ingreso', 'git', 'slack', 'permisos', 'acceso']
];

const SYNONYM_LOOKUP = new Map();
for (const group of SYNONYM_GROUPS) {
  const normalizedGroup = group.map((term) => term.replace(/[^a-z0-9]/g, ''));
  for (const term of normalizedGroup) {
    if (!term) continue;
    const existing = SYNONYM_LOOKUP.get(term) ?? new Set();
    for (const alias of normalizedGroup) {
      if (alias) existing.add(alias);
    }
    SYNONYM_LOOKUP.set(term, existing);
  }
}

const normalizePlain = (value) => String(value ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

const tokenizeField = (value) => {
  const plain = normalizePlain(value);
  const rawTokens = plain.split(/[^a-z0-9.-]+/).filter(Boolean);
  const compactSet = new Set();
  for (const token of rawTokens) {
    for (const sub of token.split(/[.-]+/).filter(Boolean)) {
      compactSet.add(sub);
    }
    const merged = token.replace(/[^a-z0-9]/g, '');
    if (merged) {
      compactSet.add(merged);
    }
  }
  return Array.from(compactSet);
};

const levenshtein = (a, b) => {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) {
    return 3;
  }
  const prev = Array.from({ length: n + 1 }, (_, j) => j);
  const curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[n];
};

const fuzzyTokenMatch = (queryToken, fieldTokens) => {
  if (queryToken.length < 3) {
    return false;
  }
  const maxDist = queryToken.length >= 7 ? 2 : (queryToken.length >= 4 ? 1 : 0);
  for (const target of fieldTokens) {
    if (target === queryToken) {
      return true;
    }
    if (queryToken.length >= 4 && (target.includes(queryToken) || queryToken.includes(target))) {
      return true;
    }
    if (maxDist > 0 && target.length >= 4 && levenshtein(queryToken, target) <= maxDist) {
      return true;
    }
  }
  return false;
};

export class KnowledgeSearchMatcher {
  static extractTerms(rawQuery) {
    const plain = normalizePlain(rawQuery);
    const words = plain.split(/[^a-z0-9]+/).filter(Boolean);

    const primaryTerms = [];
    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      if (word.length < 2 || CONVERSATIONAL_STOP_WORDS.has(word)) {
        continue;
      }
      primaryTerms.push(word);
      if (i + 1 < words.length) {
        const next = words[i + 1];
        if (!CONVERSATIONAL_STOP_WORDS.has(next) && word.length <= 4 && next.length <= 4) {
          primaryTerms.push(`${word}${next}`);
        }
      }
    }

    if (!primaryTerms.length) {
      return [];
    }

    return primaryTerms.map((term) => {
      const variants = new Set([term]);
      const directAliases = SYNONYM_LOOKUP.get(term);
      if (directAliases) {
        for (const alias of directAliases) variants.add(alias);
      } else if (term.length >= 5) {
        for (const [key, aliases] of SYNONYM_LOOKUP.entries()) {
          if (key.length >= 4 && levenshtein(term, key) <= 1) {
            for (const alias of aliases) variants.add(alias);
          }
        }
      }
      return { term, variants: Array.from(variants) };
    });
  }

  static scoreArticle(article, termGroups) {
    if (!article || !termGroups.length) {
      return 0;
    }

    const titleTokens = tokenizeField(article.title);
    const metaTokens = tokenizeField([
      article.categoryName,
      article.categoryCode,
      article.problem,
      article.symptoms
    ].join(' '));
    const detailTokens = tokenizeField([article.cause, article.solution].join(' '));

    let totalScore = 0;
    let matchedGroups = 0;

    for (const group of termGroups) {
      let bestWeight = 0;
      for (const variant of group.variants) {
        const exactTitle = titleTokens.includes(variant);
        const exactMeta = metaTokens.includes(variant);
        const exactDetail = detailTokens.includes(variant);

        if (exactTitle) {
          bestWeight = Math.max(bestWeight, variant.startsWith('0x') ? 10 : 6);
        } else if (exactMeta) {
          bestWeight = Math.max(bestWeight, variant.startsWith('0x') ? 8 : 4);
        } else if (exactDetail) {
          bestWeight = Math.max(bestWeight, 2);
        } else if (fuzzyTokenMatch(variant, titleTokens)) {
          bestWeight = Math.max(bestWeight, 4);
        } else if (fuzzyTokenMatch(variant, metaTokens)) {
          bestWeight = Math.max(bestWeight, 2.5);
        } else if (fuzzyTokenMatch(variant, detailTokens)) {
          bestWeight = Math.max(bestWeight, 1.5);
        }
      }

      if (bestWeight > 0) {
        matchedGroups += 1;
        totalScore += bestWeight;
      }
    }

    if (matchedGroups === 0) {
      return 0;
    }

    return totalScore + (matchedGroups * 2);
  }

  static rank(articles = [], rawQuery = '', { limit = 5 } = {}) {
    if (!Array.isArray(articles) || !articles.length) {
      return [];
    }
    const termGroups = KnowledgeSearchMatcher.extractTerms(rawQuery);
    if (!termGroups.length) {
      return [];
    }

    return articles
      .map((article) => ({
        article,
        score: KnowledgeSearchMatcher.scoreArticle(article, termGroups)
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((entry) => entry.article);
  }
}
