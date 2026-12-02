import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const parseThemeTokens = (cssText, selectorPattern) => {
  const match = cssText.match(selectorPattern);
  assert.ok(match, `Theme block not found for pattern: ${selectorPattern}`);
  const tokens = {};
  for (const lineMatch of match[1].matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[lineMatch[1]] = lineMatch[2].toLowerCase();
  }
  return tokens;
};

const channelLuminance = (hexPair) => {
  const srgb = Number.parseInt(hexPair, 16) / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex) => {
  const clean = hex.replace('#', '');
  const r = channelLuminance(clean.slice(0, 2));
  const g = channelLuminance(clean.slice(2, 4));
  const b = channelLuminance(clean.slice(4, 6));
  return (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
};

const contrastRatio = (fgHex, bgHex) => {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
};

test('Ivory and Obsidian palettes satisfy WCAG AA (>= 4.5:1) contrast pairs', () => {
  const css = readFileSync(resolve(process.cwd(), 'css/tokens.css'), 'utf8');
  const ivory = parseThemeTokens(css, /:root\s*\{([^}]+)\}/);
  const obsidian = parseThemeTokens(css, /:root\[data-theme="obsidian"\]\s*\{([^}]+)\}/);

  for (const [name, tokens] of [['ivory', ivory], ['obsidian', obsidian]]) {
    const pairs = [
      ['--color-text', '--color-bg'],
      ['--color-text', '--color-surface'],
      ['--color-muted', '--color-surface'],
      ['--color-primary-contrast', '--color-primary'],
      ['--color-danger', '--color-surface']
    ];
    for (const [fg, bg] of pairs) {
      assert.ok(tokens[fg], `${name} missing token ${fg}`);
      assert.ok(tokens[bg], `${name} missing token ${bg}`);
      const ratio = contrastRatio(tokens[fg], tokens[bg]);
      assert.ok(
        ratio >= 4.5,
        `${name}: contrast ${fg} (${tokens[fg]}) on ${bg} (${tokens[bg]}) was ${ratio.toFixed(2)}, expected >= 4.5`
      );
    }
  }
});
