require('dotenv').config();
const express = require('express');
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const agendamentoRoutes = require('./src/routes/agendamento.routes');
app.use('/agendamento', agendamentoRoutes);

const petRoutes = require('./src/routes/pet.routes');
app.use('/pet', petRoutes);

const tutorRoutes = require('./src/routes/tutor.routes');
app.use('/tutor', tutorRoutes);

const authRoutes = require('./src/middleware/auth');
app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
