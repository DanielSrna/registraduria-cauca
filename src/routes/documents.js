const express = require("express");
const router = express.Router();
const docCtrl = require("../controllers/documentController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/rbac");

router.use(authenticate);

router.get("/", docCtrl.list);
router.get("/create", authorize("admin"), docCtrl.showCreate);
router.post("/", authorize("admin"), docCtrl.create);
router.get("/:id", docCtrl.detail);
router.get("/:id/edit", authorize("admin"), docCtrl.showEdit);
router.post("/:id", authorize("admin"), docCtrl.update);
router.post("/:id/delete", authorize("admin"), docCtrl.delete);

module.exports = router;
