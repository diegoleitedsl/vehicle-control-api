const express = require("express");
const router = express.Router();
const usageController = require("../controllers/usageController");

router.get("/", usageController.list); // GET   /usages
router.post("/", usageController.create); // POST  /usages
router.patch("/:id/finish", usageController.finish); // PATCH /usages/:id/finish

module.exports = router;
