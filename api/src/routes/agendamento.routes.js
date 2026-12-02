const express = require("express");

const router = express.Router();
const verificarAutenticacao = require('../middleware/verifica')

const { 
    cadastrar, 
    listar, 
    buscar, 
    atualizar, 
    excluir } = require("../controllers/agendamento.controller");

router.post("/cadastrar", verificarAutenticacao, cadastrar);
router.get("/listar", verificarAutenticacao, listar);
router.get("/buscar/:id", verificarAutenticacao, buscar);
router.put("/atualizar/:id", verificarAutenticacao, atualizar);
router.delete("/excluir/:id", verificarAutenticacao, excluir);

module.exports = router;
