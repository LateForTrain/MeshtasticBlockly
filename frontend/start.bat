@echo off
title MeshtasticBlockly - Frontend

echo.
echo ==========================================
echo   MeshtasticBlockly - Frontend
echo ==========================================
echo.

if not exist node_modules (
    echo ERROR: Frontend dependencies are missing.
    echo Please run setup.bat first.
    pause
    exit /b 1
)

echo Starting MeshtasticBlockly frontend...
echo.

call npm run start

pause