# Playground

A full-stack development playground for experimenting with ecommerce workflows, AI integrations, real-time communication, data-heavy interfaces, and backend architecture. The repository brings together a Next.js web client, a NestJS API, and a FastAPI ecommerce service. Each application can be developed independently; Docker Compose starts the client with the FastAPI service.

## Contents

- [Project overview](#project-overview)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Run locally](#run-locally)
- [Docker Compose](#docker-compose)
- [Useful endpoints](#useful-endpoints)
- [Documentation](#documentation)

## Project overview

This repository combines product-style applications with focused examples and notes about implementation patterns:

- A Next.js App Router client with ecommerce, authentication, chat, realtime, data table, large-list, and file-processing experiences.
- A NestJS API with REST, GraphQL, Socket.IO, authentication, database access, and AI-related modules.
- A FastAPI service with ecommerce APIs, authentication, PostgreSQL persistence, file handling, background workflows, and MCP tools.
- Supporting documentation on topics such as checkout consistency, idempotency, concurrency, caching, observability, and data pipelines.

The services have different features and configuration requirements. Start only the applications and integrations you need for the feature you are working on.

## Technology stack

| Area | Main technologies |
| --- | --- |
| Web client | Next.js, React, TypeScript, Tailwind CSS, TanStack libraries |
| NestJS API | NestJS, TypeScript, Prisma/PostgreSQL, GraphQL, Socket.IO |
| FastAPI service | FastAPI, Python, SQLAlchemy, PostgreSQL, Alembic |
| Local containers | Docker and Docker Compose |

## Repository structure

```text
client/                 Next.js frontend and its API routes
backend/                NestJS API
playground-fastapi/     FastAPI ecommerce/API service
docker-compose.yml      Local client + FastAPI Compose stack
SQL.md                  SQL notes
```

Each application directory has its own dependencies and may have additional setup notes in its README or `docs/` directory.

## Prerequisites

- Git
- Node.js 20 or newer
- pnpm for the NestJS backend (the backend has a `pnpm-lock.yaml`)
- npm (used by the client)
- Python 3.12 recommended for FastAPI
- Docker Desktop with Compose, if using the container setup
- PostgreSQL and credentials for the features that persist data

Third-party features may also require credentials for the relevant provider, such as OpenAI, Google, AWS Bedrock, Stripe, SMTP, or WorkOS. Configure only the integrations you plan to use.

## Installation

Clone the repository, then install each application's dependencies separately.

### Client

```bash
cd client
npm install
```

### NestJS backend

```bash
cd backend
pnpm install
```

### FastAPI service

From the repository root, create and activate a virtual environment, then install requirements:

```bash
cd playground-fastapi
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS/Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
```

## Configuration

Create an application-specific `.env` file in each service directory that you run. Do not commit real credentials.

- **Client:** use `client/.env.example` as a starting point. Common settings include `NEXT_PUBLIC_API_URL`, `DATABASE_URL`, `OPENAI_API_KEY`, and optional SMTP values.
- **NestJS:** see the configuration notes in [`backend/README.md`](backend/README.md). Typical settings include `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and provider credentials for the integrations in use.
- **FastAPI:** settings are declared in `playground-fastapi/app/core/config.py` and loaded from `playground-fastapi/.env`. They include database, JWT, storage/AWS, AI, payment, and other integration settings. Provide all required settings for the selected service features.

For local frontend and API communication, align the configured API URL and CORS/frontend origins with the ports you use. Never copy secrets from another environment into source control.

## Run locally

Open a separate terminal for each application you need.

### Start the client

```bash
cd client
npm run dev
```

The client is available at <http://localhost:3000>.

### Start the NestJS backend

After configuring `backend/.env` and a reachable database:

```bash
cd backend
pnpm run start:dev
```

The backend listens on port `3001`; Swagger UI is available at <http://localhost:3001/api>.

### Start the FastAPI service

After activating its virtual environment and configuring `playground-fastapi/.env`:

```bash
cd playground-fastapi
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

The service listens at <http://localhost:8001>. FastAPI's interactive API documentation is at <http://localhost:8001/docs>.

## Docker Compose

The Compose configuration builds and runs the Next.js client and FastAPI service. Create `client/.env` and `playground-fastapi/.env` with the settings those applications require, then from the repository root run:

```bash
docker compose up --build
```

The client is exposed on port `3000` and FastAPI on port `8001`. The NestJS backend is not part of the current Compose file; start it separately if needed.

## Useful endpoints

| Service | URL | Description |
| --- | --- | --- |
| Client | <http://localhost:3000> | Web application |
| NestJS Swagger | <http://localhost:3001/api> | REST API explorer |
| NestJS GraphQL | <http://localhost:3001/graphql> | GraphQL endpoint |
| FastAPI Swagger | <http://localhost:8001/docs> | Interactive API documentation |
| FastAPI OpenAPI | <http://localhost:8001/openapi.json> | OpenAPI schema |

## Documentation

- Client guide: [`client/README.md`](client/README.md), with additional notes in `client/docs/`.
- NestJS API guide: [`backend/README.md`](backend/README.md), with design notes in `backend/docs/`.
- FastAPI design and operations notes: `playground-fastapi/docs/`.
- Database notes: [`SQL.md`](SQL.md).

## License

No license is currently specified. Contact the repository owner before redistributing or reusing this project outside its intended context.
