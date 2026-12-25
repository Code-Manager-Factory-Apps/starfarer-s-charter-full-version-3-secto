const listeners = new Map();

export function on(name, fn) {
  if (typeof name !== 'string' || typeof fn !== 'function') return () => {};
  let callbacks = listeners.get(name);
  if (!callbacks) {
    callbacks = new Set();
    listeners.set(name, callbacks);
  }
  callbacks.add(fn);
  return () => {
    callbacks.delete(fn);
    if (callbacks.size === 0) listeners.delete(name);
  };
}

export function emit(name, payload) {
  const callbacks = listeners.get(name);
  if (!callbacks) return;
  // Snapshot so subscriptions can safely change while an event is being delivered.
  [...callbacks].forEach((fn) => fn(payload));
}
