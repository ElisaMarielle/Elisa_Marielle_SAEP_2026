const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const prisma = require('../data/prisma');
const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {
    const { email, cpf } = req.body;

    try {
        const tutor = await prisma.tutor.findUnique({
            where: {
                email: email
            }
        });

        if (!tutor) {
            return res.status(401).json({
                mensagem: 'Email ou cpf inválidos'
            });
        }

        const cpfValida = await bcrypt.compare(
            cpf,
            tutor.cpf
        );

        if (!cpfValida) {
            return res.status(401).json({
                mensagem: 'Email ou cpf inválidos'
            });
        }

        const token = jwt.sign(
            {
                id: tutor.id,
                nome: tutor.nome,
                email: tutor.email,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.json({
            token: token
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: 'Erro interno do servidor'
        });
    }
});

module.exports = router;