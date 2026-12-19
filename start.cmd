@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo This demo requires Node.js 22.13 or later.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:38762 in your browser.
node server.cjs
pause
