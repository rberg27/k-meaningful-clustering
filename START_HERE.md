# 🚀 START HERE

Welcome to K-Meaningful Clustering! This guide will get you running in under 1 minute.

## The Fastest Way to Run

### Option 1: Docker (Recommended) 🐳

**Prerequisites**: Docker Desktop installed

```bash
docker-compose up
```

**That's it!** Open http://localhost:3004

### Option 2: Make Commands (Even Easier) 📝

```bash
make dev    # Start with hot-reload
```

### Option 3: Traditional Setup 📦

**Prerequisites**: Python 3.8+, Node.js 16+

```bash
./setup.sh    # Mac/Linux
setup.bat     # Windows
```

Then run backend and frontend in separate terminals (see QUICKSTART.md)

## What You Get

✅ **Backend API** at http://localhost:8000
✅ **Frontend App** at http://localhost:3004
✅ **API Docs** at http://localhost:8000/docs

## First Steps

1. Open http://localhost:3004
2. Upload an Excel file (see SAMPLE_DATA.md for format)
3. Select columns and number of clusters
4. View your clustered data
5. Drag and drop to reorganize
6. Save your project

## Project Structure

```
k-meaningful-clustering/
├── backend/              FastAPI + scikit-learn
├── frontend/             React + Vite
├── docker-compose.yml    One command to run everything
└── Makefile             Convenient shortcuts
```

## Documentation Map

- **START_HERE.md** ← You are here
- **DOCKER.md** - Complete Docker guide
- **QUICKSTART.md** - Traditional setup (without Docker)
- **README.md** - Full project documentation
- **DEPLOYMENT.md** - Deploy to Railway/Vercel (free)
- **SAMPLE_DATA.md** - Excel file format examples

## Common Commands

### With Docker
```bash
docker-compose up          # Start everything
docker-compose down        # Stop everything
docker-compose logs -f     # View logs
```

### With Make
```bash
make dev      # Development mode (hot-reload)
make up       # Production mode
make down     # Stop all services
make logs     # View logs
make clean    # Clean everything
make help     # See all commands
```

## Troubleshooting

### Docker Issues
- **"Port already in use"**: Stop other services on ports 3000/8000
- **"Cannot connect"**: Ensure Docker Desktop is running
- **Slow build**: First build takes 2-3 min, subsequent builds are ~10 sec

### Traditional Setup Issues
- **Backend won't start**: Activate venv, check Python version
- **Frontend won't start**: Check Node version, run `npm install`
- **Can't connect**: Ensure both backend and frontend are running

## What to Build First

1. Upload sample data and test clustering ✅
2. Try drag-and-drop reorganization ✅
3. Save and load a project ✅
4. Deploy to Railway/Vercel (optional) 📤

## Current Development Status

**Next Step**: Run backend and frontend to test and see where we're at
- Need to start both services
- Will need a mock dataset for testing
- Verify clustering functionality is working

## Next Features to Add

Future enhancements you mentioned:
- [ ] LLM agent for natural language commands
- [ ] AI-generated cluster personas
- [ ] User authentication
- [ ] Database persistence (PostgreSQL ready in docker-compose.yml)

## Need Help?

- **Docker setup**: See DOCKER.md
- **Traditional setup**: See QUICKSTART.md
- **Deployment**: See DEPLOYMENT.md
- **API details**: http://localhost:8000/docs

## Ready to Deploy?

This stack is optimized for **free hosting**:
- Backend → Railway (free tier, auto-sleeps)
- Frontend → Vercel/Netlify (free tier, always on)

See DEPLOYMENT.md for step-by-step instructions.

---

**Questions?** All documentation is in the project root. Start with the relevant .md file for what you need!
