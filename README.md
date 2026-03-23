# Vehicle Control API

API RESTful para controle de utilização de automóveis por motoristas de uma empresa.

## Tecnologias

- Node.js
- Express.js
- Jest + Supertest (testes)
- Docker

---

## Como executar

### Pré-requisitos

- Node.js 18+
- Docker e Docker Compose (opcional)

### Executando localmente

```bash
# Instalar dependências
npm install

# Iniciar o servidor
npm start

# Modo desenvolvimento (com nodemon)
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

### Executando com Docker

```bash
# Build e start
docker-compose up --build

# Em background
docker-compose up -d --build

# Parar
docker-compose down
```

---

## Rodando os Testes Localmente ou no Terminal do conteiner

```bash
npm test
```

## Rodando os Testes a partir da máquina host

```bash
docker exec -it vehicle-control-api npm test
```

---

## Endpoints

### Automóveis

| Método | Rota             | Descrição                                    |
| ------ | ---------------- | -------------------------------------------- |
| GET    | /automobiles     | Lista todos (filtros: `?color=` e `?brand=`) |
| GET    | /automobiles/:id | Recupera por ID                              |
| POST   | /automobiles     | Cadastra novo                                |
| PUT    | /automobiles/:id | Atualiza                                     |
| DELETE | /automobiles/:id | Exclui                                       |

**Body (POST/PUT):**

```json
{
  "plate": "ABC-1234",
  "color": "Vermelho",
  "brand": "Toyota"
}
```

---

### Motoristas

| Método | Rota         | Descrição                      |
| ------ | ------------ | ------------------------------ |
| GET    | /drivers     | Lista todos (filtro: `?name=`) |
| GET    | /drivers/:id | Recupera por ID                |
| POST   | /drivers     | Cadastra novo                  |
| PUT    | /drivers/:id | Atualiza                       |
| DELETE | /drivers/:id | Exclui                         |

**Body (POST/PUT):**

```json
{
  "name": "Diego Silva"
}
```

---

### Utilização de Automóveis

| Método | Rota               | Descrição                        |
| ------ | ------------------ | -------------------------------- |
| GET    | /usages            | Lista todos os registros         |
| POST   | /usages            | Cria novo registro de utilização |
| PATCH  | /usages/:id/finish | Finaliza uma utilização          |

**Body (POST):**

```json
{
  "driverId": 1,
  "automobileId": 1,
  "reason": "Visita ao cliente"
}
```

---

## Regras de Negócio

- Um automóvel **não pode** ser utilizado por mais de um motorista ao mesmo tempo.
- Um motorista **não pode** utilizar mais de um automóvel ao mesmo tempo.
- Ao finalizar uma utilização, a `endDate` é preenchida automaticamente.
- Tentativas de violar essas regras retornam **HTTP 409 Conflict**.

---

## Exemplos de uso (curl)

```bash
# Criar automóvel
curl -X POST http://localhost:3000/automobiles \
  -H "Content-Type: application/json" \
  -d '{"plate":"ABC-1234","color":"Vermelho","brand":"Toyota"}'

# Criar motorista
curl -X POST http://localhost:3000/drivers \
  -H "Content-Type: application/json" \
  -d '{"name":"Diego Silva"}'

# Iniciar utilização
curl -X POST http://localhost:3000/usages \
  -H "Content-Type: application/json" \
  -d '{"driverId":1,"automobileId":1,"reason":"Reunião externa"}'

# Finalizar utilização
curl -X PATCH http://localhost:3000/usages/1/finish

# Listar automóveis por cor
curl http://localhost:3000/automobiles?color=Vermelho
```
