const usageRepository = require("../repositories/usageRepository");
const automobileRepository = require("../repositories/automobileRepository");
const driverRepository = require("../repositories/driverRepository");

const usageService = {
  // Lista todos os registros enriquecendo cada um com os dados do motorista e do automóvel
  listAll() {
    const usages = usageRepository.findAll();

    // Para cada registro, busca as entidades relacionadas e as embutee na resposta
    return usages.map((u) => {
      const driver = driverRepository.findById(u.driverId);
      const automobile = automobileRepository.findById(u.automobileId);
      return {
        ...u, // Mantém todos os campos do registro de uso
        driver, // Adiciona o objeto completo do motorista
        automobile, // Adiciona o objeto completo do automóvel
      };
    });
  },

  // Cria um registro de utilização aplicando as regras de negócio
  create({ driverId, automobileId, reason }) {
    // 1. Valida presença dos campos obrigatórios
    if (!driverId || !automobileId || !reason) {
      const err = new Error(
        "driverId, automobileId e reason são obrigatórios.",
      );
      err.status = 400;
      throw err;
    }

    // 2. Verifica se o motorista existe
    const driver = driverRepository.findById(Number(driverId));
    if (!driver) {
      const err = new Error("Motorista não encontrado.");
      err.status = 404;
      throw err;
    }

    // 3. Verifica se o automóvel existe
    const automobile = automobileRepository.findById(Number(automobileId));
    if (!automobile) {
      const err = new Error("Automóvel não encontrado.");
      err.status = 404;
      throw err;
    }

    // 4. REGRA DE NEGÓCIO: o automóvel não pode estar em uso por outro motorista
    const automobileInUse = usageRepository.findActiveByAutomobileId(
      Number(automobileId),
    );
    if (automobileInUse) {
      const err = new Error(
        "Este automóvel já está sendo utilizado por outro motorista.",
      );
      err.status = 409;
      throw err;
    }

    // 5. REGRA DE NEGÓCIO: o motorista não pode estar usando outro automóvel
    const driverInUse = usageRepository.findActiveByDriverId(Number(driverId));
    if (driverInUse) {
      const err = new Error(
        "Este motorista já está utilizando outro automóvel.",
      );
      err.status = 409;
      throw err;
    }

    // Todas as validações passaram: cria o registro
    return usageRepository.create({
      driverId: Number(driverId),
      automobileId: Number(automobileId),
      reason,
    });
  },

  // Finaliza uma utilização em aberto
  finish(id) {
    // Verifica se o registro existe
    const usage = usageRepository.findById(Number(id));
    if (!usage) {
      const err = new Error("Registro de utilização não encontrado.");
      err.status = 404;
      throw err;
    }

    // Impede finalizar uma utilização que já foi encerrada
    if (usage.endDate !== null) {
      const err = new Error("Esta utilização já foi finalizada.");
      err.status = 409;
      throw err;
    }

    return usageRepository.finish(Number(id));
  },
};

module.exports = usageService;
