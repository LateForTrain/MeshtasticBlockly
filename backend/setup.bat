
@echo off
setlocal

cd /d "%~dp0"

echo.
echo =====================================
echo   MeshtasticBlockly - Backend Setup
echo =====================================
echo.

if not exist ".venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    python -m venv .venv

    if errorlevel 1 (
        echo ERROR: Could not create virtual environment.
        echo Please check that Python is installed.
        pause
        exit /b 1
    )
)

echo.
echo Installing backend dependencies...
".venv\Scripts\python.exe" -m pip install --upgrade pip

if errorlevel 1 (
    echo ERROR: Could not upgrade pip.
    pause
    exit /b 1
)

".venv\Scripts\python.exe" -m pip install -r requirements.txt

if errorlevel 1 (
    echo ERROR: Dependency installation failed.
    pause
    exit /b 1
)

echo.
echo Setup completed successfully.
echo.
pause
