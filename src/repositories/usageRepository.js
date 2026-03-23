// Simula o banco de dados: array em memória para registros de utilização
let usages = [];
let nextId = 1;

const usageRepository = {
  // Retorna todos os registros de utilização
  findAll() {
    return [...usages];
  },

  // Busca um registro de utilização pelo ID
  findById(id) {
    return usages.find((u) => u.id === id) || null;
  },

  // Busca se um motorista tem alguma utilização ATIVA (sem data de fim)
  // Usado para validar a regra de negócio: motorista não pode usar dois carros
  findActiveByDriverId(driverId) {
    return (
      usages.find((u) => u.driverId === driverId && u.endDate === null) || null
    );
  },

  // Busca se um automóvel tem alguma utilização ATIVA (sem data de fim)
  // Usado para validar a regra de negócio: carro não pode ter dois motoristas
  findActiveByAutomobileId(automobileId) {
    return (
      usages.find(
        (u) => u.automobileId === automobileId && u.endDate === null,
      ) || null
    );
  },

  // Cria um novo registro de utilização com data de início automática
  create({ driverId, automobileId, reason }) {
    const usage = {
      id: nextId++,
      driverId,
      automobileId,
      reason,
      startDate: new Date().toISOString(), // Registra o momento exato do início
      endDate: null, // null indica que ainda está em uso
    };
    usages.push(usage);
    return usage;
  },

  // Finaliza uma utilização preenchendo a data de término
  finish(id) {
    const index = usages.findIndex((u) => u.id === id);
    if (index === -1) return null;

    // Atualiza somente o campo endDate, preservando o restante
    usages[index] = { ...usages[index], endDate: new Date().toISOString() };
    return usages[index];
  },

  // Reset para uso nos testes
  _reset() {
    usages = [];
    nextId = 1;
  },
};

module.exports = usageRepository;
