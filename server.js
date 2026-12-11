const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const routes = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/style.css", ["style.css", "text/css"]],
  ["/script.js", ["script.js", "application/javascript"]],
]);

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end("Method not allowed");
      return;
    }
    const route = routes.get(req.url.split("?")[0]);
    if (!route) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Page not found");
      return;
    }

    const [filename, mime] = route;
    try {
      let body = await readFile(path.join(__dirname, filename), "utf8");
      if (filename === "index.html") {
        const fields = { REQUEST_URL: req.url, REQUEST_METHOD: req.method };
        body = body.replace(/\{\{(REQUEST_URL|REQUEST_METHOD)\}\}/g,
          (_, field) => escapeHtml(fields[field]));
      }
      res.writeHead(200, { "Content-Type": mime + "; charset=utf-8", "X-Content-Type-Options": "nosniff" });
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Unable to load the studio page.");
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const server = createServer();
  server.listen(port, "127.0.0.1", () => {
    console.log("Studio running at http://127.0.0.1:" + server.address().port);
  });
}

module.exports = { createServer };
