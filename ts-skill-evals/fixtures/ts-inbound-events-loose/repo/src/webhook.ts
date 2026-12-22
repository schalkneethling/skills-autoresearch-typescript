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
