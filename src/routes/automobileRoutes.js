const express = require("express");
const router = express.Router(); // Cria um roteador isolado para automóveis
const automobileController = require("../controllers/automobileController");

// Mapeia cada método HTTP + caminho para a função do controller correspondente
router.get("/", automobileController.list); // GET  /automobiles
router.get("/:id", automobileController.getById); // GET  /automobiles/:id
router.post("/", automobileController.create); // POST /automobiles
router.put("/:id", automobileController.update); // PUT  /automobiles/:id
router.delete("/:id", automobileController.delete); // DELETE /automobiles/:id

module.exports = router;
