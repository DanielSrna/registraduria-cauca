const express = require("express");
const router = express.Router();
const { showDashboard, showProgress, search } = require("../controllers/progressController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", showDashboard);
router.get("/progress", showProgress);
router.get("/search", search);

module.exports = router;
