const express = require("express");
const {
  saveWorkflow,
  executeWorkflow,
} = require("../controller/workflow.controller.js");

const router = express.Router();

router.post("/save", saveWorkflow);
router.post("/execute-workflow", executeWorkflow);

module.exports = router;
