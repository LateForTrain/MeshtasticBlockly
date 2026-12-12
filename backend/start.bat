
@echo off
setlocal

cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo ERROR: Backend environment not found.
    echo Please run setup.bat first.
    pause
    exit /b 1
)

echo.
echo Starting MeshtasticBlockly backend...
echo API:     http://127.0.0.1:8000
echo Docs:    http://127.0.0.1:8000/docs
echo Health:  http://127.0.0.1:8000/health
echo.
echo Press CTRL+C to stop the backend.
echo.

".venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

pause
