const express = require("express");
const router = express.Router();
const { list, start, submitStep } = require("../controllers/simulationController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", list);
router.get("/:id", start);
router.post("/:id/step", submitStep);

module.exports = router;
