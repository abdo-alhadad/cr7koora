@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title CR7 Koora - Local
cd /d "%~dp0"

echo.
echo  ===============================================
echo   CR7 Koora - local run (server + admin page)
echo  ===============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  [!] Node.js is not installed.
  echo      Install it from https://nodejs.org  ^(LTS^) then run start.cmd again.
  echo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo  Node.js %%v found.
echo.

if not exist "server\.env" (
  echo  [1/5] creating server\.env
  > "server\.env" (
    echo PORT=4000
    echo DATABASE_URL=postgresql://postgres:Abdo123@localhost:5432/cr7koora
    echo CLIENT_ORIGIN=http://localhost:4000
    echo ADMIN_PASSWORD=cr7admin
  )
) else (
  echo  [1/5] server\.env already exists - keeping it
)
echo.

echo  [2/5] installing server packages...
pushd server
call npm install --no-audit --no-fund
if errorlevel 1 goto fail
popd
echo.

echo  [3/5] preparing the database (creates it, tables and seed data)...
pushd server
call node setup-db.mjs
if errorlevel 1 (
  echo.
  echo  [!] Database setup failed. Make sure PostgreSQL is running and that
  echo      the user/password in server\.env are correct.
  popd
  goto fail
)
popd
echo.

echo  [4/5] installing client packages and building the site...
pushd client
call npm install --no-audit --no-fund
if errorlevel 1 goto fail
call npm run build
if errorlevel 1 goto fail
popd
echo.

echo  [5/5] starting the server on http://localhost:4000
echo        admin page: http://localhost:4000/admin
echo        admin password: cr7admin   (change it in server\.env)
echo.
start "" /b cmd /c "timeout /t 4 >nul & start http://localhost:4000/admin"
pushd server
call node src/index.js
popd
goto end

:fail
echo.
echo  [!] Something failed above. Read the message, fix it, and run start.cmd again.
echo.
pause
exit /b 1

:end
echo.
echo  Server stopped.
pause
