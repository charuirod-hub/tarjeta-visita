@echo off
title Servidor Local - Tarjeta Digital
cd /d "%~dp0"
echo Iniciando servidor web local...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0iniciar_servidor.ps1"
pause
