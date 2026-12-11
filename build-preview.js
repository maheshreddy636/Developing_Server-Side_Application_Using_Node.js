const { once } = require("node:events");
const fs = require("node:fs/promises");
const path = require("node:path");
const { createServer } = require("./server");

const examples = [
  { id: "inspect", title: "Inspect a request", method: "GET", target: "/api/request?room=living",
    note: "The inspector echoes the URL, method, listening port, and HTTP version as JSON." },
  { id: "headers", title: "Read asset headers", method: "HEAD", target: "/style.css",
    note: "HEAD returns the asset’s headers. Content-Length describes the GET representation even though this response has no body." },
  { id: "cached", title: "Revalidate an asset", method: "GET", target: "/style.css",
    note: "The client sends the ETag from the previous exchange. The matching validator lets it reuse its copy of the stylesheet." },
  { id: "missing", title: "Request a missing page", method: "GET", target: "/missing-room",
    note: "The route table has no entry for this path, so the server returns a short text response." },
  { id: "method", title: "Try another method", method: "POST", target: "/",
    note: "The server accepts GET and HEAD. Its Allow header tells the client which methods it supports." },
];

function html(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function capture() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  const captures = [];
  let tag;
  try {
    for (const example of examples) {
      const headers = example.id === "cached" ? { "If-None-Match": tag } : {};
      const response = await fetch("http://127.0.0.1:" + port + example.target, { method: example.method, headers });
      if (example.id === "headers") tag = response.headers.get("etag");
      const responseLines = ["HTTP/1.1 " + response.status + " " + response.statusText];
      for (const key of ["Content-Type", "Content-Length", "Cache-Control", "ETag", "Allow"]) {
        if (example.id === "inspect" && key === "Content-Length") continue;
        if (response.headers.has(key)) responseLines.push(key + ": " + response.headers.get(key));
      }
      let body = await response.text();
      if (example.id === "inspect") {
        const data = JSON.parse(body);
        if (data.port !== port) throw new Error("The inspector reported the wrong port.");
        // Use the documented local port so the published example is reproducible.
        body = JSON.stringify({ ...data, port: 3000 }, null, 2);
      }
      const command = ["curl", example.method === "HEAD" ? "-I" : "-i"];
      if (example.method === "POST") command.push("-X POST");
      if (headers["If-None-Match"]) command.push("-H 'If-None-Match: " + tag + "'");
      command.push("'http://127.0.0.1:3000" + example.target + "'");
      captures.push({ ...example, status: response.status, response: responseLines.join("\n"),
        body, command: command.join(" ") });
    }
    return captures;
  } finally {
    server.closeIdleConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

function render(captures) {
  const links = captures.map(x => '<a href="#' + x.id + '"><span>' + x.title +
    '</span><span class="code">' + x.status + '</span></a>').join("\n");
  const sections = captures.map(x => `
<section class="exchange" id="${x.id}" aria-labelledby="${x.id}-title">
  <div class="route"><b>${x.method}</b><code>${html(x.target)}</code></div>
  <h2 id="${x.id}-title">${html(x.title)}</h2><p>${html(x.note)}</p>
  <h3>Replay with curl</h3><pre><code>${html(x.command)}</code></pre>
  <h3>Response headers</h3><pre><code>${html(x.response)}</code></pre>
  ${x.body ? '<h3>Response body</h3><pre><code>' + html(x.body) + '</code></pre>' : '<p class="empty">Response body is empty.</p>'}
</section>`).join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HTTP exchanges · Interior studio server</title><link rel="stylesheet" href="./preview.css"></head>
<body><a class="skip" href="#inspect">Skip to exchanges</a>
<header><span>Interior studio / Node.js lab</span><a href="https://github.com/maheshreddy636/Developing_Server-Side_Application_Using_Node.js">Source code ↗</a></header>
<main><div class="intro"><h1>Inside an HTTP exchange.</h1>
<p>Follow five requests through a Node.js server. Each response was captured from the running application. Start it with <code>node server.js</code> to replay the commands.</p></div>
<div class="layout"><nav aria-label="HTTP exchanges">${links}</nav><div>${sections}</div></div></main>
<footer>Captures show selected headers. JSON is formatted for reading, and ports in commands and JSON are shown as 3000. Content-Length describes the original response bytes.</footer>
</body></html>\n`;
}

if (require.main === module) {
  capture().then(result => fs.writeFile(path.join(__dirname, "docs/index.html"), render(result)))
    .catch(error => { console.error(error); process.exitCode = 1; });
}

module.exports = { capture, render };
