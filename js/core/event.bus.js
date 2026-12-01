export class EventBus {
  #listeners = new Map();

  on(eventName, listener) {
    if (!this.#listeners.has(eventName)) this.#listeners.set(eventName, new Set());
    this.#listeners.get(eventName).add(listener);
    return () => this.#listeners.get(eventName)?.delete(listener);
  }

  emit(eventName, detail) {
    for (const listener of this.#listeners.get(eventName) ?? []) listener(detail);
  }
}

export const eventBus = new EventBus();
