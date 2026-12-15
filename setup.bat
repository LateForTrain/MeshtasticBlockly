@echo off
title MeshtasticBlockly - Setup All Services

echo.
echo ==========================================
echo   MeshtasticBlockly - Setup All Services
echo ==========================================
echo.

:SETUP_FRONTEND
echo Setting up Frontend Service...
cd /d "%~dp0frontend"
start "MeshtasticBlockly - Frontend Setup" /B setup.bat
goto BACKEND_SETUP

:BACKEND_SETUP
echo.
echo Setting up Backend Service...
cd /d "%~dp0backend"
start "MeshtasticBlockly - Backend Setup" /B setup.bat

:end_wait
echo.
echo All services setup completed!
echo.
echo Frontend dependencies installed at frontend/
echo Backend dependencies installed at backend/
echo.
echo Press any key to exit...

:end_pause
pause >nul
goto :EOF
