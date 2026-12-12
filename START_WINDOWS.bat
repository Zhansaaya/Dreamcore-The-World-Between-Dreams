@echo off
title DREAMCORE
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing dependencies, this happens only once...
  call npm install
  if errorlevel 1 (
    echo npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Building DREAMCORE (stable game mode)...
call npm run build
if errorlevel 1 (
  echo Build failed. See the error messages above.
  pause
  exit /b 1
)
echo.
echo DREAMCORE is running at http://localhost:4173
echo Keep this window open while you play. Close it to stop the game.
call npx vite preview --open
pause
