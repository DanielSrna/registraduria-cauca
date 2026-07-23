const express = require("express");
const router = express.Router();
const { list, watch } = require("../controllers/videoController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", list);
router.get("/:id", watch);

module.exports = router;
