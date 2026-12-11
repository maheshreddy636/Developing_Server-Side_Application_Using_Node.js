const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createServer } = require("./server");

let server;
let base;
before(async () => {
  server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});
after(() => new Promise((resolve) => server.close(resolve)));

test("the page shows its own request and renders query text literally", async () => {
  const response = await fetch(base + "/?room=living&view=wide");
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.ok(body.includes("/?room=living&amp;view=wide"));
  assert.ok(body.includes("<strong>GET</strong>"));
});
test("assets have the expected media types", async () => {
  for (const [file, type] of [["style.css", "text/css"], ["script.js", "application/javascript"]]) {
    const response = await fetch(base + "/" + file);
    assert.equal(response.status, 200);
    assert.ok(response.headers.get("content-type").startsWith(type));
  }
});
test("HEAD returns headers and an empty response body", async () => {
  const response = await fetch(base + "/", { method: "HEAD" });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "");
});
test("unknown pages and unsupported methods have distinct responses", async () => {
  assert.equal((await fetch(base + "/missing-room")).status, 404);
  const response = await fetch(base + "/", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});
