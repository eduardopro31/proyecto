@echo off
title Cuerpo de Bomberos - Libro de Guardia
chcp 65001 >nul
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor\server.ps1"
if errorlevel 1 pause
