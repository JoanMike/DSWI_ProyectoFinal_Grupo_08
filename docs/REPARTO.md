# Reparto del trabajo

| Integrante | Rama | Módulos | Casos de uso |
|---|---|---|---|
| José Miguel Maldonado | `feat/seguridad-admin` | Base, login, usuarios, categorías, layout e integración | CU01, CU03, CU05 |
| Jeanpierre Delgadillo | `feat/catalogo-inventario` | Productos, catálogo, stock y reporte de inventario | CU02, CU06, CU09, CU11 |
| Gabriela Ramírez | `feat/ventas-clientes` | Clientes, carrito, venta y reporte de ventas | CU04, CU07, CU08, CU10 |

## Archivos compartidos

- `Yipis.slnx`, `.gitignore`, `Program.cs` de ambos proyectos y `appsettings*.json`: José Miguel.
- `DbHelper`, seguridad, middleware, DTOs comunes, `_Layout`, `site.css`, `api.js`, `auth.js` y `ui.js`: José Miguel.
- `carrito.js`: Gabriela.
- Cada módulo tiene sus propios controladores, repositorios, DTOs, vistas, JavaScript y procedimientos.

Si alguien necesita un cambio en un archivo compartido, lo pide en el grupo y José Miguel lo aplica en un commit pequeño.
