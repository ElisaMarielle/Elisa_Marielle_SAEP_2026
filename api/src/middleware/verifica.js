const jwt = require("jsonwebtoken");

function verificarAutenticacao(req, res, next) {
  const cabecalho = req.headers.authorization || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : null;
  if (!token) return res.status(401).json({ mensagem: "Acesso não autorizado. Faça login." });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ mensagem: "Sessão inválida ou expirada. Faça login novamente." });
  }
}
module.exports = verificarAutenticacao;
