# Portfolio Monorepo

A modern full-stack portfolio website built with a microservices architecture using Turborepo, featuring a React frontend, FastAPI backend, and serverless Lambda functions.

## 🏗️ Architecture

```
Portfolio/
├── apps/
│   ├── SMPF-FE/          # Frontend - TanStack Start (React with SSR)
│   ├── SMPF-BE/          # Backend - FastAPI (Python)
│   └── SMPF-LD/          # Lambda Functions (Node.js)
├── packages/             # Shared packages (future)
├── docker-compose.yml    # Orchestration for all services
├── turbo.json           # Turborepo configuration
└── pnpm-workspace.yaml  # pnpm workspace configuration
```

## 🚀 Tech Stack

### Frontend (SMPF-FE)
- **Framework**: TanStack Start (React 18 with SSR)
- **Routing**: TanStack Router
- **Data Fetching**: TanStack Query
- **Build Tool**: Vite/Vinxi
- **Language**: TypeScript
- **Port**: 3010

### Backend (SMPF-BE)
- **Framework**: FastAPI (Python 3.11)
- **ORM**: SQLAlchemy
- **Database**: PostgreSQL 15
- **Migrations**: Alembic
- **Server**: Uvicorn

### Lambda Functions (SMPF-LD)
- **Runtime**: Node.js 20
- **Framework**: Pure Lambda handlers (Express for local dev)
- **Database Client**: node-postgres (pg)
- **Local Simulator**: Express-based Lambda invocation simulator

### Infrastructure
- **Monorepo**: Turborepo
- **Package Manager**: pnpm
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0
- **pnpm** >= 9.0.0
- **Python** >= 3.11
- **Docker** & **Docker Compose**
- **Git**

### Installing pnpm

```bash
npm install -g pnpm@9
# or
corepack enable && corepack prepare pnpm@9.0.0 --activate
```

## 🛠️ Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Portfolio
```

### 2. Install Dependencies

```bash
# Install all workspace dependencies
pnpm install
```

### 3. Set Up Environment Variables

Each app has example environment files. Copy them to create your local environment:

```bash
# Frontend
cp apps/SMPF-FE/.env.develop.example apps/SMPF-FE/.env.develop
cp apps/SMPF-FE/.env.production.example apps/SMPF-FE/.env.production

# Backend
cp apps/SMPF-BE/.env.develop.example apps/SMPF-BE/.env.develop
cp apps/SMPF-BE/.env.production.example apps/SMPF-BE/.env.production

# Lambda
cp apps/SMPF-LD/.env.develop.example apps/SMPF-LD/.env.develop
cp apps/SMPF-LD/.env.production.example apps/SMPF-LD/.env.production
```

### 4. Start All Services with Docker

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

This will start:
- **PostgreSQL** on `localhost:5432`
- **Backend API** on `localhost:8000`
- **Lambda Functions** on `localhost:9000`
- **Frontend** on `localhost:3010`

### 5. Verify Services

Once all containers are running:

- Frontend: http://localhost:3010
- Backend API: http://localhost:8000
- Backend Health: http://localhost:8000/health
- Backend Docs: http://localhost:8000/docs (Swagger UI)
- Lambda Health: http://localhost:9000/health

## 💻 Development

### Running Individual Services

#### Frontend (SMPF-FE)

```bash
cd apps/SMPF-FE
pnpm install
pnpm run dev
```

Or with Docker:
```bash
cd apps/SMPF-FE
docker-compose up
```

#### Backend (SMPF-BE)

```bash
cd apps/SMPF-BE
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Or with Docker:
```bash
cd apps/SMPF-BE
docker-compose up
```

**Database Migrations:**
```bash
# Create a new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1
```

#### Lambda Functions (SMPF-LD)

```bash
cd apps/SMPF-LD
pnpm install
pnpm run dev
```

Or with Docker:
```bash
cd apps/SMPF-LD
docker-compose up
```

### Turborepo Commands

```bash
# Run dev in all apps
pnpm run dev

# Build all apps
pnpm run build

# Lint all apps
pnpm run lint

# Run tests in all apps
pnpm run test

# Clean all build outputs
pnpm run clean
```

### Docker Commands

```bash
# Start all services
docker-compose up

# Start services in background
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild containers
docker-compose up --build

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f lambda

# Remove volumes (warning: deletes database data)
docker-compose down -v
```

## 🗄️ Database

### PostgreSQL Configuration

**Development:**
- Host: `localhost` (or `postgres` inside Docker network)
- Port: `5432`
- Database: `portfolio_db`
- User: `postgres`
- Password: `postgres`

### Accessing the Database

```bash
# Using psql in Docker
docker exec -it smpf-postgres psql -U postgres -d portfolio_db

# Or connect from your local machine
psql -h localhost -p 5432 -U postgres -d portfolio_db
```

## 📁 Project Structure Details

### SMPF-FE (Frontend)
```
SMPF-FE/
├── app/
│   ├── routes/          # File-based routing
│   ├── client.tsx       # Client entry point
│   ├── ssr.tsx          # Server entry point
│   └── router.tsx       # Router configuration
├── app.config.ts        # TanStack Start config
├── package.json
├── Dockerfile
└── docker-compose.yml
```

### SMPF-BE (Backend)
```
SMPF-BE/
├── app/
│   ├── main.py          # FastAPI application
│   ├── config.py        # Settings and configuration
│   ├── database.py      # Database connection
│   └── models.py        # SQLAlchemy models
├── alembic/             # Database migrations
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

### SMPF-LD (Lambda Functions)
```
SMPF-LD/
├── handlers/            # Lambda function handlers
│   ├── example.js
│   └── health.js
├── lib/
│   └── db.js           # Database utilities
├── index.js            # Local Lambda simulator
├── package.json
├── Dockerfile
└── docker-compose.yml
```

## 🚢 Deployment

### Future AWS Architecture

The project is designed for deployment to AWS with the following services:

- **Frontend (SMPF-FE)**: AWS Amplify or S3 + CloudFront
- **Backend (SMPF-BE)**: AWS ECS/Fargate or EC2
- **Lambda (SMPF-LD)**: AWS Lambda
- **Database**: AWS RDS PostgreSQL
- **Authentication**: AWS Cognito (planned)
- **Secrets Management**: AWS Secrets Manager
- **CI/CD**: GitHub Actions

### GitHub Actions Setup (Planned)

The project will use GitHub Actions for:
- Automated testing on pull requests
- Building Docker images
- Deploying to AWS environments
- Managing secrets through GitHub Secrets

Environment variables will transition from local `.env` files to:
1. **Development**: GitHub Secrets
2. **Production**: AWS Secrets Manager

## 🔒 Security Notes

- `.env` files are gitignored - never commit them
- Use `.env.*.example` files as templates
- In production, use AWS Secrets Manager
- Configure proper CORS origins for each environment
- Use AWS Cognito for authentication (future implementation)

## 🧪 Testing

```bash
# Run all tests
pnpm run test

# Run tests for specific app
cd apps/SMPF-FE && pnpm run test
cd apps/SMPF-BE && pytest
cd apps/SMPF-LD && pnpm run test
```

## 📝 API Documentation

### Backend API

FastAPI automatically generates interactive API documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Lambda Functions

When running locally, Lambda functions are accessible via:

```bash
# Health check
GET http://localhost:9000/health

# Example function
POST http://localhost:9000/example
Content-Type: application/json

{
  "data": "test"
}

# Lambda invocation format (simulated)
POST http://localhost:9000/invoke/example
Content-Type: application/json

{
  "key": "value"
}
```

## 🐛 Troubleshooting

### Docker Issues

```bash
# Clean up all containers and volumes
docker-compose down -v

# Remove all unused Docker resources
docker system prune -a

# Rebuild from scratch
docker-compose build --no-cache
docker-compose up
```

### Port Already in Use

If you get port conflicts, stop the services using those ports or modify the port mappings in `docker-compose.yml`.

```bash
# Check what's using a port (macOS/Linux)
lsof -i :3010
lsof -i :8000
lsof -i :9000
lsof -i :5432

# Kill process using port
kill -9 <PID>
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### pnpm Installation Issues

```bash
# Clear pnpm cache
pnpm store prune

# Delete node_modules and reinstall
rm -rf node_modules apps/*/node_modules
pnpm install
```

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Test locally with `pnpm run dev` and `docker-compose up`
4. Submit a pull request

## 📄 License

[Your License Here]

## 👥 Team

[Your Team Information]

---

**Built with ❤️ using modern web technologies**

