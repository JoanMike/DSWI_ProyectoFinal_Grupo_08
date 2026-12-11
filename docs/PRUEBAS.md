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
| P11 | Validación del formulario | Guardar "Nuevo producto" sin nombre | Mensaje de error y no guarda | "El nombre es obligatorio." y no se creó ningún producto | Navegador | Jeanpierre |
| P12 | Alta, edición y baja en la vista | Crear "Chispas de chocolate", cambiar el precio a 3.50 y eliminarlo | La tabla se actualiza sin recargar y el stock no se edita | 4 filas en Toppings tras crear, "Producto actualizado." con el stock deshabilitado ("Se modifica desde Ingreso de stock") y 3 filas tras eliminar | Navegador | Jeanpierre |
| P13 | Tabla de productos en móvil | Pantalla de 390 px de ancho | Botones Editar y Eliminar visibles sin desplazar la tabla | Columna Mínimo oculta, botones apilados y stock bajo resaltado en amarillo | Navegador | Jeanpierre |

## Clientes

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| C01 | Listar clientes | GET `/api/clientes?pagina=1&tamano=3` | 200 con 3 ítems y total 5 | 200, 3 ítems, `totalFilas` 5 y 2 páginas | API | Gabriela |
| C02 | Combo de clientes | GET `/api/clientes/combo` | 200 con los clientes | 200 con 5 clientes | API | Gabriela |
| C03 | Obtener cliente | GET `/api/clientes/1` | 200 con el cliente | 200, María López / 45678912 | API | Gabriela |
| C04 | Crear cliente | POST `/api/clientes` con datos válidos | 201 con el cliente | 201, cliente con id | API y navegador | Gabriela |
| C05 | Documento duplicado | POST con un documento existente | 409 con mensaje | 409, "El documento ya está registrado." | API | Gabriela |
| C06 | Editar cliente | PUT `/api/clientes/{id}` | 200 con datos actualizados | 200, nombres y correo actualizados | API y navegador | Gabriela |
| C07 | Documento duplicado al editar | PUT con el documento de otro cliente | 409 con mensaje | 409, "El documento ya está registrado." | API | Gabriela |
| C08 | Eliminar cliente sin ventas | DELETE `/api/clientes/{id}` | 204 y luego 404 | 204 y la consulta posterior responde 404 | API | Gabriela |
| C09 | Eliminar cliente con ventas | DELETE de un cliente con venta | 409 con mensaje | 409, "No se puede eliminar un cliente con ventas registradas." | API | Gabriela |
| C10 | Cliente en mantenimiento | GET `/api/clientes` con token de Cliente | 403 | 403, "No tienes permiso para esta operación." | API | Gabriela |
| C11 | Documento inválido | POST con documento de 3 dígitos | 400 con mensaje | 400, "El documento debe tener entre 8 y 11 dígitos." | API | Gabriela |
| C12 | Sin token | GET `/api/clientes` | 401 con mensaje | 401, "Debes iniciar sesión." | API | Gabriela |
| C13 | Alta, edición y baja en la vista | Formulario de clientes | La tabla se actualiza sin recargar | 6 filas tras crear, nombre editado y 5 filas tras eliminar | Navegador | Gabriela |

## Categorías

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| CAT01 | Listar categorías | GET `/api/categorias?pagina=1&tamano=2` con admin | 200 con 2 ítems y total 4 | 200, 2 ítems, `totalFilas` 4 y 2 páginas | API | José Miguel |
| CAT02 | Combo de categorías | GET `/api/categorias/combo` con vendedor | 200 con las categorías activas | 200 con 4 categorías | API y navegador | José Miguel |
| CAT03 | Vendedor en mantenimiento | GET `/api/categorias` con vendedor | 403 | 403, "No tienes permiso para esta operación." | API | José Miguel |
| CAT04 | Crear categoría | POST con nombre nuevo | 201 con la categoría | 201, categoría con id | API y navegador | José Miguel |
| CAT05 | Nombre duplicado | POST con un nombre existente | 409 | 409, "La categoría ya está registrada." | API | José Miguel |
| CAT06 | Editar categoría | PUT con nombre y estado | 200 con datos actualizados | 200, nombre y estado actualizados | API y navegador | José Miguel |
| CAT07 | Nombre duplicado al editar | PUT con el nombre de otra categoría | 409 | 409, "La categoría ya está registrada." | API | José Miguel |
| CAT08 | Categoría con productos activos | DELETE de una categoría con productos | 409 | 409, "No se puede eliminar una categoría con productos activos." | API | José Miguel |
| CAT09 | Baja de categoría sin productos | DELETE de una categoría de prueba | 204 y estado inactivo | 204, `estado` false y combo con 4 categorías | API | José Miguel |
| CAT10 | Alta, edición y baja en la vista | Formulario de categorías | La tabla se actualiza sin recargar | 5 filas tras crear, nombre editado y estado inactivo tras eliminar | Navegador | José Miguel |
| CAT11 | Desactivar categoría con productos | PUT con `estado` false | 409 | 409, "No se puede desactivar una categoría con productos activos." | API | José Miguel |

## Usuarios

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| USR01 | Listar usuarios | GET `/api/usuarios?pagina=1&tamano=10` con admin | 200 con 5 usuarios | 200, 5 usuarios y 1 página | API | José Miguel |
| USR02 | Listar perfiles | GET `/api/usuarios/perfiles` | 200 con 3 perfiles | 200, Cliente, Vendedor y Administrador | API y navegador | José Miguel |
| USR03 | Combo de usuarios | GET `/api/usuarios/combo` con vendedor | 200 con los usuarios activos | 200 con 4 usuarios activos | API | José Miguel |
| USR04 | Combo filtrado | GET `/api/usuarios/combo?perfil=Vendedor` | 200 con los vendedores | 200 con 2 vendedores | API | José Miguel |
| USR05 | Permisos del combo | GET `/api/usuarios` con vendedor y combo con cliente | 403 | 403 en ambas llamadas | API | José Miguel |
| USR06 | Crear usuario y login | POST con perfil Vendedor y clave | 201 y login 200 | 201, login 200 con perfil Vendedor | API | José Miguel |
| USR07 | Correo duplicado | POST con un correo existente | 409 | 409, "El correo ya está registrado." | API | José Miguel |
| USR08 | Crear sin clave | POST sin `clave` | 400 | 400, "La clave es obligatoria." | API | José Miguel |
| USR09 | Editar usuario y clave | PUT con nombre, correo y clave nueva | 200 y login con la clave nueva | 200, login 200 con perfil Vendedor | API | José Miguel |
| USR10 | Correo duplicado al editar | PUT con el correo de otro usuario | 409 | 409, "El correo ya está registrado." | API | José Miguel |
| USR11 | Cambiar el propio perfil | PUT del admin con otro `idPerfil` | 409 | 409, "No puedes cambiarte el perfil." | API | José Miguel |
| USR12 | Desactivar el propio usuario | PUT del admin con `estado` false | 409 | 409, "No puedes desactivar tu propio usuario." | API | José Miguel |
| USR13 | Eliminar el propio usuario | DELETE del admin | 409 | 409, "No puedes eliminar tu propio usuario." | API | José Miguel |
| USR14 | Baja de usuario | DELETE de un usuario de prueba | 204 y login 403 | 204, login 403 "El usuario está inactivo." y combo con 4 activos | API | José Miguel |
| USR15 | Protección en la vista | Editar el usuario propio | Perfil y estado deshabilitados | Selector y casilla deshabilitados, aviso visible y sin botón Eliminar | Navegador | José Miguel |
| USR16 | Alta, edición y baja en la vista | Formulario de usuarios | La tabla se actualiza sin recargar | 6 filas tras crear, nombre editado y estado inactivo tras eliminar | Navegador | José Miguel |

## Seguridad y errores

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| S01 | Sin token | GET `/api/categorias` y `/api/usuarios` | 401 con JSON | 401, "Debes iniciar sesión." | API | José Miguel |
| S02 | Perfil sin permiso | Vendedor en categorías o clientes; cliente en usuarios | 403 con JSON | 403, "No tienes permiso para esta operación." | API y navegador | José Miguel |
| S03 | Conflictos | Duplicados, categoría con productos y acciones sobre el propio usuario | 409 | 409 con mensaje específico | API | José Miguel |
| S04 | CORS | Preflight desde `http://localhost:5081` | 204 con origen permitido | 204 con `Access-Control-Allow-Origin` | API | José Miguel |
| S05 | Validación | Documento inválido, perfil inexistente o datos incompletos | 400 con mensaje | 400 con mensaje de validación | API | José Miguel |

## Venta transaccional

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| V01 | Venta con dos ítems | Producto 1 x 2 y producto 5 x 1 | Venta registrada, detalle y movimientos | Venta 1, total S/ 20.50, 2 detalles, 2 movimientos y stock descontado; se revirtió con una transacción externa | SQL | Gabriela |
| V02 | Stock insuficiente | Producto 1 x 9999 | Error 50001 y sin cambios | 50001, stock disponible 40, stock sin cambios | SQL | Gabriela |
| V03 | Carrito vacío | `[]` | Error 50005 | 50005, "El carrito no contiene productos." | SQL | Gabriela |
| V04 | JSON inválido | `no-es-json` | Error 50005 | 50005, "El detalle de la venta no es válido." | SQL | Gabriela |
| V05 | Cliente inexistente | `@IdCliente` 99999 | Error 50005 | 50005, "El cliente no existe." | SQL | Gabriela |
| V06 | Producto inexistente | `idProducto` 99999 | Error 50005 | 50005, "Uno o más productos no existen." | SQL | Gabriela |
| V07 | Producto inactivo | Producto con `Estado` 0 | Error 50001 | 50001, producto no disponible | SQL | Gabriela |
| V08 | Rollback completo | Después de las pruebas | Sin ventas ni movimientos nuevos | 30 ventas, 48 detalles y 48 movimientos de demostración; sin venta nueva por la prueba | SQL | Gabriela |

| V09 | Venta de cliente por API | Cliente envía solo `items`, sin `idCliente` | 201 con la venta del cliente del token | 201, venta 4, `idCliente` 1 y total S/ 7.50 | API | José Miguel |
| V10 | Cliente intenta otro cliente | Cliente envía `idCliente` 2 | Se ignora el cuerpo y se usa el cliente del token | 201, venta 7, `idCliente` 1 | API | José Miguel |
| V11 | Venta de vendedor a cliente | Vendedor envía `idCliente` 2 | 201 y comprobante visible para el vendedor | 201, venta 5, cliente Carlos Pérez y consulta 200 | API | José Miguel |
| V12 | Cliente consulta venta ajena | Cliente 1 consulta la venta 5 del cliente 2 | 403 | 403, "No tienes permiso para esta operación." | API | José Miguel |
| V13 | Venta sin stock suficiente | Producto 2 con cantidad 99999 | 409 y sin cambios | 409, stock disponible 18 y sin venta nueva | API | José Miguel |
| V14 | Carrito vacío por API | `items: []` | 400 | 400, "El carrito no contiene productos." | API | José Miguel |
| V15 | Producto inexistente por API | `idProducto` 9999 | 400 | 400, "Uno o más productos no existen." | API | José Miguel |
| V16 | Compra desde el navegador | Cliente agrega un producto y confirma | Venta creada y comprobante con nombres y total | Venta 6, Agua mineral, María López y total S/ 3.00 | Navegador | José Miguel |
| V17 | Historial de compras | Cliente abre Mis compras | Lista sus ventas con paginación | 2 compras, "Mostrando 2 de 2" y página 1 de 1 | Navegador | José Miguel |

## Catálogo

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| K01 | Listar catálogo | GET `/api/catalogo?pagina=1&tamano=8` con cliente | 200, hasta 8 ítems y `totalFilas` | 200, 8 ítems, 12 en total y 2 páginas | API y navegador | Jeanpierre |
| K02 | Catálogo sin token | GET `/api/catalogo` | 401 | 401, "Debes iniciar sesión." | API | Jeanpierre |
| K03 | Filtro por categoría | `idCategoria=1` | 200, solo productos de esa categoría | 200 con 4 productos de Helados | API | Jeanpierre |
| K04 | Búsqueda por texto | `texto=fresa` | 200, solo coincidencias | 200 con 2 productos y 2 tarjetas en el navegador | API y navegador | Jeanpierre |
| K05 | Producto dado de baja | Producto con `Estado` 0 | No aparece en el catálogo | 0 resultados tras dar de baja el producto de prueba | API | Jeanpierre |
| K06 | Categorías para cliente | GET `/api/catalogo/categorias` con token de Cliente | 200 con categorías activas | 200 con 4 categorías | API | Jeanpierre |
| K07 | Stock de un producto | GET `/api/productos/1/stock` con token de Cliente | 200 con `stock` y `estado` | 200, stock y estado del producto | API | Jeanpierre |
| K08 | Filtro por categoría en la vista | Categoría Toppings con un producto dado de baja | Solo tarjetas activas de esa categoría, sin recargar | 3 tarjetas, "Mostrando 1 a 3 de 3 productos" y sin el producto dado de baja | Navegador | Jeanpierre |
| K09 | Catálogo y carrito en móvil | Agregar un producto desde la pantalla de 390 px | Una tarjeta por fila y el carrito suma el producto | Botón flotante de "Carrito (0)" a "Carrito (1)" | Navegador | Jeanpierre |

## Inventario

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| I01 | Ingreso de stock | POST `/api/inventario/ingreso` con cantidad 10 y motivo | 200 con `stockNuevo` y un movimiento de tipo Ingreso | 200, `stockNuevo` 18 y movimiento de Ingreso con 10 unidades | API y base de datos | Jeanpierre |
| I02 | Cantidad inválida | Cantidad 0 o negativa | 400 con mensaje | 400, "La cantidad debe estar entre 1 y 100000." | API | Jeanpierre |
| I03 | Producto inexistente | `idProducto` 9999 | 404 con mensaje | 404, "El producto no existe." | API | Jeanpierre |
| I04 | Cliente en inventario | POST con token de Cliente | 403 | 403, "No tienes permiso para esta operación." | API | Jeanpierre |
| I05 | Alertas de stock bajo | GET `/api/inventario/alertas` | 200, solo productos con `Stock` menor o igual al mínimo | 200 con 3 alertas iniciales | API y navegador | Jeanpierre |
| I06 | Alerta desaparece tras reponer | Ingreso que supera el mínimo | El producto sale de las alertas | Las alertas pasaron de 3 a 2 tras el ingreso | API y navegador | Jeanpierre |
| I07 | Movimiento registrado | Consulta a `MovimientoInventario` después del ingreso | Fila nueva con producto, usuario, tipo y cantidad | Movimiento de Ingreso con producto 2, cantidad 10 y motivo de prueba; otro ingreso de 5 desde la interfaz | Base de datos y navegador | Jeanpierre |
| I08 | Validación del ingreso en la vista | Cantidad 0 en el formulario | Mensaje de error y sin ingreso | "La cantidad debe ser un entero entre 1 y 100000." y el stock no cambió | Navegador | Jeanpierre |
| I09 | Ingreso desde la vista | Gaseosa, cantidad 10 y motivo "Compra a proveedor" | Mensaje con el stock nuevo y la alerta desaparece | "Ingreso registrado. Stock nuevo: 27", Gaseosa salió de las alertas y el catálogo muestra 27 | Navegador | Jeanpierre |
| I10 | Botón Reponer | Reponer en la alerta de Paleta de maracuyá | Producto seleccionado en el formulario y cursor en Cantidad | "Paleta de maracuyá (stock: 8)" seleccionada y cursor en Cantidad | Navegador | Jeanpierre |

## Reportes

| ID | Caso | Datos | Resultado esperado | Resultado obtenido | Evidencia | Responsable |
|---|---|---|---|---|---|---|
| R01 | Reporte de ventas | GET `/api/reportes/ventas` con admin | 200 con ítems, total de filas y total vendido | 200, ventas con cliente, documento, ítems y `totalVendido` | API | José Miguel |
| R02 | Paginación del reporte | `pagina=2&tamano=1` | Página distinta y mismo total de filas | 200, una fila distinta y el mismo total | API | José Miguel |
| R03 | Filtro por cliente y usuario | `idCliente=1` e `idUsuario=4` | Solo las ventas del filtro | 200, ventas de María López | API | José Miguel |
| R04 | Fechas invertidas | `desde=2026-12-10&hasta=2026-12-01` | 400 | 400, "La fecha 'desde' no puede ser mayor que 'hasta'." | API | José Miguel |
| R05 | Estado inválido | `estado=Invalida` | 400 | 400, "El estado debe ser Registrada o Anulada." | API | José Miguel |
| R06 | Permisos de reportes | Cliente en ventas y vendedor en inventario | 403 | 403 en ambas llamadas | API | José Miguel |
| R07 | Reporte de inventario | GET `/api/reportes/inventario` con admin | 200 con productos y paginación | 10 productos de 12, página 2 disponible | API y navegador | José Miguel |
| R08 | Reporte de inventario bajo | `soloStockBajo=true` | Solo productos con `Stock <= StockMinimo` | 2 productos, ambos con insignia "Stock bajo" | API y navegador | José Miguel |
| R09 | Reporte de ventas en la vista | Vendedor abre Reportes > Ventas con datos de prueba | Tabla, filtros, total vendido y paginación | 4 ventas, total S/ 21.00, combos de clientes y usuarios | Navegador | José Miguel |
| R10 | Reporte de inventario en la vista | Admin abre Reportes > Inventario | Tabla, filtros y paginación | 10 productos de 12, filtro de stock bajo con 2 y limpieza con 10 | Navegador | José Miguel |
| R11 | Revisión del reporte de inventario | Helados con "fresa", solo categoría, página 2 y Limpiar | Filtros combinados, paginación y limpieza correctos | 1 producto (Helado de fresa), 4 de Helados, página 2 con "11 a 12 de 12" y Siguiente deshabilitado, y Limpiar vuelve a 10 de 12 | Navegador | Jeanpierre |
| R12 | Datos de demostración | Ejecutar `03_reset_demo.bat` y consultar ventas | 30 ventas y reporte con 3 páginas | 30 ventas, 48 detalles, total S/ 284.00 y 3 páginas de 10 | API y base de datos | José Miguel |

## Cierre

Las pruebas anteriores cubren los módulos implementados. La base se restaura con `db/03_reset_demo.bat` antes de la demostración y deja 30 ventas de demostración para que los reportes tengan varias páginas.
