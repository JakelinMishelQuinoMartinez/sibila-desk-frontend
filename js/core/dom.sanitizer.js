export class DomSanitizer {
  static setText(element, value) {
    if (!element) {
      return;
    }
    element.textContent = String(value ?? '');
  }

  static createText(value) {
    return document.createTextNode(String(value ?? ''));
  }
}
