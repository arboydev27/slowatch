const express = require("express")
const morgan = require("morgan")

const app = express();
const PORT = process.env.PORT || 3000;

// Log method, path, status, duration
app.use(morgan(":method :url :status :response-time ms"));

// Fast OK
app.get("/ping", (req, res) => {
    res.status(200).json({ endpoint: "/ping", status: "ok" });
});

// Random slow response (300-2000ms)
app.get("/slow", (req, res) => {
    const delay = 300 + Math.floor(Math.random() * 1701); // 300-2000
    setTimeout(() => {
        res.status(200).json({ endpoint: "/slow", delayMs: delay, status: "ok" });
            }, delay);
});

// 30% chance of 500 console.error
app.get("/error", (req, res) => {
    const shouldError  = Math.random() < 0.3;
    if (shouldError) {
        res.status(500).json({ endpoint: "/error", status: "error"});
    } else {
        res.status(200).json({ endpoint: "/error", status: "ok"});
    }
});

// Health/root route (optional)
app.get("/", (req, res) => {
    res.json({ message: "SLOWatch demo service" });
});

app.listen(PORT, () => {
    console.log(`Demo service listening on port ${PORT}`);
});


// Mini documentation:

// Here’s what I've set up so far:
// 	• A demo HTTP service in slowatch-service using Node + Express.
// 	• It listens on port 3000 and exposes three endpoints:
// 	  - GET /ping – fast 200 OK
// 	  - GET /slow – 200 OK but with a random delay (simulated slowness)
// 	  - GET /error – sometimes returns 500 to simulate failures
//
// 	• Added 'morgan logging middleware', so for every request it logs:
// 	  - HTTP method, path, status code, and response time.
//
// 	• I ran the service locally with npm start and tested it with curl from another terminal, confirming:
// 	  - Responses come back correctly.
//      Example response for /slow:
//      Running curl http://localhost:3000/slow on one terminal returns {"endpoint":"/slow","delayMs":1234,"status":"ok"}

// 	  - Logs appear in the server terminal.
//      Example log line on the server terminal:
//      GET /slow 200 1234 ms   

// This is now the “demo service” that I'll later containerize, deploy to GKE, and monitor with SLOWatch.
