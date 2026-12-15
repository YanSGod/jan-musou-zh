@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org/ & pause & exit /b 1)
if "%~1"=="" (echo Drag your Japanese ISO onto patch.cmd & pause & exit /b 1)
node "%~dp0apply.cjs" "%~f1" "%~dp0ULJM05136-zh.iso"
pause
