const express = require("express");
const router = express.Router();
const driverController = require("../controllers/driverController");

router.get("/", driverController.list); // GET    /drivers
router.get("/:id", driverController.getById); // GET    /drivers/:id
router.post("/", driverController.create); // POST   /drivers
router.put("/:id", driverController.update); // PUT    /drivers/:id
router.delete("/:id", driverController.delete); // DELETE /drivers/:id

module.exports = router;
