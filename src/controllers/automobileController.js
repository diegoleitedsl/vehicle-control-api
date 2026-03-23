const automobileService = require("../services/automobileService");

const automobileController = {
  // GET /automobiles — Lista automóveis com filtros opcionais por cor e marca
  list(req, res, next) {
    try {
      // Os filtros chegam como query string: /automobiles?color=Azul&brand=Toyota
      const { color, brand } = req.query;
      const data = automobileService.listAll({ color, brand });
      return res.status(200).json(data);
    } catch (err) {
      next(err); // Passa o erro para o errorHandler
    }
  },

  // GET /automobiles/:id — Recupera um automóvel pelo ID
  getById(req, res, next) {
    try {
      // req.params.id é o valor dinâmico da URL, ex: /automobiles/3 -> id = "3"
      const data = automobileService.getById(req.params.id);
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // POST /automobiles — Cria um novo automóvel
  create(req, res, next) {
    try {
      // Os dados chegam no corpo da requisição (JSON)
      const { plate, color, brand } = req.body;
      const data = automobileService.create({ plate, color, brand });
      return res.status(201).json(data); // 201 Created
    } catch (err) {
      next(err);
    }
  },

  // PUT /automobiles/:id — Atualiza todos os dados de um automóvel
  update(req, res, next) {
    try {
      const { plate, color, brand } = req.body;
      const data = automobileService.update(req.params.id, {
        plate,
        color,
        brand,
      });
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // DELETE /automobiles/:id — Remove um automóvel
  delete(req, res, next) {
    try {
      automobileService.delete(req.params.id);
      return res.status(204).send(); // 204 No Content: sucesso sem corpo na resposta
    } catch (err) {
      next(err);
    }
  },
};

module.exports = automobileController;
