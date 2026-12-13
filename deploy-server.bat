@echo off
setlocal

:: Set the name of your Node.js application and the path to the script
set NODE_APP_NAME=etrigan
set NODE_APP_PATH=dist/index.js

:: Check if PM2 is running and list processes
pm2 ls | findstr /I %NODE_APP_NAME% >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo %NODE_APP_NAME% is running. Restarting it...
    pm2 restart %NODE_APP_NAME%
) else (
    echo %NODE_APP_NAME% is not running. Starting it...
    pm2 start %NODE_APP_PATH% --name %NODE_APP_NAME%
)

endlocal
