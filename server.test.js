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

test("HTML and JSON report the actual bound port and incoming HTTP version", async () => {
  const port = server.address().port;
  const page = await fetch(base);
  assert.match(await page.text(), new RegExp("<strong>" + port + "</strong>"));
  assert.equal(page.headers.get("cache-control"), "no-store");
  const response = await fetch(base + "/api/request?room=living&view=wide");
  assert.match(response.headers.get("content-type"), /^application\/json/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    url: "/api/request?room=living&view=wide", method: "GET", port, httpVersion: "1.1",
  });
});

test("asset validators handle exact, weak, wildcard and stale tags", async () => {
  const initial = await fetch(base + "/style.css");
  const tag = initial.headers.get("etag");
  const css = await initial.text();
  assert.ok(tag);
  for (const [method, value] of [["GET", tag], ["HEAD", '"old", W/' + tag], ["GET", "*"]]) {
    const response = await fetch(base + "/style.css", { method, headers: { "If-None-Match": value } });
    assert.equal(response.status, 304);
    assert.equal(response.headers.get("etag"), tag);
    assert.equal(await response.text(), "");
  }
  const stale = await fetch(base + "/style.css", { headers: { "If-None-Match": '"old"' } });
  assert.equal(stale.status, 200);
  assert.equal(await stale.text(), css);
  const head = await fetch(base + "/style.css", { method: "HEAD" });
  assert.equal(Number(head.headers.get("content-length")), Buffer.byteLength(css));
  assert.equal(await head.text(), "");
});

test("published walkthrough reproduces the running server exchanges", async () => {
  const { capture, render } = require("./build-preview");
  const { readFile } = require("node:fs/promises");
  const path = require("node:path");
  const exchanges = await capture();
  assert.deepEqual(exchanges.map(x => x.status), [200, 200, 304, 404, 405]);
  const published = await readFile(path.join(__dirname, "docs/index.html"), "utf8");
  assert.equal(render(exchanges), published);
});
