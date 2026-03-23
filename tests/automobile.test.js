const request = require("supertest");
const app = require("../src/app");
const automobileRepository = require("../src/repositories/automobileRepository");

// Antes de cada teste, reseta o repositório para garantir isolamento total
beforeEach(() => {
  automobileRepository._reset();
});

describe("Automobile API", () => {
  // ─── Testes de criação ───────────────────────────────────────────────
  describe("POST /automobiles", () => {
    it("deve criar um automóvel com sucesso", async () => {
      const res = await request(app).post("/automobiles").send({
        plate: "ABC-1234",
        color: "Vermelho",
        brand: "Toyota",
      });
      // Verifica o status HTTP e a estrutura do objeto retornado
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number), // ID gerado automaticamente
        plate: "ABC-1234",
        color: "Vermelho",
        brand: "Toyota",
      });
    });

    it("deve retornar 400 se campos obrigatórios estiverem ausentes", async () => {
      // Envia apenas a placa, sem cor e marca
      const res = await request(app)
        .post("/automobiles")
        .send({ plate: "ABC-1234" });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error"); // Verifica que há uma mensagem de erro
    });

    it("deve retornar 409 se a placa já estiver cadastrada", async () => {
      // Cria o primeiro automóvel com a placa ABC-1234
      await request(app).post("/automobiles").send({
        plate: "ABC-1234",
        color: "Azul",
        brand: "Honda",
      });
      // Tenta criar outro com a mesma placa
      const res = await request(app).post("/automobiles").send({
        plate: "ABC-1234",
        color: "Preto",
        brand: "Ford",
      });
      expect(res.status).toBe(409); // Conflito de placa duplicada
    });
  });

  // ─── Testes de listagem ──────────────────────────────────────────────
  describe("GET /automobiles", () => {
    it("deve listar todos os automóveis", async () => {
      await request(app)
        .post("/automobiles")
        .send({ plate: "AAA-0001", color: "Branco", brand: "VW" });
      await request(app)
        .post("/automobiles")
        .send({ plate: "BBB-0002", color: "Preto", brand: "Fiat" });

      const res = await request(app).get("/automobiles");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2); // Dois automóveis cadastrados
    });

    it("deve filtrar automóveis por cor", async () => {
      await request(app)
        .post("/automobiles")
        .send({ plate: "AAA-0001", color: "Branco", brand: "VW" });
      await request(app)
        .post("/automobiles")
        .send({ plate: "BBB-0002", color: "Preto", brand: "Fiat" });

      const res = await request(app).get("/automobiles?color=Branco");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1); // Apenas 1 automóvel branco
      expect(res.body[0].color).toBe("Branco"); // Confirma que é o certo
    });

    it("deve filtrar automóveis por marca", async () => {
      await request(app)
        .post("/automobiles")
        .send({ plate: "AAA-0001", color: "Branco", brand: "VW" });
      await request(app)
        .post("/automobiles")
        .send({ plate: "BBB-0002", color: "Preto", brand: "Fiat" });

      const res = await request(app).get("/automobiles?brand=Fiat");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].brand).toBe("Fiat");
    });
  });

  // ─── Testes de busca por ID ──────────────────────────────────────────
  describe("GET /automobiles/:id", () => {
    it("deve recuperar um automóvel pelo id", async () => {
      // Primeiro cria para ter um ID válido
      const created = await request(app).post("/automobiles").send({
        plate: "XYZ-9999",
        color: "Verde",
        brand: "Chevrolet",
      });
      const res = await request(app).get(`/automobiles/${created.body.id}`);
      expect(res.status).toBe(200);
      expect(res.body.plate).toBe("XYZ-9999");
    });

    it("deve retornar 404 para id inexistente", async () => {
      const res = await request(app).get("/automobiles/999");
      expect(res.status).toBe(404);
    });
  });

  // ─── Testes de atualização ───────────────────────────────────────────
  describe("PUT /automobiles/:id", () => {
    it("deve atualizar um automóvel com sucesso", async () => {
      const created = await request(app).post("/automobiles").send({
        plate: "AAA-1111",
        color: "Cinza",
        brand: "BMW",
      });
      // Atualiza apenas a cor, mantendo a mesma placa e marca
      const res = await request(app)
        .put(`/automobiles/${created.body.id}`)
        .send({
          plate: "AAA-1111",
          color: "Prata",
          brand: "BMW",
        });
      expect(res.status).toBe(200);
      expect(res.body.color).toBe("Prata"); // Confirma que a cor foi alterada
    });

    it("deve retornar 404 ao atualizar id inexistente", async () => {
      const res = await request(app).put("/automobiles/999").send({
        plate: "ZZZ-9999",
        color: "Roxo",
        brand: "Audi",
      });
      expect(res.status).toBe(404);
    });
  });

  // ─── Testes de exclusão ──────────────────────────────────────────────
  describe("DELETE /automobiles/:id", () => {
    it("deve excluir um automóvel com sucesso", async () => {
      const created = await request(app).post("/automobiles").send({
        plate: "DEL-0001",
        color: "Rosa",
        brand: "Mini",
      });
      const res = await request(app).delete(`/automobiles/${created.body.id}`);
      expect(res.status).toBe(204); // Sem corpo na resposta
    });

    it("deve retornar 404 ao excluir id inexistente", async () => {
      const res = await request(app).delete("/automobiles/999");
      expect(res.status).toBe(404);
    });
  });
});
