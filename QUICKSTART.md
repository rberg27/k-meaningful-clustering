# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- Git (optional, for deployment)

## Installation

### Option 1: Automated Setup (Recommended)

**Mac/Linux:**
```bash
./setup.sh
```

**Windows:**
```bash
setup.bat
```

### Option 2: Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
```

## Running the Application

You'll need two terminal windows.

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
python main.py
```

Backend will run on http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend will run on http://localhost:3004

## First Steps

1. **Open your browser** to http://localhost:3004

2. **Prepare your Excel file** with:
   - First row: column headers
   - Numerical columns: values for clustering (e.g., Prestige, Ingenuity)
   - Text columns: demographics (e.g., Race, Nationality)
   - See `SAMPLE_DATA.md` for examples

3. **Upload your file**
   - Drag and drop or click to upload
   - The app will auto-detect column types

4. **Configure clustering**
   - Choose number of clusters (3-10)
   - Select value columns for clustering
   - Select demographics for summaries

5. **View results**
   - See individuals organized into clusters
   - View statistics for each cluster
   - Drag individuals between clusters to reorganize

6. **Save your work**
   - Click "Save Project"
   - Get a passcode for later access
   - Download a JSON backup file

## Troubleshooting

### Backend won't start
- Check Python version: `python --version` (need 3.8+)
- Ensure virtual environment is activated
- Try: `pip install -r requirements.txt` again

### Frontend won't start
- Check Node version: `node --version` (need 16+)
- Delete `node_modules` and run `npm install` again
- Check `.env` file exists

### Upload fails
- Ensure file is `.xlsx` or `.xls` format
- Check file isn't corrupted
- Try with sample data first

### Can't connect to backend
- Ensure backend is running on port 8000
- Check `.env` in frontend has correct API URL
- Check firewall isn't blocking connections

## Next Steps

- Read `README.md` for full documentation
- See `DEPLOYMENT.md` for hosting instructions
- Check `SAMPLE_DATA.md` for data format examples

## Need Help?

- Check the API docs at http://localhost:8000/docs when backend is running
- Review the README files in `backend/` and `frontend/` directories
- Ensure all dependencies are installed correctly
