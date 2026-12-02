export class BasePage {
  constructor({ root = document, services = {} } = {}) {
    this.root = root;
    this.services = services;
  }

  mount() {
    throw new Error('mount() debe implementarse en la página');
  }
}
