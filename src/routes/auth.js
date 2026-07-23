const express = require("express");
const router = express.Router();
const { showLogin, login, showRecover, recover, logout } = require("../controllers/authController");
const { guestOnly } = require("../middleware/auth");

router.get("/login", guestOnly, showLogin);
router.post("/login", guestOnly, login);
router.get("/recover", guestOnly, showRecover);
router.post("/recover", guestOnly, recover);
router.get("/logout", logout);

module.exports = router;
