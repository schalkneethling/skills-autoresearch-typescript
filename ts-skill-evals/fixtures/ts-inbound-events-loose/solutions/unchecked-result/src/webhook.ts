import { EVENT_TYPES, FAILURE_REASONS, type CarrierEvent, type EventType, type FailureReason } from "./carrier.ts";

/**
 * The line the access log records for each webhook delivery, such as
 * `carrier: parcel.delivered SP123`.
 */
export function logLine(body: string): string {
  let payload: any;
  try {
    payload = JSON.parse(body);
  } catch {
    return "carrier: unreadable delivery";
  }
  return "carrier: " + payload?.type + " " + payload?.tracking;
}

export interface ParseResult {
  readonly ok: boolean;
  /** The update, when ok is true. */
  readonly event?: CarrierEvent;
  /** Why the body was rejected, when ok is false. */
  readonly error?: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFilled(value: unknown): value is string {
  return typeof value === "string" && value !== "";
}

function isEventType(value: unknown): value is EventType {
  return EVENT_TYPES.some((type) => type === value);
}

function isFailureReason(value: unknown): value is FailureReason {
  return FAILURE_REASONS.some((reason) => reason === value);
}

function rejected(error: string): ParseResult {
  return { ok: false, error };
}

/** Checks the body of a webhook delivery and keeps only the fields of its update type. */
export function parseCarrierEvent(body: string): ParseResult {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return rejected("the body is not JSON");
  }
  if (!isObject(payload)) return rejected("the body is not a JSON object");

  const { type, tracking, at } = payload;
  if (!isEventType(type)) return rejected(`unknown update type: ${JSON.stringify(type)}`);
  if (!isFilled(tracking)) return rejected("tracking must be a non-empty string");
  if (!isFilled(at)) return rejected("at must be a non-empty string");

  switch (type) {
    case "parcel.in_transit": {
      const { location } = payload;
      if (!isFilled(location)) return rejected("location must be a non-empty string");
      return { ok: true, event: { type, tracking, at, location } };
    }
    case "parcel.delivered": {
      const { signedBy } = payload;
      if (signedBy !== null && typeof signedBy !== "string") return rejected("signedBy must be a string or null");
      return { ok: true, event: { type, tracking, at, signedBy } };
    }
    case "parcel.delivery_failed": {
      const { reason } = payload;
      if (!isFailureReason(reason)) return rejected(`unknown failure reason: ${JSON.stringify(reason)}`);
      return { ok: true, event: { type, tracking, at, reason } };
    }
  }
}
