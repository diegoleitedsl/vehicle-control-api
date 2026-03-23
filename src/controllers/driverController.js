const driverService = require("../services/driverService");

const driverController = {
  // GET /drivers — Lista motoristas com filtro opcional por nome
  list(req, res, next) {
    try {
      const { name } = req.query; // Ex: /drivers?name=Diego
      const data = driverService.listAll({ name });
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // GET /drivers/:id — Recupera um motorista pelo ID
  getById(req, res, next) {
    try {
      const data = driverService.getById(req.params.id);
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // POST /drivers — Cria um novo motorista
  create(req, res, next) {
    try {
      const { name } = req.body;
      const data = driverService.create({ name });
      return res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  },

  // PUT /drivers/:id — Atualiza o nome de um motorista
  update(req, res, next) {
    try {
      const { name } = req.body;
      const data = driverService.update(req.params.id, { name });
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // DELETE /drivers/:id — Remove um motorista
  delete(req, res, next) {
    try {
      driverService.delete(req.params.id);
      return res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};

module.exports = driverController;
