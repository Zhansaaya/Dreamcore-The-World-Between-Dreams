@echo off
title DREAMCORE (developer mode)
cd /d "%~dp0"
if not exist node_modules call npm install
echo Developer mode: the page reloads automatically when source files change.
echo To just PLAY the game, use START_WINDOWS.bat instead.
call npm run dev
pause
