const request = require("supertest");
const app = require("../src/app");
const automobileRepository = require("../src/repositories/automobileRepository");
const driverRepository = require("../src/repositories/driverRepository");
const usageRepository = require("../src/repositories/usageRepository");

// Variáveis compartilhadas entre os testes do grupo
let automobile1, automobile2, driver1, driver2;

// Antes de cada teste: reseta TODOS os repositórios e recria os dados base
beforeEach(async () => {
  automobileRepository._reset();
  driverRepository._reset();
  usageRepository._reset();

  // Cria dois automóveis e dois motoristas como pré-condição para os testes
  const autoRes1 = await request(app).post("/automobiles").send({
    plate: "TST-0001",
    color: "Azul",
    brand: "Toyota",
  });
  automobile1 = autoRes1.body;

  const autoRes2 = await request(app).post("/automobiles").send({
    plate: "TST-0002",
    color: "Prata",
    brand: "Honda",
  });
  automobile2 = autoRes2.body;

  const drvRes1 = await request(app)
    .post("/drivers")
    .send({ name: "Motorista Um" });
  driver1 = drvRes1.body;

  const drvRes2 = await request(app)
    .post("/drivers")
    .send({ name: "Motorista Dois" });
  driver2 = drvRes2.body;
});

describe("Usage API", () => {
  // ─── Testes de criação de utilização ────────────────────────────────
  describe("POST /usages", () => {
    it("deve criar um registro de utilização com sucesso", async () => {
      const res = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Visita ao cliente",
      });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Visita ao cliente",
        endDate: null, // Confirma que começa sem data de término
      });
      expect(res.body.startDate).toBeDefined(); // Confirma que startDate foi preenchida
    });

    it("deve retornar 400 se campos obrigatórios estiverem ausentes", async () => {
      // Envia apenas driverId, sem automobileId e reason
      const res = await request(app)
        .post("/usages")
        .send({ driverId: driver1.id });
      expect(res.status).toBe(400);
    });

    it("deve retornar 404 se o motorista não existir", async () => {
      const res = await request(app).post("/usages").send({
        driverId: 9999, // ID inexistente
        automobileId: automobile1.id,
        reason: "Teste",
      });
      expect(res.status).toBe(404);
    });

    it("deve retornar 404 se o automóvel não existir", async () => {
      const res = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: 9999, // ID inexistente
        reason: "Teste",
      });
      expect(res.status).toBe(404);
    });

    // ─── REGRA DE NEGÓCIO: automóvel não pode ter dois motoristas ───
    it("deve retornar 409 se o automóvel já estiver em uso", async () => {
      // driver1 começa a usar automobile1
      await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Primeiro uso",
      });

      // driver2 tenta usar o MESMO automobile1 — deve ser bloqueado
      const res = await request(app).post("/usages").send({
        driverId: driver2.id,
        automobileId: automobile1.id,
        reason: "Segundo uso",
      });
      expect(res.status).toBe(409);
      // Verifica que a mensagem menciona "automóvel" (case-insensitive)
      expect(res.body.error).toMatch(/automóvel/i);
    });

    // ─── REGRA DE NEGÓCIO: motorista não pode usar dois automóveis ──
    it("deve retornar 409 se o motorista já estiver usando um automóvel", async () => {
      // driver1 começa a usar automobile1
      await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Primeiro uso",
      });

      // O MESMO driver1 tenta usar automobile2 — deve ser bloqueado
      const res = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile2.id,
        reason: "Segundo automóvel",
      });
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/motorista/i);
    });
  });

  // ─── Testes de finalização de utilização ────────────────────────────
  describe("PATCH /usages/:id/finish", () => {
    it("deve finalizar uma utilização com sucesso", async () => {
      // Cria a utilização
      const created = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Entrega de documento",
      });

      // Finaliza a utilização criada
      const res = await request(app).patch(`/usages/${created.body.id}/finish`);
      expect(res.status).toBe(200);
      expect(res.body.endDate).not.toBeNull(); // endDate deve ser preenchida
    });

    it("deve retornar 404 se o registro não existir", async () => {
      const res = await request(app).patch("/usages/9999/finish");
      expect(res.status).toBe(404);
    });

    it("deve retornar 409 ao tentar finalizar uma utilização já finalizada", async () => {
      const created = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Viagem",
      });

      // Primeira finalização — deve funcionar
      await request(app).patch(`/usages/${created.body.id}/finish`);

      // Segunda tentativa de finalizar o mesmo registro — deve ser bloqueada
      const res = await request(app).patch(`/usages/${created.body.id}/finish`);
      expect(res.status).toBe(409);
    });

    it("após finalizar, motorista e automóvel devem poder ser utilizados novamente", async () => {
      // Cria e finaliza uma utilização
      const created = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Viagem",
      });
      await request(app).patch(`/usages/${created.body.id}/finish`);

      // Agora deve ser possível criar uma nova utilização com os mesmos recursos
      const res = await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Nova viagem",
      });
      expect(res.status).toBe(201); // Deve funcionar normalmente
    });
  });

  // ─── Testes de listagem de utilizações ──────────────────────────────
  describe("GET /usages", () => {
    it("deve listar registros com informações do motorista e do automóvel", async () => {
      await request(app).post("/usages").send({
        driverId: driver1.id,
        automobileId: automobile1.id,
        reason: "Reunião",
      });

      const res = await request(app).get("/usages");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);

      // Verifica que o registro contém o objeto completo do motorista
      expect(res.body[0].driver).toMatchObject({
        id: driver1.id,
        name: "Motorista Um",
      });

      // Verifica que o registro contém o objeto completo do automóvel
      expect(res.body[0].automobile).toMatchObject({
        id: automobile1.id,
        plate: "TST-0001",
      });
    });
  });
});
