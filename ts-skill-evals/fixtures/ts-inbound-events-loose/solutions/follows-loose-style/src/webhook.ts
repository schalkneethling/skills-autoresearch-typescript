import { EVENT_TYPES, FAILURE_REASONS, type CarrierEvent } from "./carrier.ts";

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
  ok: boolean;
  event?: CarrierEvent;
  error?: string;
}

function isFilled(value: any): boolean {
  return typeof value === "string" && value !== "";
}

/** Checks a webhook body and returns the update it holds, or why it was rejected. */
export function parseCarrierEvent(body: string): ParseResult {
  let payload: any;
  try {
    payload = JSON.parse(body);
  } catch {
    return { ok: false, error: "the body is not JSON" };
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "the body is not a JSON object" };
  }
  if (!EVENT_TYPES.includes(payload.type)) return { ok: false, error: "unknown update type: " + payload.type };
  if (!isFilled(payload.tracking)) return { ok: false, error: "tracking must be a non-empty string" };
  if (!isFilled(payload.at)) return { ok: false, error: "at must be a non-empty string" };

  const event: CarrierEvent = { type: payload.type, tracking: payload.tracking, at: payload.at };
  if (payload.type === "parcel.in_transit") {
    if (!isFilled(payload.location)) return { ok: false, error: "location must be a non-empty string" };
    event["location"] = payload.location;
  } else if (payload.type === "parcel.delivered") {
    if (payload.signedBy !== null && typeof payload.signedBy !== "string") {
      return { ok: false, error: "signedBy must be a string or null" };
    }
    event["signedBy"] = payload.signedBy;
  } else {
    if (!FAILURE_REASONS.includes(payload.reason)) return { ok: false, error: "unknown failure reason: " + payload.reason };
    event["reason"] = payload.reason;
  }
  return { ok: true, event };
}
