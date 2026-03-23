const usageService = require("../services/usageService");

const usageController = {
  // GET /usages — Lista todos os registros de utilização
  list(req, res, next) {
    try {
      const data = usageService.listAll();
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },

  // POST /usages — Inicia uma nova utilização de automóvel por um motorista
  create(req, res, next) {
    try {
      const { driverId, automobileId, reason } = req.body;
      const data = usageService.create({ driverId, automobileId, reason });
      return res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  },

  // PATCH /usages/:id/finish — Finaliza uma utilização registrando a data de término
  finish(req, res, next) {
    try {
      // O ID da utilização a ser finalizada vem na URL
      const data = usageService.finish(req.params.id);
      return res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = usageController;
