# K-Meaningful Clustering

A full-stack application for performing K-means clustering analysis on Excel data with demographic insights.

## Features

- **Excel File Upload**: Upload .xlsx or .xls files with your data
- **Smart Column Detection**: Automatically identifies numerical values vs demographics
- **K-means Clustering**: Cluster data based on selected value columns (3-10 clusters)
- **Interactive Visualization**: Drag and drop individuals between clusters
- **Demographic Summaries**: View statistical breakdowns and demographics for each cluster
- **Project Management**: Save/load projects using passcode or downloadable JSON files
- **Optimized for Cold Starts**: Fast startup on Railway free tier

## Tech Stack

### Backend
- FastAPI (Python)
- scikit-learn for K-means clustering
- pandas for data processing
- Deployed on Railway

### Frontend
- React + Vite
- react-beautiful-dnd for drag-and-drop
- Can be hosted on Vercel/Netlify free tier

## Quick Start

### 🐳 With Docker (Recommended)

Easiest way to get started - just one command:

```bash
docker-compose up
```

That's it! The app will be available at:
- **Frontend**: http://localhost:3004
- **Backend**: http://localhost:8000

For development with hot-reload:
```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Or use the Makefile:
```bash
make dev      # Development mode
make up       # Production mode
make down     # Stop all services
```

See [DOCKER.md](DOCKER.md) for detailed Docker documentation.

### 📦 Without Docker (Traditional)

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```
VITE_API_URL=http://localhost:8000
```

4. Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3004`

## Deployment

### Backend (Railway)

1. Create a new project on Railway
2. Connect your GitHub repository
3. Railway will auto-detect the Python app
4. Add environment variables if needed
5. Deploy!

Railway will use the `railway.json` configuration for optimal cold start performance.

### Frontend (Vercel)

1. Create a new project on Vercel
2. Set root directory to `frontend`
3. Add environment variable:
   - `VITE_API_URL` = Your Railway backend URL
4. Deploy!

## Usage

1. **Upload Data**: Upload an Excel file with your data
   - Numerical columns: Values for clustering (e.g., Prestige, Ingenuity, Independence)
   - Text columns: Demographics (e.g., Race, Nationality, Previous Job)

2. **Configure Clustering**:
   - Select number of clusters (3-10)
   - Choose which columns to use for clustering
   - Select demographics to include in summaries

3. **View Results**:
   - See individuals organized into clusters
   - View statistics and demographics for each cluster
   - Drag and drop to reorganize individuals

4. **Save/Load**:
   - Save your project with a generated passcode
   - Download a backup JSON file
   - Load projects later using passcode or file upload

## Future Features

- LLM agent for natural language cluster manipulation
- AI-generated cluster personas and summaries
- User authentication and database storage
- Advanced visualization options
- Export results to various formats

## License

MIT
