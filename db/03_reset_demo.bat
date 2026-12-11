@echo off
setlocal
set SERVIDOR=localhost

sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\03_reset_demo.sql"
if errorlevel 1 goto error

sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\02_seed.sql"
if errorlevel 1 goto error

sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\04_demo_ventas.sql"
if errorlevel 1 goto error

echo Datos de demostracion restaurados.
exit /b 0

:error
echo Error al restaurar los datos.
exit /b 1
