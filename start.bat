@echo off
title TENVIC Sports HR Suite
cd /d "C:\Users\ADMIN\Documents\Default Project\hr-suite"
echo Starting TENVIC Sports HR Suite...
echo.

:: Kill any leftover processes
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

:: Start backend in new window
start "TENVIC API" cmd /c "cd /d backend && npx tsx src/index.ts"

:: Start frontend in new window
start "TENVIC UI" cmd /c "cd /d frontend && npx vite"

timeout /t 4 /nobreak >nul
echo Opening browser...
start http://localhost:5173

echo.
echo Both servers are running in separate windows.
echo Close them to stop the servers.
echo.
echo Backend:  http://localhost:3000
echo Frontend: http://localhost:5173
echo Login:    admin@hrsuite.com / admin123
echo.
pause
