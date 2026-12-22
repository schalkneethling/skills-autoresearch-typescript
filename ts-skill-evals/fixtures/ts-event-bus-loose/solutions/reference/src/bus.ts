import type { AppEvents } from "./events.ts";

/** The name of an event the shop publishes, such as `"order.placed"`. */
export type EventName = keyof AppEvents;

export type Listener<Name extends EventName> = (payload: AppEvents[Name]) => void;

export interface EventBus {
  /** Registers a listener and returns a function that removes it. */
  on<Name extends EventName>(event: Name, listener: Listener<Name>): () => void;
  /** Registers a listener that is removed just before its first call. */
  once<Name extends EventName>(event: Name, listener: Listener<Name>): () => void;
  emit<Name extends EventName>(event: Name, payload: AppEvents[Name]): void;
}

export function createEventBus(): EventBus {
  const listeners: { [Name in EventName]: Listener<Name>[] } = {
    "order.placed": [],
    "order.shipped": [],
    "order.cancelled": [],
  };

  function on<Name extends EventName>(event: Name, listener: Listener<Name>): () => void {
    const registered = listeners[event];
    registered.push(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      const index = registered.indexOf(listener);
      if (index !== -1) registered.splice(index, 1);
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
      // Copy first: a listener that removes itself, as `once` does, must not shift the ones after it.
      for (const listener of [...listeners[event]]) listener(payload);
    },
  };
}
