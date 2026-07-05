const express = require("express");
const cors = require("cors");

const engine = require("../../index.js");
const workflowRoutes = require("../routes/workflow.routes.js");
const templatesRoutes = require("../routes/templates.routes.js");
const nodeDataRoutes = require("../routes/nodeData.routes.js");

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api/workflows", workflowRoutes);

app.use("/api/templates", templatesRoutes);

app.use("/api/workflows/node-data", nodeDataRoutes);

app.get("/", async (req, res) => {
  return res.status(400).json({ message: "All Good" });
});

app.listen(4000, () => {
  console.log("Server running on port 4000");
});
