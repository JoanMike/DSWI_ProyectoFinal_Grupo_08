@echo off
setlocal
set SERVIDOR=localhost

sqlcmd -I -S %SERVIDOR% -E -b -f 65001 -i "%~dp0\01_schema.sql"
if errorlevel 1 goto error

sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\02_seed.sql"
if errorlevel 1 goto error

sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%~dp0\04_demo_ventas.sql"
if errorlevel 1 goto error

for %%f in ("%~dp0\sp\*.sql") do (
    sqlcmd -I -S %SERVIDOR% -E -b -d YipisDB -f 65001 -i "%%~ff"
    if errorlevel 1 goto error
)

echo Instalacion completada.
exit /b 0

:error
echo Error en la instalacion.
exit /b 1
