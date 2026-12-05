@echo off
echo ========================================================
echo   Starting CivicTracker Platform (Server + Client)
echo ========================================================
echo.

start "CivicTracker Backend API" cmd /k "cd /d %~dp0server && npm run dev"
timeout /t 2 /nobreak >nul
start "CivicTracker Frontend Web" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo [OK] Backend running at http://localhost:5000
echo [OK] Frontend opening in browser...
echo.
