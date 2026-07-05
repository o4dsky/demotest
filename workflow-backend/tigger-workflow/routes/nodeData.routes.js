const express = require("express");
const { saveWorkflowNodeData } = require("../controller/nodeData.controller");

const router = express.Router();

router.post("/save", saveWorkflowNodeData);

module.exports = router;
