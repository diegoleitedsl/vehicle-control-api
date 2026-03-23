const request = require("supertest");
const app = require("../src/app");
const driverRepository = require("../src/repositories/driverRepository");

// Reseta o estado de motoristas antes de cada teste
beforeEach(() => {
  driverRepository._reset();
});

describe("Driver API", () => {
  describe("POST /drivers", () => {
    it("deve criar um motorista com sucesso", async () => {
      const res = await request(app)
        .post("/drivers")
        .send({ name: "Diego Silva" });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        name: "Diego Silva",
      });
    });

    it("deve retornar 400 se o nome estiver ausente", async () => {
      // Envia body vazio — sem o campo name
      const res = await request(app).post("/drivers").send({});
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
    });
  });

  describe("GET /drivers", () => {
    it("deve listar todos os motoristas", async () => {
      await request(app).post("/drivers").send({ name: "Ana Paula" });
      await request(app).post("/drivers").send({ name: "Carlos Eduardo" });

      const res = await request(app).get("/drivers");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });

    it("deve filtrar motoristas por nome (busca parcial)", async () => {
      await request(app).post("/drivers").send({ name: "Ana Paula" });
      await request(app).post("/drivers").send({ name: "Carlos Eduardo" });

      // Busca por "Ana" deve retornar apenas "Ana Paula"
      const res = await request(app).get("/drivers?name=Ana");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe("Ana Paula");
    });
  });

  describe("GET /drivers/:id", () => {
    it("deve recuperar um motorista pelo id", async () => {
      const created = await request(app)
        .post("/drivers")
        .send({ name: "Paulo Salave" });
      const res = await request(app).get(`/drivers/${created.body.id}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Paulo Salave");
    });

    it("deve retornar 404 para id inexistente", async () => {
      const res = await request(app).get("/drivers/999");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /drivers/:id", () => {
    it("deve atualizar o nome do motorista", async () => {
      const created = await request(app)
        .post("/drivers")
        .send({ name: "Nome Antigo" });
      const res = await request(app)
        .put(`/drivers/${created.body.id}`)
        .send({ name: "Nome Novo" });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Nome Novo");
    });

    it("deve retornar 404 ao atualizar id inexistente", async () => {
      const res = await request(app)
        .put("/drivers/999")
        .send({ name: "Qualquer" });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /drivers/:id", () => {
    it("deve excluir um motorista com sucesso", async () => {
      const created = await request(app)
        .post("/drivers")
        .send({ name: "Para Deletar" });
      const res = await request(app).delete(`/drivers/${created.body.id}`);
      expect(res.status).toBe(204);
    });

    it("deve retornar 404 ao excluir id inexistente", async () => {
      const res = await request(app).delete("/drivers/999");
      expect(res.status).toBe(404);
    });
  });
});
