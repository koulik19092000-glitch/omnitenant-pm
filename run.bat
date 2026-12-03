@echo off
title OmniTenant PM - Full Stack Platform (Frontend + Backend)
echo ====================================================================
echo     Starting OmniTenant PM Platform (Frontend + Backend)...
echo ====================================================================
echo.

:: 1. Start Backend API Server on port 5000 in background terminal
echo [1/3] Launching Express REST API Backend (Port 5000)...
start "OmniTenant PM - Backend Server (Port 5000)" cmd /k "cd /d \"%~dp0backend\" && npm run dev"

:: 2. Wait 2 seconds for backend initialization
timeout /t 2 /nobreak >nul

:: 3. Open default browser
echo [2/3] Opening browser at http://localhost:3000 ...
start http://localhost:3000

:: 4. Start React Frontend Server on port 3000
echo [3/3] Launching React Frontend Dev Server (Port 3000)...
cd /d "%~dp0frontend"
npm run dev

pause
