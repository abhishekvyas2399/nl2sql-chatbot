docker pull postgres:16-alpine
docker run -d --name postgres16 -e POSTGRES_USER=postgres  -e POSTGRES_PASSWORD=postgres  -e POSTGRES_DB=mydb  -p 5432:5432  postgres:16-alpine

npx prisma migrate dev --name init
node .\server.js
