export class BaseComponent {
  constructor(root) {
    if (!root) {
      throw new TypeError('El elemento raíz es obligatorio');
    }
    this.root = root;
  }

  render() {
    throw new Error('render() debe implementarse en el componente');
  }
}
