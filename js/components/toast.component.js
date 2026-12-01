export class ToastComponent {
  constructor(root = document.body) {
    this.root = root;
  }

  show(message, { duration = 4000, role = 'status' } = {}) {
    let region = this.root.querySelector('.toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      this.root.append(region);
    }
    const toast = document.createElement('p');
    toast.className = 'toast';
    toast.setAttribute('role', role);
    toast.textContent = String(message ?? '');
    region.append(toast);
    globalThis.setTimeout(() => {
      toast.remove();
    }, duration);
    return toast;
  }
}
