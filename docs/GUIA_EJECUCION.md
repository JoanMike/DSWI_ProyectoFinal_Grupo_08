# Guía de ejecución

## Requisitos

- .NET 10 SDK o superior con el targeting pack de .NET 10.
- SQL Server 2019 o superior, instancia local con autenticación de Windows.
- `sqlcmd` disponible en el PATH.

## Base de datos

1. Abrir una consola en la carpeta `db`.
2. Ejecutar `instalar.bat`.
3. Verificar con `sqlcmd -S localhost -E -d YipisDB -i verificacion.sql`.

Si la instancia es nombrada, cambiar `set SERVIDOR=localhost` por `set SERVIDOR=localhost\SQLEXPRESS` en `instalar.bat` y en `03_reset_demo.bat`.

Para restaurar los datos de demostración:

```bat
cd db
03_reset_demo.bat
```

El reset deja 5 clientes, 12 productos y 30 ventas de demostración para que los reportes tengan varias páginas.

## Configuración local

Cada integrante puede copiar `appsettings.Development.example.json` a `appsettings.Development.json` en `Yipis.Api` y en `Yipis.Web` si necesita cambiar la cadena de conexión o la URL del API. Ese archivo no se sube al repositorio.

## Ejecutar

En dos terminales, desde la raíz del repositorio:

```bash
dotnet run --project Yipis.Api
```

```bash
dotnet run --project Yipis.Web
```

Abrir `http://localhost:5081`.

- API: `http://localhost:5080`
- Web: `http://localhost:5081`
- Catálogo: `http://localhost:5081/Catalogo/Index`
- Inventario: `http://localhost:5081/Inventario/Index`
- Reporte de ventas: `http://localhost:5081/Reportes/Ventas`
- Reporte de inventario: `http://localhost:5081/Reportes/Inventario`

## Usuarios de demostración

| Perfil | Correo | Clave |
|---|---|---|
| Administrador | `admin@yipis.pe` | `Admin123!` |
| Vendedor | `vendedor@yipis.pe` | `Vendedor123!` |
| Vendedor | `vendedor2@yipis.pe` | `Vendedor123!` |
| Cliente | `cliente@yipis.pe` | `Cliente123!` |
| Inactivo | `inactivo@yipis.pe` | `Inactivo123!` |

El usuario inactivo sirve para comprobar el 403. Las claves son solo para la demostración.

## Problemas comunes

- **Login falla con error de base de datos:** verificar que `YipisDB` exista y que la cadena de conexión apunte a la instancia correcta.
- **Error de CORS:** la API solo acepta `http://localhost:5081` y `https://localhost:7081`.
- **Puerto ocupado:** cambiar el puerto en `launchSettings.json` y actualizar `ApiBaseUrl` y `Cors:Origenes`.
- **Token vencido:** volver a iniciar sesión; el token dura 60 minutos.
