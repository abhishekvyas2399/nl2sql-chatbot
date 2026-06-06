docker pull postgres:16-alpine
docker run -d --name postgres16 -e POSTGRES_USER=postgres  -e POSTGRES_PASSWORD=postgres  -e POSTGRES_DB=mydb  -p 5432:5432  postgres:16-alpine

npm init -y
npm install prisma @prisma/client
npx prisma init
DATABASE_URL="postgresql://postgres:password@localhost:5432/mydb"
npx prisma migrate dev --name init

npx prisma studio          # GUI to view/edit data
npx prisma generate        # Regenerate client
npx prisma migrate dev     # Apply new schema changes
npx prisma migrate reset   # Reset DB (dev only)

node .\server.js