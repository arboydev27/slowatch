const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for all routes
app.use(cors());

// Log basic info
app.use(morgan(":method :url :status :response-time ms"));

// Simple helper to fake SLO data
function getFakeSloSummary() {
  const windowMinutes = 10;
  const totalRequests = 100 + Math.floor(Math.random() * 200); // 100–300

  // Success rate around 95–99%
  const successRate = 0.95 + Math.random() * 0.04;
  const errorBudgetTarget = 0.01; // 1% allowed errors
  const errorBudgetUsed = Math.max(0, 1 - successRate); // approximate

  // Fake latency percentiles (in ms)
  const latencyP50Ms = 80 + Math.floor(Math.random() * 40);   // 80–120
  const latencyP90Ms = 200 + Math.floor(Math.random() * 80);  // 200–280
  const latencyP99Ms = 300 + Math.floor(Math.random() * 300); // 300–600

  // Derive status from error budget
  let status = "HEALTHY";
  if (errorBudgetUsed > errorBudgetTarget) {
    status = "BREACHED";
  } else if (errorBudgetUsed > errorBudgetTarget * 0.5) {
    status = "BREACHING";
  }

  return {
    windowMinutes,
    totalRequests,
    successRate: Number(successRate.toFixed(4)),
    latencyP50Ms,
    latencyP90Ms,
    latencyP99Ms,
    errorBudgetTarget,
    errorBudgetUsed: Number(errorBudgetUsed.toFixed(4)),
    status,
  };
}

// SLO summary endpoint (v0.1: fake but realistic structure)
app.get("/slo-summary", (_req, res) => {
  const summary = getFakeSloSummary();
  res.json(summary);
});

// Optional root route
app.get("/", (_req, res) => {
  res.json({ message: "SLOWatch SLO API" });
});

app.listen(PORT, () => {
  console.log(`SLO API listening on port ${PORT}`);
});