@echo off
title Mujer Integral - Tienda Online
cd /d %~dp0
echo.
echo   🌸 MUJER INTEGRAL - TIENDA ONLINE
echo   -----------------------------------
echo   Tienda:  http://localhost:3000
echo   Panel:   http://localhost:3000/admin.html  (clave: mujer1234)
echo.
echo   No cierres esta ventana mientras uses la tienda.
echo.
start "" /min powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000/admin.html'"
node server.js
pause
