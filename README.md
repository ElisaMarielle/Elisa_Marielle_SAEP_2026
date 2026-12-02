# Clínica Veterinária
Sistema Web Full-stack de agendamentos em uma clínica veterinária

[Documentação](./docs/Documentação SAEP)

## Tecnologias
1. HTML5
2. CSS3
3. JavaScript
4. Node.js
5. Express
6. Prisma ORM
7. JWT
8. XAMPP - MySQL(MariaDB)
9. VS Code

### Passos para executar e testar localmente:
- Clonar este repositório e abrir com o VS Code

**API**: 
- Tirar o `.exemplo` do .env
- Abrir o terminal, navegar até a pasta api e instalar as dependências:
```
cd api
npm i ou npm install
```
- Abrir o XAMPP dar Start no MySQL e implantar o banco de dados e os dados de teste
```
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```
- Executar o servidor
`npm run dev`


## Screenshots da Interface
![Login](.docs/login.png)
![inicial](.docs/inicial.png)
![tutor](.docs/tutores.png)
![pet](.docs/pets.png)
![agendamentos](.docs/agendamentos.png)
