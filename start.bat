@echo off
setlocal EnableExtensions
title Zoomatu Launcher

cd /d "%~dp0"

echo ========================================
echo   Starting Zoomatu Delivery App
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencies found.
)

echo [2/3] Starting Vite dev server on http://localhost:5173 ...
start "Zoomatu Dev Server" /D "%~dp0" cmd /k "npm run dev -- --port 5173"

echo [3/3] Waiting for server to be ready...
powershell -NoProfile -Command ^
  "$url = 'http://localhost:5173'; " ^
  "$ready = $false; " ^
  "for ($i = 0; $i -lt 30; $i++) { " ^
  "  try { $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -ge 200) { $ready = $true; break } } catch {} " ^
  "  Start-Sleep -Milliseconds 500 " ^
  "} " ^
  "if (-not $ready) { Write-Host 'Server is still starting; opening browser now...' }"

set "APP_URL=http://localhost:5173"
set "CHROME_EXE="

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"
)

if defined CHROME_EXE (
    echo Opening Zoomatu in Google Chrome...
    start "" "%CHROME_EXE%" "%APP_URL%"
) else (
    where chrome >nul 2>nul
    if not errorlevel 1 (
        echo Opening Zoomatu in Google Chrome...
        start "" chrome "%APP_URL%"
    ) else (
        echo Google Chrome not found in standard paths. Opening default browser...
        start "" "%APP_URL%"
    )
)

echo.
echo Zoomatu is running at %APP_URL%
echo Close the "Zoomatu Dev Server" window to stop the server.
echo.
endlocal
