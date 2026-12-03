@echo off
title OmniTenant PM - Backend REST API Server
echo ===================================================
echo     Starting Backend REST API Server (Port 5000)...
echo ===================================================
echo.
cd /d "%~dp0backend"
npm run dev
pause
