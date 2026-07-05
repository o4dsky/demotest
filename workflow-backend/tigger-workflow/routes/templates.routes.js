const express = require("express");
const { saveTemplate } = require("../controller/templates.controller");

const router = express.Router();

router.post("/save", saveTemplate);

module.exports = router;
