const driverRepository = require("../repositories/driverRepository");

const driverService = {
  // Repassa os filtros para o repositório
  listAll({ name } = {}) {
    return driverRepository.findAll({ name });
  },

  // Busca motorista por ID com validação de existência
  getById(id) {
    const driver = driverRepository.findById(Number(id));
    if (!driver) {
      const err = new Error("Motorista não encontrado.");
      err.status = 404;
      throw err;
    }
    return driver;
  },

  // Valida o nome antes de criar o motorista
  create({ name }) {
    if (!name) {
      const err = new Error("O nome é obrigatório.");
      err.status = 400;
      throw err;
    }
    return driverRepository.create({ name });
  },

  // Valida e atualiza o motorista
  update(id, { name }) {
    if (!name) {
      const err = new Error("O nome é obrigatório.");
      err.status = 400;
      throw err;
    }
    const updated = driverRepository.update(Number(id), { name });
    if (!updated) {
      const err = new Error("Motorista não encontrado.");
      err.status = 404;
      throw err;
    }
    return updated;
  },

  // Deleta e lança 404 se o motorista não existir
  delete(id) {
    const deleted = driverRepository.delete(Number(id));
    if (!deleted) {
      const err = new Error("Motorista não encontrado.");
      err.status = 404;
      throw err;
    }
  },
};

module.exports = driverService;
