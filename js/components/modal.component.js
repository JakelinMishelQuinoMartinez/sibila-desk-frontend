import { BaseComponent } from '../core/base.component.js';

export class ModalComponent extends BaseComponent {
  render({ title, content } = {}) {
    this.root.innerHTML = `
      <dialog class="app-modal">
        <form method="dialog">
          <button class="modal-close" aria-label="Cerrar">Cerrar</button>
          <h2></h2>
          <div class="modal-content"></div>
        </form>
      </dialog>
    `;
    this.root.querySelector('h2').textContent = String(title ?? '');
    this.root.querySelector('.modal-content').textContent = String(content ?? '');
    return this.root.querySelector('dialog');
  }

  open() {
    this.root.querySelector('dialog')?.showModal();
  }

  close() {
    this.root.querySelector('dialog')?.close();
  }
}
