@echo off
title ghadiShop — Backend API
cd /d "%~dp0backend"
call .venv\Scripts\activate.bat
echo Backend starting at http://localhost:8000
echo API docs at   http://localhost:8000/docs
echo.
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
