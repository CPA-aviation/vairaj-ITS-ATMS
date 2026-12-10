@echo off
rem Starts the website locally for viewing. Double-click this file.
rem First run installs the packages (a few minutes); later runs start in seconds.
title Vairaj ITS website (local)
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed on this computer.
  echo Install the LTS version from https://nodejs.org then double-click this file again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing packages for the first time. This can take a few minutes...
  call npm ci
  if errorlevel 1 (
    echo.
    echo Package install failed. See the messages above.
    pause
    exit /b 1
  )
)

echo.
echo Starting the website at http://127.0.0.1:5190
echo Keep this window open while you view the site. Close it to stop.
echo.
call npm run dev -- --host 127.0.0.1 --port 5190 --strictPort --open
pause
