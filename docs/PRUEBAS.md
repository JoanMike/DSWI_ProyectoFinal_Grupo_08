# Plan de pruebas

## Autenticación

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| A01 | Login de administrador | `admin@yipis.pe` / `Admin123!` | 200 con token y perfil Administrador | 200, token y perfil correctos | API y navegador | José Miguel |
| A02 | Login con clave incorrecta | `admin@yipis.pe` / `mala` | 401 con mensaje | 401, "Correo o clave incorrectos." | API y navegador | José Miguel |
| A03 | Login de usuario inactivo | `inactivo@yipis.pe` / `Inactivo123!` | 403 con mensaje | 403, "El usuario está inactivo." | API | José Miguel |
| A04 | Perfil sin token | GET `/api/auth/perfil` | 401 con mensaje | 401, "Debes iniciar sesión." | API | José Miguel |
| A05 | Perfil con token | Token de administrador | 200 con datos del usuario | 200, datos correctos | API | José Miguel |
| A06 | Login de vendedor | `vendedor@yipis.pe` / `Vendedor123!` | 200, perfil Vendedor | 200, perfil correcto | API | José Miguel |
| A07 | Login de cliente | `cliente@yipis.pe` / `Cliente123!` | 200, perfil Cliente con `idCliente` | 200, `idCliente` 1 | API y navegador | José Miguel |
| A08 | Cierre de sesión | Botón Salir | Limpia el token y vuelve al login | Token eliminado y redirección al login | Navegador | José Miguel |
| A09 | Página interna sin sesión | Abrir `/Home/Index` sin token | Redirige al login | Redirección al login | Navegador | José Miguel |
| A10 | CORS | Preflight desde `http://localhost:5081` | 204 con cabecera de origen | 204 con `Access-Control-Allow-Origin` | API | José Miguel |
| A11 | Datos inválidos en login | Correo inválido o campos vacíos | 400 con mensaje de validación | 400, mensaje de validación | API | José Miguel |

## Productos

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| P01 | Listar productos | GET `/api/productos?pagina=1&tamano=10` | 200, hasta 10 ítems y `totalFilas` | 200, 10 ítems, `totalFilas` 12 y 2 páginas | API | Jeanpierre |
| P02 | Producto con precio negativo | POST `/api/productos` con `precio` -1 | 400 con mensaje | 400, "El precio debe ser mayor o igual a 0." | API | Jeanpierre |
| P03 | Baja de producto | DELETE `/api/productos/{id}` | 204 y `Estado` 0 | 204 y la consulta posterior responde 404 | API | Jeanpierre |
| P04 | Alta de producto | POST `/api/productos` con datos válidos | 201 con el producto creado | 201, producto con `estado` true | API | Jeanpierre |
| P05 | Edición de producto | PUT `/api/productos/{id}` | 200 con datos actualizados, sin cambiar el stock | 200, nombre y categoría actualizados, stock 20 sin cambio | API | Jeanpierre |
| P06 | Producto inexistente | GET `/api/productos/9999` | 404 con mensaje | 404, "El producto no existe." | API | Jeanpierre |
| P07 | Cliente en productos | GET `/api/productos` con token de Cliente | 403 | 403, "No tienes permiso para esta operación." | API | Jeanpierre |
| P08 | Filtro y paginación | Texto, categoría y página 2 en la tabla | La tabla se actualiza sin recargar | 10 filas, filtro "fresa" con 2 filas, combo con 5 opciones y página 2 con 2 filas | Navegador | Jeanpierre |
| P09 | Combo de categorías | GET `/api/categorias/combo` con token | 200 con las categorías activas | 200 con 4 categorías | API y navegador | José Miguel |
| P10 | Categoría inexistente | POST `/api/productos` con `idCategoria` 999 | 409 con mensaje | 409, "La categoría no existe o está inactiva." | API | Jeanpierre |

## Próximos módulos

Las pruebas de clientes, carrito, venta, inventario y reportes se agregan cuando cada integrante implemente su módulo.
