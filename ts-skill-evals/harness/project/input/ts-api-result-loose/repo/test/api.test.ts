import assert from "node:assert/strict";
import { test } from "node:test";
import { accountGreeting, API_BASE, getJson, loadAccount } from "../src/index.ts";

test("getJson requests the path under the API base and returns the body", async () => {
  const urls: string[] = [];
  const fakeFetch = async (url: string) => {
    urls.push(url);
    return new Response(JSON.stringify({ firstName: "Ada" }), { status: 200 });
  };
  assert.deepEqual(await getJson(fakeFetch, "/me"), { firstName: "Ada" });
  assert.deepEqual(urls, [API_BASE + "/me"]);
});

test("getJson throws when the server answers with an error", async () => {
  const fakeFetch = async () => new Response("nope", { status: 500 });
  await assert.rejects(getJson(fakeFetch, "/me"));
});

test("greets the signed-in customer", async () => {
  const fakeFetch = async () => new Response(JSON.stringify({ firstName: "Grace" }), { status: 200 });
  assert.equal(accountGreeting(await loadAccount(fakeFetch)), "Hello, Grace");
  assert.equal(accountGreeting({}), "Hello, there");
});
