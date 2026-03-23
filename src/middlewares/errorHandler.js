// Middleware de tratamento centralizado de erros
// O Express identifica middlewares de erro pela assinatura de 4 parâmetros
function errorHandler(err, req, res, next) {
  // Usa o status do erro se definido, caso contrário usa 500 (erro interno)
  const status = err.status || 500;

  // Usa a mensagem do erro se definida, caso contrário usa uma mensagem genérica
  const message = err.message || "Internal Server Error";

  return res.status(status).json({ error: message });
}

module.exports = errorHandler;
