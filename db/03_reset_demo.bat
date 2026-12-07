@echo off
setlocal
set SERVIDOR=localhost

sqlcmd -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\03_reset_demo.sql"
if errorlevel 1 goto error

sqlcmd -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\02_seed.sql"
if errorlevel 1 goto error

echo Datos de demostracion restaurados.
exit /b 0

:error
echo Error al restaurar los datos.
exit /b 1
