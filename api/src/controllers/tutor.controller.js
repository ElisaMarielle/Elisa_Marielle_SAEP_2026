const prisma = require("../data/prisma");
const bcrypt = require('bcrypt');

const cadastrar = async (req, res) => {
    try {
        const { nome, email, cpf} = req.body;

        const item = await prisma.tutor.create({
            data: {
                nome,
                email,
                cpf: await bcrypt.hash(cpf, 10)
            }
        });
        const { cpf: _, ...tutor } = item;

        res.status(201).json(tutor);
    } catch (err) {
        console.error(err);
        res.status(400).json({ erro: 'Não foi possível cadastrar o tutor' });
    }
};

const listar = async (req, res) => {
    const lista = await prisma.tutor.findMany();

    res.json(lista).status(200).end();
};

const buscar = async (req, res) => {
    const { id } = req.params;
    
    const item = await prisma.tutor.findUnique({
        where: { id: Number(req.params.id) }, 
        select: { id:true, nome:true, email:true}
    });

    if (!item) return res.status(404).json({ erro: "Tutor não encontrado." });

    res.json(item).status(200).end();
};

const atualizar = async (req, res) => {
  try {
        const { nome, email, cpf } = req.body;
        const data = {};

        if (nome) data.nome = nome;
        if (email) data.email = email.trim().toLowerCase();
        if (cpf) data.cpf = await bcrypt.hash(String(cpf).replace(/\D/g, ""), 10);

        const item = await prisma.tutor.update({ 
            where: { id: Number(req.params.id) },
            data
        });

        return res.json({ id:item.id, nome:item.nome, email:item.email });
    } catch (err) {
        return res.status(400).json({ erro: "Não foi possível atualizar o tutor." }); 
    }
};

const excluir = async (req, res) => {
    const { id } = req.params;
    
    const item = await prisma.tutor.delete({
        where: { id : Number(id) }
    });

    res.json(item).status(200).end();
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir
}
