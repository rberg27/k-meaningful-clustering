@echo off
echo 🚀 K-Meaningful Clustering Setup
echo ================================
echo.

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Python is not installed. Please install Python 3.8 or higher.
    exit /b 1
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16 or higher.
    exit /b 1
)

echo ✅ Python and Node.js found
echo.

REM Setup Backend
echo 📦 Setting up backend...
cd backend

if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt

echo ✅ Backend setup complete!
echo.

REM Setup Frontend
cd ..\frontend
echo 📦 Setting up frontend...

if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
)

echo Installing Node dependencies...
call npm install

echo ✅ Frontend setup complete!
echo.

cd ..

echo ✨ Setup complete! Here's how to run the application:
echo.
echo Backend (in one terminal):
echo   cd backend
echo   venv\Scripts\activate
echo   python main.py
echo.
echo Frontend (in another terminal):
echo   cd frontend
echo   npm run dev
echo.
echo Then open http://localhost:3004 in your browser
echo.
echo 📚 See README.md for more information
echo 🚀 See DEPLOYMENT.md for deployment instructions
