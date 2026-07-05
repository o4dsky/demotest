class HandlerRegistry {
  constructor() {
    this.handlers = new Map();
  }

  register(name, handler) {
    if (!handler || typeof handler.execute !== 'function') {
      throw new Error(`Handler "${name}" must implement an execute() method`);
    }
    this.handlers.set(name, handler);
    return this;
  }

  resolve(name) {
    const handler = this.handlers.get(name);
    if (!handler) throw new Error(`Handler not found: "${name}"`);
    return handler;
  }

  has(name) {
    return this.handlers.has(name);
  }

  list() {
    return Array.from(this.handlers.keys());
  }
}

module.exports = HandlerRegistry;