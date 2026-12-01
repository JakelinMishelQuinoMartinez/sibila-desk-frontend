import { appConfig } from '../config/app.config.js';

export class ThemeManager {
  constructor(root = document.documentElement, storage = globalThis.localStorage) {
    this.root = root;
    this.storage = storage;
  }

  init() {
    const saved = this.storage.getItem(appConfig.themeKey);
    this.setTheme(saved === 'obsidian' ? 'obsidian' : 'ivory');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.addEventListener('click', () => this.toggle());
    });
  }

  setTheme(theme) {
    const value = theme === 'obsidian' ? 'obsidian' : 'ivory';
    this.root.dataset.theme = value;
    this.storage.setItem(appConfig.themeKey, value);
  }

  toggle() {
    this.setTheme(this.root.dataset.theme === 'ivory' ? 'obsidian' : 'ivory');
  }
}
