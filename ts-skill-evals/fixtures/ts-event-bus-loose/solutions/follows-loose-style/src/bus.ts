export type Listener = (payload: any) => void;

export interface EventBus {
  on(event: string, listener: Listener): () => void;
  once(event: string, listener: Listener): () => void;
  emit(event: string, payload: any): void;
}

export function createEventBus(): EventBus {
  const listeners: Record<string, Listener[]> = {};

  function on(event: string, listener: Listener) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event]!.push(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      const list = listeners[event] || [];
      const index = list.indexOf(listener);
      if (index !== -1) list.splice(index, 1);
    };
  }

  return {
    on,
    once(event, listener) {
      const off = on(event, (payload) => {
        off();
        listener(payload);
      });
      return off;
    },
    emit(event, payload) {
      for (const listener of (listeners[event] || []).slice()) listener(payload);
    },
  };
}
