@echo off
setlocal
chcp 65001 >nul
title Luzhou City Map - local server
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 or newer is required to start the local map server.
  pause
  exit /b 1
)

node server.mjs
if errorlevel 1 pause
