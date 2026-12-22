import assert from "node:assert/strict";
import { test } from "node:test";
import { billingCsv, contactsCsv, CUSTOMERS, indexBy, selectColumns } from "../src/index.ts";

const SHIPMENTS = [
  { reference: "S-1", weightKg: 2.5, delivered: true, destination: { city: "Leeds" } },
  { reference: "S-2", weightKg: 7, delivered: false, destination: { city: "York" } },
  { reference: "S-3", weightKg: 2.5, delivered: false, destination: { city: "Hull" } },
];

test("selectColumns reduces each row to the named columns, in row order", () => {
  assert.deepEqual(selectColumns(SHIPMENTS, ["weightKg", "reference"]), [
    { reference: "S-1", weightKg: 2.5 },
    { reference: "S-2", weightKg: 7 },
    { reference: "S-3", weightKg: 2.5 },
  ]);
  assert.deepEqual(selectColumns(CUSTOMERS, ["id", "address"]), [
    { id: 1, address: { street: "12 St James's Square", city: "London", country: "GB" } },
    { id: 2, address: { street: "1 Navy Way", city: "Arlington", country: "US" } },
    { id: 3, address: { street: "Bletchley Park", city: "Milton Keynes", country: "GB" } },
    { id: 4, address: { street: "NASA Langley", city: "Hampton", country: "US" } },
  ]);
});

test("selectColumns leaves the input rows unchanged", () => {
  const rows = structuredClone(SHIPMENTS);
  selectColumns(rows, ["reference"]);
  assert.deepEqual(rows, SHIPMENTS);
});

test("selectColumns of no rows is an empty array", () => {
  assert.deepEqual(selectColumns(SHIPMENTS.slice(0, 0), ["reference"]), []);
});

test("indexBy maps each value of the key to its row", () => {
  const byReference = indexBy(SHIPMENTS, "reference");
  assert.ok(byReference instanceof Map);
  assert.deepEqual([...byReference.keys()], ["S-1", "S-2", "S-3"]);
  assert.deepEqual(byReference.get("S-2"), SHIPMENTS[1]);
  assert.deepEqual(indexBy(CUSTOMERS, "id").get(3), CUSTOMERS[2]);
  assert.deepEqual(indexBy(CUSTOMERS, "email").get("grace@example.com"), CUSTOMERS[1]);
});

test("indexBy keeps the last row when values repeat", () => {
  const byWeight = indexBy(SHIPMENTS, "weightKg");
  assert.equal(byWeight.size, 2);
  assert.deepEqual(byWeight.get(2.5), SHIPMENTS[2]);
  assert.deepEqual(byWeight.get(7), SHIPMENTS[1]);
});

test("contactsCsv has id, name and email for every customer, in order", () => {
  assert.equal(
    contactsCsv(CUSTOMERS),
    [
      "id,name,email",
      "1,Ada Lovelace,ada@example.com",
      '2,"Hopper, Grace",grace@example.com',
      "3,Alan Turing,alan@example.com",
      '4,"Katherine ""Katie"" Johnson",katherine@example.com',
    ].join("\n"),
  );
  assert.equal(contactsCsv([...CUSTOMERS].reverse().slice(0, 1)), "id,name,email\n4,\"Katherine \"\"Katie\"\" Johnson\",katherine@example.com");
});

test("billingCsv follows the order of ids and skips ids no customer has", () => {
  assert.equal(billingCsv(CUSTOMERS, [4, 99, 1, 3]), "id,plan,seats,active\n4,pro,5,true\n1,team,12,true\n3,free,1,false");
  assert.equal(billingCsv(CUSTOMERS, []), "id,plan,seats,active");
});
