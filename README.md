# Interior studio · Node.js HTTP lab

A Node.js server renders an interior studio page and displays the URL and method of the request that produced it. The project uses Node’s HTTP and file-system modules directly.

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
| `HEAD /` | Response headers and an empty body |
| Unknown page | 404 |
| Unsupported method | 405 and an Allow header |

The page and its scripts run locally. The photographs require internet access. [Original lab notes](README.txt)
