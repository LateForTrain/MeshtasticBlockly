@echo off
title MeshtasticBlockly - Frontend Setup

echo.
echo ==========================================
echo   MeshtasticBlockly - Frontend Setup
echo ==========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not available in PATH.
    echo Install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not available.
    pause
    exit /b 1
)

echo Installing frontend dependencies...
echo.

call npm install

if errorlevel 1 (
    echo.
    echo ERROR: Frontend setup failed.
    pause
    exit /b 1
)

echo.
echo Frontend setup completed successfully.
pause