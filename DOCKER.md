# Docker Guide

The easiest way to run K-Meaningful Clustering locally!

## Prerequisites

- Docker Desktop installed ([Get Docker](https://www.docker.com/products/docker-desktop/))
- That's it! No Python, Node.js, or dependencies needed.

## Quick Start

### Production Mode (Optimized Build)

Run the entire stack with one command:

```bash
docker-compose up
```

That's it! The application will be available at:
- **Frontend**: http://localhost:3004
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

To stop:
```bash
docker-compose down
```

### Development Mode (Hot-Reload)

For active development with hot-reload on code changes:

```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Changes to your code will automatically reload both frontend and backend!

## Common Commands

### Start in background (detached mode)
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f
```

### View logs for specific service
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Rebuild containers (after dependency changes)
```bash
docker-compose up --build
```

### Stop all services
```bash
docker-compose down
```

### Stop and remove volumes (clean slate)
```bash
docker-compose down -v
```

### Run backend only
```bash
docker-compose up backend
```

### Run frontend only
```bash
docker-compose up frontend
```

## Architecture

### Production Build (`docker-compose.yml`)
- **Backend**: Python 3.11 slim → runs FastAPI with uvicorn
- **Frontend**: Node 18 build → nginx alpine (optimized, ~20MB)
- **Network**: Isolated bridge network for inter-service communication
- **Health checks**: Backend health monitoring

### Development Build (`docker-compose.dev.yml`)
- **Backend**: Mounted volumes + uvicorn --reload
- **Frontend**: Mounted volumes + vite dev server
- **Hot-reload**: Changes reflect immediately
- **Debugging**: Full source maps and dev tools

## Adding Database (Future)

When you need data persistence, uncomment the database section in `docker-compose.yml`:

```bash
# Edit docker-compose.yml and uncomment the database service
docker-compose up
```

This adds:
- PostgreSQL 15
- Persistent volume for data
- Automatic connection to backend

Then update `backend/main.py` to use PostgreSQL instead of in-memory storage.

## Troubleshooting

### Port already in use
If ports 3000 or 8000 are taken:

**Option 1**: Stop the conflicting service
```bash
# Find what's using port 8000
lsof -i :8000
# Kill it
kill -9 <PID>
```

**Option 2**: Change ports in `docker-compose.yml`
```yaml
ports:
  - "8001:8000"  # Use port 8001 instead
```

### Backend won't start
```bash
# Check logs
docker-compose logs backend

# Rebuild
docker-compose up --build backend
```

### Frontend won't build
```bash
# Clear and rebuild
docker-compose down
docker-compose up --build frontend
```

### "Cannot connect to Docker daemon"
- Ensure Docker Desktop is running
- On Linux: Check Docker service is started

### Out of disk space
```bash
# Clean up unused images and containers
docker system prune -a

# Remove all project containers and volumes
docker-compose down -v
```

## Environment Variables

Create `.env` files if you need custom configuration:

**Backend** (`backend/.env`):
```
PORT=8000
ENVIRONMENT=production
```

**Frontend** (`frontend/.env`):
```
VITE_API_URL=http://localhost:8000
```

Docker Compose will automatically load these.

## Production Deployment with Docker

### Build for production
```bash
docker-compose build
```

### Export images
```bash
docker save k-meaningful-clustering-backend:latest | gzip > backend.tar.gz
docker save k-meaningful-clustering-frontend:latest | gzip > frontend.tar.gz
```

### Push to registry (if using Docker Hub)
```bash
docker tag k-meaningful-clustering-backend:latest username/k-clustering-backend:latest
docker push username/k-clustering-backend:latest
```

## Advantages of Docker Setup

✅ **One command to run everything**
✅ **No dependency conflicts**
✅ **Consistent across all machines**
✅ **Easy onboarding for new developers**
✅ **Production parity**
✅ **Built-in networking**
✅ **Easy to add services** (database, Redis, etc.)
✅ **Isolated environments**
✅ **Simple deployment**

## When NOT to Use Docker Locally

- You need to debug Python/Node internals
- You're profiling performance (small overhead)
- You prefer native development tools

In these cases, use the traditional setup from `QUICKSTART.md`.

## Docker vs Traditional Setup

| Feature | Docker | Traditional |
|---------|--------|-------------|
| Setup time | 30 seconds | 5 minutes |
| Prerequisites | Docker only | Python + Node.js |
| Consistency | Perfect | Varies by machine |
| Hot-reload | ✅ (dev mode) | ✅ |
| Debugging | Good | Better |
| Resource usage | ~500MB RAM | ~300MB RAM |
| Best for | Demos, onboarding | Active development |

## Next Steps

- Running? Check http://localhost:3004
- Need help? See `README.md` and `QUICKSTART.md`
- Deploying? See `DEPLOYMENT.md` (Railway handles Docker for you!)

## Tips

1. **First time setup**: `docker-compose up` takes 2-3 minutes to build. Subsequent starts are ~10 seconds.

2. **Development workflow**: Use `docker-compose.dev.yml` for hot-reload during development.

3. **Clean builds**: If things act weird, rebuild from scratch:
   ```bash
   docker-compose down -v
   docker-compose build --no-cache
   docker-compose up
   ```

4. **Resource limits**: Docker Desktop → Settings → Resources to adjust CPU/RAM if needed.

5. **VS Code**: Install "Docker" extension for easy container management.
