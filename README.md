# YIPIS Punto Helado | Sistema Web de Ventas e Inventario

Proyecto final del curso PROG04695 Desarrollo de Servicios Web I del Instituto Cibertec. El sistema separa la interfaz web de la lógica de negocio: `Yipis.Web` es una aplicación MVC con Razor y Bootstrap que consume por HTTP la API REST `Yipis.Api`, construida con .NET 10, ADO.NET, procedimientos almacenados y SQL Server.

## Requisitos

- .NET SDK 10
- SQL Server Developer, Express o LocalDB con acceso integrado
- Windows, o Linux/macOS con SQL Server accesible

## Instalación

1. Abrir `db/instalar.bat` o ejecutar los scripts en este orden:
   - `db/01_schema.sql`
   - `db/02_seed.sql`
   - `db/04_demo_ventas.sql`
   - `db/sp/*.sql`
2. Ajustar la cadena `ConnectionStrings:YipisDB` en `Yipis.Api/appsettings.json` si el servidor no es `localhost`.
3. Iniciar la API y la web desde la raíz de la solución:

```bat
dotnet run --project Yipis.Api --urls http://localhost:5080
dotnet run --project Yipis.Web --urls http://localhost:5081
```

4. Abrir `http://localhost:5081`.

## Restaurar la demostración

```bat
cd db
03_reset_demo.bat
```

El reset deja 4 categorías, 5 clientes, 12 productos, 5 usuarios y 30 ventas de demostración para que los reportes tengan tres páginas.

## Estructura

- `Yipis.Api`: controladores REST, servicios, repositorios, DTO, JWT y manejo de errores.
- `Yipis.Web`: controladores MVC, vistas Razor, JavaScript con `fetch`, Bootstrap y estilos.
- `db`: esquema, semilla, ventas de demostración, procedimientos almacenados y scripts de instalación.
- `docs`: contrato de API, convenciones, guía de ejecución y plan de pruebas.

## Módulos

- Autenticación con JWT, hash PBKDF2 y perfiles Administrador, Vendedor y Cliente.
- Mantenimientos de productos, categorías, clientes y usuarios.
- Catálogo, carrito, venta transaccional, comprobante e historial de compras.
- Ingreso de inventario, movimientos y alertas de stock bajo.
- Reportes de ventas e inventario con filtros, totales y paginación.

## Pruebas

El detalle está en `docs/PRUEBAS.md`. La compilación de referencia se hizo con:

```bat
dotnet build Yipis.slnx
```

Resultado: 0 advertencias y 0 errores.
