import { appConfig } from '../config/app.config.js';

export class ThemeManager {
  constructor(root = document.documentElement, storage = globalThis.localStorage) {
    this.root = root;
    this.storage = storage;
  }

  init() {
    const saved = this.storage?.getItem(appConfig.themeKey);
    this.setTheme(saved === 'obsidian' ? 'obsidian' : 'ivory');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      if (button.dataset.themeBound === 'true') {
        return;
      }
      button.dataset.themeBound = 'true';
      button.addEventListener('click', () => this.toggle());
    });
  }

  setTheme(theme) {
    const value = theme === 'obsidian' ? 'obsidian' : 'ivory';
    this.root.dataset.theme = value;
    this.storage?.setItem(appConfig.themeKey, value);
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.brand-lockup, [data-theme-logo]').forEach((img) => {
        const src = img.getAttribute('src');
        if (!src) {
          return;
        }
        if (value === 'obsidian' && src.includes('-light.png')) {
          img.setAttribute('src', src.replace('-light.png', '-dark.png'));
        } else if (value === 'ivory' && src.includes('-dark.png')) {
          img.setAttribute('src', src.replace('-dark.png', '-light.png'));
        }
      });
    }
  }

  toggle() {
    this.setTheme(this.root.dataset.theme === 'ivory' ? 'obsidian' : 'ivory');
  }
}
