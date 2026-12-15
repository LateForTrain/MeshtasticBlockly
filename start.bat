@echo off
title MeshtasticBlockly - All Services

echo.
echo ==========================================
echo   MeshtasticBlockly - Start All Services
echo ==========================================
echo.

:START_FRONTEND
echo Starting Frontend Service...
cd /d "%~dp0frontend"
start "MeshtasticBlockly - Frontend" /B start.bat
goto BACKEND_START

:BACKEND_START
echo.
echo Starting Backend Service...
cd /d "%~dp0backend"
start "MeshtasticBlockly - Backend" /B start.bat

:end_wait
echo.
echo All services started!
echo.
echo Backend API:     http://127.0.0.1:8000
echo Frontend app:    http://localhost:8080
echo API Docs:        http://127.0.0.1:8000/docs
echo.
echo Press CTRL+C to stop all services.

:end_pause
pause >nul
goto :EOF