const automobileRepository = require("../repositories/automobileRepository");

const automobileService = {
  // Delega a listagem para o repositório, repassando os filtros opcionais
  listAll({ color, brand } = {}) {
    return automobileRepository.findAll({ color, brand });
  },

  // Busca por ID com validação: lança erro 404 se não encontrar
  getById(id) {
    const automobile = automobileRepository.findById(Number(id));
    if (!automobile) {
      const err = new Error("Automóvel não encontrado.");
      err.status = 404;
      throw err;
    }
    return automobile;
  },

  // Valida os campos obrigatórios e a unicidade da placa antes de criar
  create({ plate, color, brand }) {
    // Validação de presença dos campos obrigatórios
    if (!plate || !color || !brand) {
      const err = new Error("Placa, cor e marca são obrigatórios.");
      err.status = 400;
      throw err;
    }

    // Verifica se já existe um automóvel com a mesma placa
    const existing = automobileRepository.findByPlate(plate);
    if (existing) {
      const err = new Error("Já existe um automóvel com esta placa.");
      err.status = 409;
      throw err;
    }

    return automobileRepository.create({ plate, color, brand });
  },

  // Valida os dados e garante unicidade de placa antes de atualizar
  update(id, { plate, color, brand }) {
    if (!plate || !color || !brand) {
      const err = new Error("Placa, cor e marca são obrigatórios.");
      err.status = 400;
      throw err;
    }

    // Permite que o próprio automóvel mantenha sua placa,
    // mas impede que outro automóvel use a mesma placa
    const existing = automobileRepository.findByPlate(plate);
    if (existing && existing.id !== Number(id)) {
      const err = new Error("Já existe um automóvel com esta placa.");
      err.status = 409;
      throw err;
    }

    const updated = automobileRepository.update(Number(id), {
      plate,
      color,
      brand,
    });
    if (!updated) {
      const err = new Error("Automóvel não encontrado.");
      err.status = 404;
      throw err;
    }
    return updated;
  },

  // Deleta e lança 404 se o automóvel não existir
  delete(id) {
    const deleted = automobileRepository.delete(Number(id));
    if (!deleted) {
      const err = new Error("Automóvel não encontrado.");
      err.status = 404;
      throw err;
    }
  },
};

module.exports = automobileService;
