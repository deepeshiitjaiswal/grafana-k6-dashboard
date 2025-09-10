@echo off
echo ================================================
echo K6 Report App Setup Script
echo ================================================
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo Or use: winget install OpenJS.NodeJS
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version

echo.
echo Checking if K6 is installed...
k6 version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] K6 is not installed!
    echo Installing K6 using winget...
    winget install k6
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install K6 automatically
        echo Please install K6 manually from https://k6.io/docs/get-started/installation/
        pause
        exit /b 1
    )
)

echo [OK] K6 is installed
k6 version

echo.
echo Installing project dependencies...
npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Setup complete!
echo.
echo To start the application, run:
echo   npm run dev
echo.
echo Then open your browser to: http://localhost:3000
echo.
pause