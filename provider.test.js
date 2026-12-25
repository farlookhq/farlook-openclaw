import test from "node:test";
import assert from "node:assert/strict";
import plugin, { provider } from "./index.js";

test("registers a native web search provider and reads its credential", () => {
  let registration;
  plugin.register({
    registerTool() {},
    registerWebSearchProvider(value) {
      registration = value;
    },
  });
  assert.equal(registration.id, "farlook");
  const config = {};
  registration.setConfiguredCredentialValue(config, "test");
  assert.equal(registration.getConfiguredCredentialValue(config), "test");
});

test("maps search results and wraps untrusted content", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://farlook.dev/v1/search");
    assert.equal(options.headers.Authorization, "Bearer test");
    assert.equal(options.redirect, "error");
    assert.deepEqual(JSON.parse(options.body), { query: "docs", max_results: 2 });
    return Response.json({
      results: [
        { title: "Docs", url: "https://example.org/", content: "Excerpt" },
        { title: "Bad", url: "file:///tmp/x", content: "" },
      ],
    });
  });
  const config = {};
  provider.setConfiguredCredentialValue(config, "test");
  const page = await provider.createTool({ config }).execute({ query: " docs ", count: 2 });
  assert.equal(page.count, 1);
  assert.equal(page.results[0].siteName, "example.org");
  assert.match(page.results[0].description, /EXTERNAL_UNTRUSTED_CONTENT/);
  assert.match(page.results[0].title, /Docs/);
});

test("rejects invalid requests and redacts upstream errors", async (t) => {
  const tool = provider.createTool({ searchConfig: { farlook: { apiKey: "test" } } });
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("secret", { status: 429 }));
  await assert.rejects(tool.execute({ query: "x", count: 11 }), /count/);
  await assert.rejects(tool.execute({ query: "" }), /keywords/);
  assert.equal(fetch.mock.callCount(), 0);
  await assert.rejects(
    tool.execute({ query: "x" }),
    (e) => /429/.test(e.message) && !e.message.includes("secret"),
  );
});
