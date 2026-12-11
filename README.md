# Interior studio · Node.js HTTP lab

A Node.js server renders an interior studio page and displays the URL and method of the request that produced it. The project uses Node’s HTTP and file-system modules directly.

[Explore five captured HTTP exchanges](https://maheshreddy636.github.io/Developing_Server-Side_Application_Using_Node.js/). Follow a conditional GET, inspect a 404, or replay a command against your own server.

## Run and inspect

With Node.js 18 or newer, run these commands from the repository root.

```sh
node --test server.test.js
node server.js
```

Open [the local studio](http://127.0.0.1:3000/?room=living) and follow **Server Info**. Change the query string and reload to see the request panel update. The server listens on the loopback interface. Set `PORT` to use another port.

| Request | Expected response |
| --- | --- |
| `GET /` or `GET /index.html` | Studio page with the current request details |
| `GET /style.css` or `GET /script.js` | Browser asset with its content type |
| `GET /api/request?room=living` | JSON with the request target, method, listening port, and HTTP version |
| Conditional GET or HEAD on a matching asset | 304 with its ETag and an empty body |
| `HEAD /` | Response headers and an empty body |
| Unknown page | 404 |
| Unsupported method | 405 and an Allow header |

## Inspect a real exchange

With the server running, open [the JSON inspector](http://127.0.0.1:3000/api/request?room=living) or run the following in a second terminal.

```sh
curl -i 'http://127.0.0.1:3000/api/request?room=living'
curl -I http://127.0.0.1:3000/style.css
```

Copy the quoted ETag from the second response and send it as the value of an `If-None-Match` header for the same asset. An unchanged asset returns 304 with no body. Editing its bytes produces a new ETag. The HTML and JSON contain per-request data and use `Cache-Control: no-store`.

The server, HTML, and scripts run locally. The photographs and web fonts require internet access. [Original lab notes](README.txt)

Rebuild the static walkthrough with `node build-preview.js` after changing request handling. The test suite compares the published examples with fresh loopback responses.
