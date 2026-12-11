const http = require("node:http");
const { createHash } = require("node:crypto");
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
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function send(req, res, status, type, body, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": type + "; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(req, res, 405, "text/plain", "Method not allowed", { Allow: "GET, HEAD" });
      return;
    }
    const pathname = req.url.split("?")[0];
    const details = {
      url: req.url,
      method: req.method,
      port: req.socket.localPort,
      httpVersion: req.httpVersion,
    };
    if (pathname === "/api/request") {
      send(req, res, 200, "application/json", JSON.stringify(details));
      return;
    }
    const route = routes.get(pathname);
    if (!route) {
      send(req, res, 404, "text/plain", "Page not found");
      return;
    }

    const [filename, mime] = route;
    try {
      const source = await readFile(path.join(__dirname, filename), "utf8");
      if (filename === "index.html") {
        const body = source.replace(/\{\{(url|method|port|httpVersion)\}\}/g,
          (_, field) => escapeHtml(details[field]));
        send(req, res, 200, mime, body);
        return;
      }

      const tag = '"' + createHash("sha256").update(source).digest("hex") + '"';
      const cacheHeaders = { ETag: tag, "Cache-Control": "no-cache" };
      const validators = (req.headers["if-none-match"] || "").split(",").map(value => value.trim());
      if (validators.some(value => value === "*" || value === tag || value === "W/" + tag)) {
        res.writeHead(304, cacheHeaders);
        res.end();
        return;
      }
      send(req, res, 200, mime, source, cacheHeaders);
    } catch {
      send(req, res, 500, "text/plain", "Unable to load the studio page.");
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
