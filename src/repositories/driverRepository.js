// Simula o banco de dados: array em memória que armazena os motoristas
let drivers = [];
let nextId = 1;

const driverRepository = {
  // Retorna todos os motoristas, com filtragem opcional por nome (busca parcial)
  findAll({ name } = {}) {
    let result = [...drivers];

    // Usa includes para busca parcial e case-insensitive no nome
    if (name) {
      result = result.filter((d) =>
        d.name.toLowerCase().includes(name.toLowerCase()),
      );
    }
    return result;
  },

  // Busca um motorista pelo ID
  findById(id) {
    return drivers.find((d) => d.id === id) || null;
  },

  // Cria um novo motorista
  create({ name }) {
    const driver = { id: nextId++, name };
    drivers.push(driver);
    return driver;
  },

  // Atualiza o nome de um motorista existente
  update(id, { name }) {
    const index = drivers.findIndex((d) => d.id === id);
    if (index === -1) return null;

    drivers[index] = { ...drivers[index], name };
    return drivers[index];
  },

  // Remove um motorista do array
  delete(id) {
    const index = drivers.findIndex((d) => d.id === id);
    if (index === -1) return false;

    drivers.splice(index, 1);
    return true;
  },

  // Reset para uso nos testes
  _reset() {
    drivers = [];
    nextId = 1;
  },
};

module.exports = driverRepository;
