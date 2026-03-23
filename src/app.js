const express = require("express");
const automobileRoutes = require("./routes/automobileRoutes");
const driverRoutes = require("./routes/driverRoutes");
const usageRoutes = require("./routes/usageRoutes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// Permite que o Express leia o corpo das requisições no formato JSON
app.use(express.json());

// Registra os grupos de rotas em seus respectivos prefixos de URL
app.use("/automobiles", automobileRoutes);
app.use("/drivers", driverRoutes);
app.use("/usages", usageRoutes);

// Middleware global de tratamento de erros (deve ser o último registrado)
app.use(errorHandler);

module.exports = app;
