@echo off
title OmniTenant PM - Frontend Client
echo ===================================================
echo     Starting Frontend React Client (Port 3000)...
echo ===================================================
echo.
start http://localhost:3000
cd /d "%~dp0frontend"
npm run dev
pause
