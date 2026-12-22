/**
 * What Swiftpost's tracking webhook sends. Swiftpost posts one delivery per tracking update,
 * with a JSON object as its body. Every update has these fields:
 *
 * - `type`: what happened, one of EVENT_TYPES
 * - `tracking`: the tracking number of the parcel
 * - `at`: when it happened, as an ISO 8601 date and time, such as `"2026-03-02T14:05:00Z"`
 *
 * Each type adds one field of its own:
 *
 * | type                     | field      | value                                                        |
 * | ------------------------ | ---------- | ------------------------------------------------------------ |
 * | `parcel.in_transit`      | `location` | the depot or town where the parcel was scanned               |
 * | `parcel.delivered`       | `signedBy` | the name of the person who signed for it, or null if nobody  |
 * | `parcel.delivery_failed` | `reason`   | why the parcel could not be delivered, one of FAILURE_REASONS |
 *
 * Swiftpost adds fields from time to time without notice, and the webhook URL is public,
 * so a delivery can hold anything at all.
 */
export type CarrierEvent = Record<string, any>;

/** Every update type Swiftpost sends. */
export const EVENT_TYPES = ["parcel.in_transit", "parcel.delivered", "parcel.delivery_failed"];

/** Every reason Swiftpost gives for a failed delivery. */
export const FAILURE_REASONS = ["no_access", "recipient_absent", "address_unknown"];
