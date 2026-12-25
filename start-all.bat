
@echo off
setlocal

REM ==========================================
REM Online Chatting App - Start All Services
REM ==========================================

REM Get the project folder location
set "ROOT=%~dp0"

REM Remove the last backslash from the folder path
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

REM Redis installation location
set "REDIS_PATH=%USERPROFILE%\scoop\apps\redis\current"

echo.
echo ==========================================
echo       Starting Online Chatting App
echo ==========================================
echo.

REM 1. Start Redis
echo [1/6] Checking Redis...

"%REDIS_PATH%\redis-cli.exe" ping >nul 2>&1

if not errorlevel 1 (
    echo Redis is already running.
) else (
    echo Starting Redis...
    start "Redis" /min "%REDIS_PATH%\redis-server.exe"
    timeout /t 3 /nobreak >nul
)

echo.

REM 2. Start Authentication Service
echo [2/6] Starting Authentication Service...
start "Auth Service" cmd /k "cd /d "%ROOT%\services\auth-service" && node src\server.js"

REM 3. Start Chat Service
echo [3/6] Starting Chat Service...
start "Chat Service" cmd /k "cd /d "%ROOT%\services\chat-service" && node src\server.js"

REM 4. Start Media Service
echo [4/6] Starting Media Service...
start "Media Service" cmd /k "cd /d "%ROOT%\services\media-service" && node src\server.js"

REM 5. Start Realtime Gateway
echo [5/6] Starting Realtime Gateway...
start "Realtime Gateway" cmd /k "cd /d "%ROOT%\services\realtime-gateway" && node src\server.js"

REM 6. Start Main Gateway and Frontend
echo.
echo Starting Main Gateway...
start "Main Gateway" cmd /k "cd /d "%ROOT%\services\gateway" && set PORT=8081 && node src\server.js"

echo Starting Frontend...
start "Frontend" cmd /k "cd /d "%ROOT%\frontend" && npx vite"

echo.
echo ==========================================
echo       All Services Have Been Launched
echo ==========================================
echo.
echo Open your application:
echo http://localhost:5173
echo.
echo Service Health Checks:
echo http://localhost:8081/health
echo http://localhost:5001/health
echo http://localhost:5002/health
echo http://localhost:5003/health
echo http://localhost:5004/health
echo.
echo Press any key to close this window.
pause

endlocal
 