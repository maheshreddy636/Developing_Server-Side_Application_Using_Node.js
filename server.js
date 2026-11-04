const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const publicFolder = __dirname;

const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

const server = http.createServer(function (req, res) {
  let requestPath = req.url.split("?")[0];

  if (requestPath === "/") {
    const filePath = path.join(publicFolder, "index.html");

    fs.readFile(filePath, "utf8", function (error, html) {
      if (error) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Unable to load the studio webpage.");
        return;
      }

      html = html.replace("{{REQUEST_URL}}", req.url);
      html = html.replace("{{REQUEST_METHOD}}", req.method);

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    });
    return;
  }

  const filePath = path.join(publicFolder, requestPath);
  if (!filePath.startsWith(publicFolder)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, function (error, data) {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 - File not found");
      return;
    }

    const type = mimeTypes[path.extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  });
});

server.listen(PORT, function () {
  console.log("Elegent Interior Studio server running at http://localhost:" + PORT);
});
