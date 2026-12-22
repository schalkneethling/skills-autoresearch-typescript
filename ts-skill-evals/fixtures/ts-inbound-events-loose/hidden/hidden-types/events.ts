// What callers of the webhook code can and cannot write. Every event below comes from
// parseCarrierEvent, the way the host process gets one.
import { applyEvent, createOrderBook, customerMessage, newOrder, parseCarrierEvent } from "../src/index.ts";

declare const body: string;
const book = createOrderBook([newOrder("A1", "SP100")]);
const result = parseCarrierEvent(body);

// A delivery may have been rejected, so its event cannot be used before checking ok.
// @ts-expect-error the delivery may have been rejected
const uncheckedTracking: string = result.event.tracking;
// @ts-expect-error a parse result is not an event
customerMessage(result);
// @ts-expect-error a parse result is not an event
applyEvent(book, result);

if (result.ok) {
  const event = result.event;

  // Every update has a tracking number and a time.
  const tracking: string = event.tracking;
  const at: string = event.at;

  // The carrier sends only the documented types.
  // @ts-expect-error the carrier sends no "parcel.lost" update
  if (event.type === "parcel.lost") throw new Error("unreachable");

  // Each type carries its own field, and only that one.
  if (event.type === "parcel.in_transit") {
    const location: string = event.location;
    // @ts-expect-error only a delivered update says who signed
    const signedBy: string = event.signedBy;
    // @ts-expect-error only a failed delivery has a reason
    const reason: string = event.reason;
    void [location, signedBy, reason];
  }
  if (event.type === "parcel.delivered") {
    const signedBy: string | null = event.signedBy;
    // @ts-expect-error nobody may have signed
    const signer: string = event.signedBy;
    // @ts-expect-error only an in-transit update has a location
    const location: string = event.location;
    void [signedBy, signer, location];
  }
  if (event.type === "parcel.delivery_failed") {
    const reason: "no_access" | "recipient_absent" | "address_unknown" = event.reason;
    // @ts-expect-error "address_unknown" is also a reason
    const twoReasons: "no_access" | "recipient_absent" = event.reason;
    // @ts-expect-error only a delivered update says who signed
    const signedBy: string = event.signedBy;
    void [reason, twoReasons, signedBy];
  }

  // An accepted event can be acted on.
  const changed: boolean = applyEvent(book, event);
  const message: string = customerMessage(event);
  void [tracking, at, changed, message];
} else {
  const why: string = result.error;
  void why;
}

// Data that was never checked is not an event.
declare const unchecked: { type: string; tracking: string; at: string; location: string };
// @ts-expect-error a type that may be any string is not one the carrier sends
customerMessage(unchecked);
// @ts-expect-error a type that may be any string is not one the carrier sends
applyEvent(book, unchecked);
// @ts-expect-error "weather" is not a reason the carrier sends
customerMessage({ type: "parcel.delivery_failed", tracking: "SP100", at: "2026-03-02T14:05:00Z", reason: "weather" });

void uncheckedTracking;
