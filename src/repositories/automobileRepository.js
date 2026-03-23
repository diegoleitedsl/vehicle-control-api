// Simula o banco de dados: array em memória que armazena os automóveis
let automobiles = [];

// Contador para geração de IDs únicos e auto-incrementados
let nextId = 1;

const automobileRepository = {
  // Retorna todos os automóveis, com filtragem opcional por cor e/ou marca
  findAll({ color, brand } = {}) {
    let result = [...automobiles]; // Copia o array para não mutar o original

    // Se o filtro de cor foi fornecido, aplica comparação case-insensitive
    if (color) {
      result = result.filter(
        (a) => a.color.toLowerCase() === color.toLowerCase(),
      );
    }

    // Se o filtro de marca foi fornecido, aplica comparação case-insensitive
    if (brand) {
      result = result.filter(
        (a) => a.brand.toLowerCase() === brand.toLowerCase(),
      );
    }

    return result;
  },

  // Busca um automóvel pelo seu ID único
  findById(id) {
    return automobiles.find((a) => a.id === id) || null;
  },

  // Busca um automóvel pela placa (usado para validar duplicidade)
  findByPlate(plate) {
    return automobiles.find((a) => a.plate === plate) || null;
  },

  // Cria um novo automóvel e o adiciona ao array em memória
  create({ plate, color, brand }) {
    const automobile = { id: nextId++, plate, color, brand };
    automobiles.push(automobile);
    return automobile;
  },

  // Atualiza os dados de um automóvel existente pelo ID
  update(id, { plate, color, brand }) {
    const index = automobiles.findIndex((a) => a.id === id);
    if (index === -1) return null; // Retorna null se não encontrou

    // Usa spread para manter o objeto original e sobrescrever apenas os campos novos
    automobiles[index] = { ...automobiles[index], plate, color, brand };
    return automobiles[index];
  },

  // Remove um automóvel do array pelo ID
  delete(id) {
    const index = automobiles.findIndex((a) => a.id === id);
    if (index === -1) return false; // Retorna false se não encontrou

    automobiles.splice(index, 1); // Remove 1 elemento na posição encontrada
    return true;
  },

  // Método auxiliar usado nos testes para resetar o estado entre cada teste
  _reset() {
    automobiles = [];
    nextId = 1;
  },
};

module.exports = automobileRepository;
