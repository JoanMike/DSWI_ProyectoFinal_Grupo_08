# Convenciones del proyecto Yipis

## Estructura

- `Yipis.Api`: Web API, controladores, repositorios, DTOs, acceso a datos y seguridad.
- `Yipis.Web`: MVC con Razor, vistas, CSS y JavaScript.
- `db`: esquema, semilla, reinicio de demo y procedimientos almacenados.
- `docs`: contrato, pruebas, guía de ejecución y reparto.

## C#

- Clases, métodos y propiedades en PascalCase.
- Variables y parámetros en camelCase.
- Campos privados con guion bajo: `_usuarioRepository`.
- Métodos asíncronos con sufijo `Async`.
- Controladores delgados: validan y delegan en el repositorio.
- Repositorios con interfaz e implementación en archivos separados.
- DTOs de entrada `XxxRequest`, de salida `XxxDto` y paginados `PagedResult<T>`.
- Sin comentarios en el código.

## SQL

- Tablas y columnas en PascalCase.
- Procedimientos `usp_Entidad_Accion`.
- `CREATE OR ALTER PROCEDURE`, `SET NOCOUNT ON` y parámetros en PascalCase.
- Columnas explícitas, sin `SELECT *`.
- Errores de negocio con `THROW` entre 50001 y 50005.
- Sin SQL dinámico.

## JavaScript

- Un archivo por módulo, con un objeto global: `Productos.init()`, `Carrito.agregar()`.
- Llamadas con `Api.get`, `Api.post`, `Api.put` y `Api.del`.
- Eventos con `addEventListener`, sin `onclick` en el HTML.
- Mensajes con `UI.toast` y confirmaciones con `UI.confirmar`.
- Sin estilos en línea.

## Razor y Bootstrap

- `_Layout.cshtml` con navbar, menú por perfil, pie y sección de scripts.
- Vistas con `container`, `row`, `col`, `card`, `table` y `modal` de Bootstrap 5.
- Etiquetas en español y validación en JavaScript.
- Sin lógica de negocio en la vista.
- Sin estilos en línea; se usa `site.css` y el CSS del módulo.

## Git

- Una rama por integrante: `feat/seguridad-admin`, `feat/catalogo-inventario`, `feat/ventas-clientes`.
- Pull request a `main`; no se hace push directo a `main`.
- Mensajes de commit con el módulo como prefijo: `productos: crud con sp`.
- Archivos compartidos solo los modifica su dueño.
- No se suben `bin`, `obj`, `.vs`, `appsettings.Development.json` ni secretos.
