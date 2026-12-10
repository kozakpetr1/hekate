@echo off
chcp 65001 >nul
title HEKATE - palubni terminal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\server.ps1"
