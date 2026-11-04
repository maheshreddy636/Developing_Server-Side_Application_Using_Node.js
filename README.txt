ELEGENT INTERIOR STUDIO — EXPERIMENT 10
DEVELOPING SERVER-SIDE APPLICATION USING NODE.JS

AIM
Develop a basic server-side application using Node.js and implement HTTP request handling to deliver responses to clients, adapted to the Elegent Interior Studio theme.

FILES
server.js  - Node.js HTTP server
index.html - Studio webpage served by Node
style.css  - Responsive visual design
script.js  - Small browser interaction
images/    - Local SVG interior visuals
README.txt - Setup guide

HOW TO RUN
1. Extract the ZIP.
2. Open the extracted folder in VS Code.
3. Open the integrated terminal in this folder.
4. Run: node server.js
5. Wait for the terminal message that the server is running.
6. Open Chrome and visit http://localhost:3000
7. Check the "Live Server Response" section to see request URL and method.

WHAT THIS EXPERIMENT DEMONSTRATES
- Node.js runtime
- require('http') built-in module
- http.createServer()
- req (client request) and res (server response)
- res.writeHead() with HTTP status and Content-Type
- res.end()
- server.listen()
- req.url and req.method displayed in the served webpage
- localhost:3000

NOTES
This project uses only Node.js built-in modules; no npm install is needed.
The browser request details are inserted by the server before the HTML is sent.
Local SVG illustrations are included in the images folder. Google Fonts is optional; the page uses fallback fonts if unavailable.

RESULT
Thus, a server-side application for Elegent Interior Studio was developed and executed successfully using Node.js. The HTTP server handles client requests and displays the studio webpage with interior project cards and server request information.
