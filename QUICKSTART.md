# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites Check

```bash
node --version    # Should be >= 20.0.0
pnpm --version    # Should be >= 9.0.0
python --version  # Should be >= 3.11
docker --version  # Should be installed
```

## Step 1: Install Dependencies

```bash
pnpm install
```

## Step 2: Set Up Environment Variables

```bash
# Frontend
cp apps/SMPF-FE/.env.develop.example apps/SMPF-FE/.env.develop

# Backend
cp apps/SMPF-BE/.env.develop.example apps/SMPF-BE/.env.develop

# Lambda
cp apps/SMPF-LD/.env.develop.example apps/SMPF-LD/.env.develop
```

## Step 3: Start Everything with Docker

```bash
docker-compose up --build
```

Wait for all services to start (about 2-3 minutes on first run).

## Step 4: Verify Everything Works

Open these URLs in your browser:

- ✅ Frontend: http://localhost:3010
- ✅ Backend API: http://localhost:8000
- ✅ Backend Docs: http://localhost:8000/docs
- ✅ Lambda Health: http://localhost:9000/health

## Common Commands

```bash
# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after changes
docker-compose up --build

# Run only specific service
docker-compose up frontend
docker-compose up backend
docker-compose up lambda
```

## Development Without Docker

### Frontend
```bash
cd apps/SMPF-FE
pnpm install
pnpm run dev
# Visit http://localhost:3010
```

### Backend
```bash
cd apps/SMPF-BE
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
# Visit http://localhost:8000
```

### Lambda
```bash
cd apps/SMPF-LD
pnpm install
pnpm run dev
# Visit http://localhost:9000
```

**Note:** When running without Docker, you'll need to run PostgreSQL separately or update the DATABASE_URL to point to a remote database.

## Troubleshooting

### Ports Already in Use?

```bash
# Check what's using the ports
lsof -i :3010  # Frontend
lsof -i :8000  # Backend
lsof -i :9000  # Lambda
lsof -i :5432  # PostgreSQL

# Kill the process
kill -9 <PID>
```

### Docker Issues?

```bash
# Clean slate
docker-compose down -v
docker system prune -a
docker-compose up --build
```

### Still Having Issues?

Check the main [README.md](./README.md) for detailed documentation.

