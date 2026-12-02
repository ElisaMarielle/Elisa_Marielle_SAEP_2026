require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const bcrypt = require("bcrypt");
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(process.env.DATABASE_URL) });

async function main() {
  const dadosTutors = [
    { nome:"Mariana Oliveira", email:"mariana@gmail.com", cpf:"12345678901" },
    { nome:"Rafael Santos", email:"rafael@gmail.com", cpf:"23456789012" },
    { nome:"Camila Souza", email:"camila@gmail.com", cpf:"34567890123" }
  ];
  const tutores = [];
  for (const t of dadosTutors) {
    const hash = await bcrypt.hash(t.cpf, 10);
    const tutor = await prisma.tutor.upsert({
      where:{email:t.email},
      update:{nome:t.nome,cpf:hash},
      create:{nome:t.nome,email:t.email,cpf:hash}
    });
    tutores.push(tutor);
  }
  const petsDados = [
    {nome:"Luna",tipo:"Cachorro",tutorId:tutores[0].id},
    {nome:"Mingau",tipo:"Gato",tutorId:tutores[1].id},
    {nome:"Thor",tipo:"Cachorro",tutorId:tutores[2].id}
  ];
  const pets = [];
  for (const pet of petsDados) {
    let existente = await prisma.pet.findFirst({where:{nome:pet.nome,tutorId:pet.tutorId}});
    if (!existente) existente = await prisma.pet.create({data:pet});
    pets.push(existente);
  }
  const consultas = [
    {titulo:"Consulta de rotina",data:new Date("2026-12-10T10:00:00"),petId:pets[0].id},
    {titulo:"Vacinação",data:new Date("2026-12-11T14:30:00"),petId:pets[1].id},
    {titulo:"Avaliação veterinária",data:new Date("2026-12-12T09:00:00"),petId:pets[2].id}
  ];
  for (const a of consultas) {
    const existente=await prisma.agendamento.findFirst({where:{titulo:a.titulo,petId:a.petId}});
    if(!existente) await prisma.agendamento.create({data:a});
  }
  console.log("Seed concluído: 3 tutores, 3 pets e 3 agendamentos (ou registros já existentes).");
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());