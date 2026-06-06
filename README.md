# Invoice DB – PDF to DB + Natural Language to SQL

PostgreSQL-backed app: upload invoice PDFs (extracted via Gemini), then query data using natural language (Gemini converts to SQL).

## Directory structure (industry standard)

```
node_n2sql/
├── server.js                 # Entry point – starts HTTP server
├── src/
│   ├── app.js                # Express app – middleware, routes, error handler
│   ├── config/
│   │   └── index.js           # Env and constants
│   ├── routes/
│   │   ├── routeAggregator.js # Mounts all routes (web + v1 API)
│   │   ├── v1/
│   │   │   ├── index.js       # v1 API router
│   │   │   └── features/
│   │   │       ├── insert/
│   │   │       │   └── insert.routes.js
│   │   │       └── query/
│   │   │           └── query.routes.js
│   │   └── web/
│   │       └── web.routes.js  # GET /
│   ├── controllers/           # Request handlers
│   │   ├── insert.controller.js
│   │   ├── query.controller.js
│   │   └── web.controller.js
│   ├── services/              # Business logic
│   │   ├── insert.service.js
│   │   └── query.service.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   ├── upload.middleware.js
│   │   └── validate.middleware.js
│   └── utils/                 # Shared utilities
│       ├── gemini.js
│       ├── db.js
│       ├── pdf.js
│       └── prisma.js
├── prisma/
│   └── schema.prisma
└── public/
    └── index.html
```

### Docker

- **`Dockerfile`** – Node 20 Alpine; install deps, Prisma generate, copy app; `CMD ["node", "server.js"]`.
- **`docker-compose.yml`** – Two services on a bridge network:
  - **postgres** – PostgreSQL 16 Alpine; no ports exposed; data in `postgres_data` volume.
  - **backend** – Builds from Dockerfile; only port 3000 exposed; `DATABASE_URL` points at `postgres:5432`.
- **`.dockerignore`** – Excludes `node_modules`, `.env`, git, etc.

## Setup

### Option A: Docker (recommended)

1. **Create `.env`** (copy from `env.example`) and set at least:
   - `GEMINI_API_KEY` – from [Google AI Studio](https://aistudio.google.com/apikey)

2. **Build and run with Docker Compose**
   ```bash
   docker compose up --build
   ```
   - **PostgreSQL** runs in a container on the `app_network` bridge; **no port is exposed** to the host.
   - **Express backend** is built from the Dockerfile, connects to Postgres over the network, and is exposed at **http://localhost:3000** (or `PORT` from `.env`).
   - Run migrations once if needed: `docker compose run --rm backend npx prisma migrate deploy`

3. **Stop**
   ```bash
   docker compose down
   ```
   Add `-v` to remove the Postgres volume: `docker compose down -v`.

### Option B: Local (no Docker)

1. Copy `env.example` to `.env` and set `GEMINI_API_KEY` and `DATABASE_URL`.
2. Create DB and tables: `npx prisma db push`
3. Run: `npm install && npm start`
4. Open http://localhost:3000

## APIs

- **POST /api/insert** – multipart `pdf` file → pdf-parse → Gemini → Prisma insert (transaction).
- **POST /api/query** – JSON `{ "query": "..." }` → Gemini SQL (SELECT only) → pg → result.
- **GET /** – Serves the HTML UI.
