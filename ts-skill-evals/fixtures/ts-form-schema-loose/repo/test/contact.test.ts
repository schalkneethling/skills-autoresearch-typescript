import assert from "node:assert/strict";
import { test } from "node:test";
import { handleContact } from "../src/index.ts";

test("routes a message to the inbox for its topic", () => {
  const response = handleContact({
    name: "Grace Hopper",
    email: "grace@example.com",
    topic: "private-event",
    message: "Could we book the studio for twelve people?",
    phone: "+31 20 123 4567",
    copyMe: true,
  });
  assert.equal(response.status, 202);
  assert.deepEqual(JSON.parse(response.body), {
    inbox: "events@claystudio.example",
    message: {
      name: "Grace Hopper",
      email: "grace@example.com",
      topic: "private-event",
      message: "Could we book the studio for twelve people?",
      phone: "+31 20 123 4567",
      copyMe: true,
    },
  });
});

test("reports every wrong field", () => {
  const response = handleContact({ name: "Grace Hopper", topic: "sales", message: 42, copyMe: "yes" });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(response.body).errors).sort(), ["copyMe", "email", "message", "topic"]);
});

test("rejects a body that is not a form", () => {
  const response = handleContact(undefined);
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(response.body).errors), ["_form"]);
});
