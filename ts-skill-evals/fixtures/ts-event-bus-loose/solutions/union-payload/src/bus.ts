import type { AppEvents } from "./events.ts";

/** The name of an event the shop publishes, such as `"order.placed"`. */
export type EventName = keyof AppEvents;

/** The payload of any event. */
export type Payload = AppEvents[EventName];

export type Listener = (payload: Payload) => void;

export interface EventBus {
  on(event: EventName, listener: Listener): () => void;
  once(event: EventName, listener: Listener): () => void;
  emit(event: EventName, payload: Payload): void;
}

export function createEventBus(): EventBus {
  const listeners: Record<EventName, Listener[]> = {
    "order.placed": [],
    "order.shipped": [],
    "order.cancelled": [],
  };

  function on(event: EventName, listener: Listener): () => void {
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
