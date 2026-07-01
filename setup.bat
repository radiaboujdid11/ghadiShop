@echo off
title ghadiShop — First-time Setup
echo.
echo ========================================
echo   ghadiShop — First-time Setup
echo ========================================
echo.

cd /d "%~dp0"

:: ── 1. Start PostgreSQL ───────────────────────────────────────────────
echo [1/4] Starting PostgreSQL (Docker)...
docker compose up -d db
if %errorlevel% neq 0 (
  echo WARNING: Docker failed. Make sure Docker Desktop is running,
  echo          OR install PostgreSQL manually and create the database.
  echo          Then press any key to continue.
  pause
)
echo Waiting for Postgres to be ready...
timeout /t 5 /nobreak > nul

:: ── 2. Backend .env ───────────────────────────────────────────────────
echo.
echo [2/4] Backend environment...
cd backend
if not exist ".env" (
  copy ".env.example" ".env" > nul
  echo   Created backend\.env from example.
  echo   *** Open backend\.env and fill in:
  echo       - RESEND_API_KEY  (https://resend.com — free)
  echo       - STRIPE_SECRET_KEY  (https://dashboard.stripe.com — test mode)
  echo       - STRIPE_WEBHOOK_SECRET  (run: stripe listen, copy the whsec_... key)
  echo.
) else (
  echo   backend\.env already exists — skipping.
)

:: ── 3. DB migration + seed ───────────────────────────────────────────
echo [3/4] Running migrations and seeding data...
call .venv\Scripts\activate.bat
alembic upgrade head
if %errorlevel% neq 0 (
  echo ERROR: Migration failed. Is PostgreSQL running and .env DATABASE_URL correct?
  pause
  exit /b 1
)
python seed.py
deactivate

:: ── 4. Frontend .env ──────────────────────────────────────────────────
cd ..\frontend
echo.
echo [4/4] Frontend environment...
if not exist ".env" (
  copy ".env.example" ".env" > nul
  echo   Created frontend\.env from example.
  echo   *** Open frontend\.env and fill in:
  echo       VITE_STRIPE_PUBLISHABLE_KEY  (pk_test_... from Stripe dashboard)
) else (
  echo   frontend\.env already exists — skipping.
)

cd ..
echo.
echo ========================================
echo   Setup complete!
echo ========================================
echo.
echo   Next steps:
echo   1. Fill in your API keys in backend\.env and frontend\.env
echo   2. Run:  start_backend.bat   (Terminal 1)
echo   3. Run:  stripe listen --forward-to localhost:8000/checkout/webhook  (Terminal 2)
echo   4. Run:  start_frontend.bat  (Terminal 3)
echo.
echo   Admin panel:  http://localhost:5173/admin/products
echo   Admin login:  admin@ghadishop.dev  /  Admin1234!
echo   API docs:     http://localhost:8000/docs
echo.
pause
