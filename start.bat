@echo off
title NovelVerse Tracker & Reader
echo ========================================================
echo  Starting NovelVerse - Novel Tracker & Multi-Source Reader
echo ========================================================
echo.
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/ to run this app.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo Installing dependencies, please wait...
    call npm install
)

echo Starting server on http://localhost:3000 ...
start "" http://localhost:3000
node server.js
pause
