const express = require("express");
const router = express.Router();

router.use("/auth", require("./auth"));
router.use("/dashboard", require("./dashboard"));
router.use("/documents", require("./documents"));
router.use("/videos", require("./videos"));
router.use("/simulations", require("./simulations"));

router.get("/", (req, res) => {
  if (req.cookies?.token) return res.redirect("/dashboard");
  res.redirect("/auth/login");
});

module.exports = router;
