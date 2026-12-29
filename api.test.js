import test from "node:test";
import assert from "node:assert/strict";
import cases from "./cases.json" with { type: "json" };
import { prepare, operations } from "./request-builder.js";
import plugin from "./index.js";

const auth = {
  apiKey: "test",
  allowWrites: true,
  webhookUrl: "https://example.org/notify",
  webhookSecret: "s".repeat(32),
};
function verify(req, c) {
  const url = new URL(req.url);
  assert.equal(url.origin, "https://farlook.dev");
  assert.equal(url.pathname, c.path);
  assert.equal(req.method, c.method);
  assert.equal(req.headers.Authorization, "Bearer test");
  assert.equal(req.headers["Idempotency-Key"], c.args.idempotency_key);
  if (c.method === "GET") {
    assert.equal(req.body, undefined);
    assert.deepEqual(
      Object.fromEntries(url.searchParams),
      Object.fromEntries(Object.entries(c.params).map(([k, v]) => [k, String(v)])),
    );
  } else {
    assert.deepEqual(JSON.parse(req.body ?? "{}"), c.params);
    assert.equal(url.search, "");
  }
}
test("write operations require operator permission and confirmation", () => {
  const writes = Object.keys(operations).filter((k) => operations[k].write);
  assert.equal(writes.length, 4);
  for (const k of writes) {
    assert.throws(() => prepare(k, cases[k].args, {}), /permission/);
    assert.throws(() => prepare(k, { ...cases[k].args, confirm: false }, auth), /permission/);
  }
});
test("rejects unsafe request inputs before using a key", () => {
  const url = "https://example.org/";
  for (const [k, args] of [
    ["map", { url: "https://u:p@example.org/" }],
    ["crawl", { url, max_pages: 21 }],
    ["jobs", { cursor: "0" }],
    ["job", { job_id: "../usage" }],
    ["data_method", { platform: "store", method: "../usage" }],
    ["data_call", { platform: "store", method: "product", params_json: "[]" }],
    ["logs", { limit: 101 }],
    ["get_monitor", { monitor_id: "invalid" }],
    ["batch_extract", { urls: [url, url] }],
    ["rewind", { url, format: "diff", snapshot_as_of: "2026-02-29", compare_as_of: "2026-03-01" }],
    ["rewind", { url, format: "diff", snapshot_as_of: "2026-03-01", compare_as_of: "2026-01-01" }],
    ["extract", { url, options_json: '{"url":"https://other.example"}' }],
    ["contents", { ids: Array(11).fill(url), snapshot_as_of: "2026-01-01" }],
  ])
    assert.throws(() => prepare(k, args, auth));
});
test("all native tools dispatch authenticated requests with wrapped responses", async (t) => {
  const tools = {};
  plugin.register({
    pluginConfig: { webSearch: { apiKey: "test" }, allowWrites: true },
    registerWebSearchProvider() {},
    registerTool(tool, opts) {
      assert.equal(opts.optional, true);
      tools[tool.name] = tool;
    },
  });
  assert.equal(Object.keys(tools).length, 27);
  const backup = { ...process.env };
  t.after(() => {
    process.env = backup;
  });
  Object.assign(process.env, {
    FARLOOK_WEBHOOK_URL: auth.webhookUrl,
    FARLOOK_WEBHOOK_SECRET: auth.webhookSecret,
    FARLOOK_SLACK_URL: "",
    FARLOOK_ALERT_EMAIL: "",
  });
  let current;
  const fetch = t.mock.method(globalThis, "fetch", async (url, req) => {
    verify({ url, ...req }, current);
    assert.equal(req.redirect, "error");
    return Response.json({ example: "response" }, { status: 202 });
  });
  for (const [name, c] of Object.entries(cases)) {
    current = c;
    const tool = tools["farlook_" + name];
    assert(!JSON.stringify(tool.parameters).includes("webhookSecret"));
    const result = await tool.execute("test", c.args);
    assert.match(result.content[0].text, /EXTERNAL_UNTRUSTED_CONTENT/);
    assert.match(result.content[0].text, /response/);
  }
  assert.equal(fetch.mock.callCount(), 27);
});

test("combined archive formats and bounded highlights", () => {
  const args = { url: "https://example.org/", format: "markdown_html", snapshot_as_of: "2026-01-01" };
  const req = prepare("rewind", { ...args, options_json: '{"highlights":{"maxCharacters":12}}' });
  assert.deepEqual(JSON.parse(req.body).formats, ["markdown", "html"]);
  assert.throws(() =>
    prepare("rewind", { ...args, options_json: '{"highlights":{"maxCharacters":5001}}' }),
  );
});
