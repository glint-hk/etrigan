@echo off
set APP_NAME=etrigan
set REACT_APP_DIR=C:\xampp\htdocs\%APP_NAME%

REM Check if the directory exists
if not exist "%REACT_APP_DIR%" (
    echo Directory %REACT_APP_DIR% does not exist. Creating it now...
    mkdir "%REACT_APP_DIR%"
) else (
    echo Directory %REACT_APP_DIR% already exists. Deleting old files...
    rmdir /S /Q "%REACT_APP_DIR%"
    mkdir "%REACT_APP_DIR%"
)

REM Copy the build files to the directory
xcopy /E /I build "%REACT_APP_DIR%"
xcopy /I .htaccess "%REACT_APP_DIR%"

echo Build files have been copied to %REACT_APP_DIR%
