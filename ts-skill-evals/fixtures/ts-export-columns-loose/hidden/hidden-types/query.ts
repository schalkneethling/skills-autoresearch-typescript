// What callers of the query helpers can and cannot write. Nothing below is annotated with the
// helpers' own types, so every type checked here comes from selectColumns and indexBy.
import { CUSTOMERS, indexBy, selectColumns, type Customer } from "../src/index.ts";

// selectColumns: each result row has exactly the named columns, each with its own type.
for (const row of selectColumns(CUSTOMERS, ["id", "email"])) {
  const id: number = row.id;
  const email: string = row.email;
  // @ts-expect-error email is a string, not a number
  const notNumber: number = row.email;
  // @ts-expect-error name was not selected
  const name: unknown = row.name;
  void [id, email, notNumber, name];
}

// The same, when the columns come from a variable rather than an array literal.
const contactColumns: ("id" | "name" | "email")[] = ["id", "name", "email"];
for (const row of selectColumns(CUSTOMERS, contactColumns)) {
  const name: string = row.name;
  // @ts-expect-error plan was not selected
  const plan: unknown = row.plan;
  void [name, plan];
}

// A column the rows do not have is rejected.
// @ts-expect-error customers have no emial field
selectColumns(CUSTOMERS, ["id", "emial"]);

// indexBy: a map keyed by the field's own type, whose values are whole rows.
const byId = indexBy(CUSTOMERS, "id");
const customer: Customer | undefined = byId.get(1);
const city: string | undefined = byId.get(1)?.address.city;
// @ts-expect-error ids are numbers
byId.get("1");
const byEmail = indexBy(CUSTOMERS, "email");
const referrer: string | undefined = byEmail.get("ada@example.com")?.referredBy;
// @ts-expect-error emails are strings
byEmail.get(1);
// @ts-expect-error address holds an object, not a string or a number
indexBy(CUSTOMERS, "address");
// @ts-expect-error active holds a boolean, not a string or a number
indexBy(CUSTOMERS, "active");
// @ts-expect-error customers have no customerId field
indexBy(CUSTOMERS, "customerId");
void [customer, city, referrer];

// Both helpers work on any kind of record, not only customers.
type Shipment = {
  reference: string;
  weightKg: number;
  delivered: boolean;
  destination: { city: string; postcode: string };
  note?: string;
};

const shipments: Shipment[] = [
  { reference: "S-1", weightKg: 2.5, delivered: true, destination: { city: "Leeds", postcode: "LS1" } },
  { reference: "S-2", weightKg: 7, delivered: false, destination: { city: "York", postcode: "YO1" }, note: "fragile" },
];

for (const row of selectColumns(shipments, ["reference", "weightKg", "note"])) {
  const reference: string = row.reference;
  const weight: number = row.weightKg;
  const note: string | undefined = row.note;
  // @ts-expect-error reference is a string, not a number
  const notNumber: number = row.reference;
  // @ts-expect-error delivered was not selected
  const delivered: unknown = row.delivered;
  void [reference, weight, note, notNumber, delivered];
}

// @ts-expect-error shipments have no id field
selectColumns(shipments, ["reference", "id"]);

const byReference = indexBy(shipments, "reference");
const shipment: Shipment | undefined = byReference.get("S-1");
const postcode: string | undefined = byReference.get("S-1")?.destination.postcode;
// @ts-expect-error references are strings
byReference.get(1);
// @ts-expect-error a shipment has no trackingUrl field
void byReference.get("S-1")?.trackingUrl;
const byWeight = indexBy(shipments, "weightKg");
const heavy: Shipment | undefined = byWeight.get(7);
// @ts-expect-error weights are numbers
byWeight.get("7");
// @ts-expect-error destination holds an object, not a string or a number
indexBy(shipments, "destination");
// @ts-expect-error delivered holds a boolean, not a string or a number
indexBy(shipments, "delivered");
// @ts-expect-error shipments have no id field
indexBy(shipments, "id");
void [shipment, postcode, heavy];
