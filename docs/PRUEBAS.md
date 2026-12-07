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

## Próximos módulos

Las pruebas de productos, clientes, carrito, venta, inventario y reportes se agregan cuando cada integrante implemente su módulo.
