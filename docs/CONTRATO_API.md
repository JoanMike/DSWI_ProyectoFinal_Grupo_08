# Contrato de la API Yipis

## Convenciones

- URL base local: `http://localhost:5080`
- Formato: JSON en solicitud y respuesta.
- Nombres JSON en camelCase: `idUsuario`, `idCliente`, `totalFilas`.
- Autenticación: `Authorization: Bearer {token}`.
- Fechas: ISO 8601 para fecha y hora; `YYYY-MM-DD` en filtros de reporte.
- Moneda: decimal en JSON; `S/ 12.50` en la interfaz.
- Paginación: `pagina` empieza en 1, `tamano` por defecto 10 y máximo 50.
- Respuesta paginada: `{ items, pagina, tamano, totalFilas, totalPaginas }`.
- Error: `{ "mensaje": "texto para el usuario" }`.
- Códigos: 200, 201, 204, 400, 401, 403, 404, 409 y 500.

## Implementado

Todos los módulos del contrato están implementados.

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| POST | `/api/auth/login` | Anónimo | `LoginRequest` | `LoginResponse` |
| GET | `/api/auth/perfil` | Autenticado | Ninguna | `UsuarioSesionDto` |

### LoginRequest

```json
{
  "correo": "admin@yipis.pe",
  "clave": "Admin123!"
}
```

### LoginResponse

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expira": "2026-12-07T22:00:00Z",
  "usuario": {
    "idUsuario": 1,
    "nombre": "José Miguel Maldonado García",
    "correo": "admin@yipis.pe",
    "perfil": "Administrador",
    "idCliente": null
  }
}
```

### Errores de login

- 401: correo inexistente o clave incorrecta.
- 403: usuario inactivo.
- 401 sin token en `/api/auth/perfil`: `{ "mensaje": "Debes iniciar sesión." }`.

## Productos y categorías

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/categorias/combo` | Vendedor, Administrador | Ninguna | `CategoriaComboDto[]` |
| GET | `/api/productos` | Vendedor, Administrador | `texto`, `idCategoria`, `pagina`, `tamano` | `PagedResult<ProductoDto>` |
| GET | `/api/productos/{id}` | Vendedor, Administrador | Ninguna | `ProductoDto` |
| GET | `/api/productos/{id}/stock` | Autenticado | Ninguna | `ProductoStockDto` |
| POST | `/api/productos` | Vendedor, Administrador | `ProductoRequest` | 201 `ProductoDto` |
| PUT | `/api/productos/{id}` | Vendedor, Administrador | `ProductoRequest` | `ProductoDto` |
| DELETE | `/api/productos/{id}` | Vendedor, Administrador | Ninguna | 204 |

### ProductoRequest

```json
{
  "idCategoria": 1,
  "nombre": "Helado de fresa",
  "precio": 7.50,
  "stock": 30,
  "stockMinimo": 10
}
```

En la edición no se modifica el stock; se cambia con el ingreso de inventario.

## Clientes

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/clientes` | Vendedor, Administrador | `texto`, `pagina`, `tamano` | `PagedResult<ClienteDto>` |
| GET | `/api/clientes/{id}` | Vendedor, Administrador | Ninguna | `ClienteDto` |
| GET | `/api/clientes/combo` | Vendedor, Administrador | Ninguna | `ClienteComboDto[]` |
| POST | `/api/clientes` | Vendedor, Administrador | `ClienteRequest` | 201 `ClienteDto` |
| PUT | `/api/clientes/{id}` | Vendedor, Administrador | `ClienteRequest` | `ClienteDto` |
| DELETE | `/api/clientes/{id}` | Vendedor, Administrador | Ninguna | 204 o 409 |

### ClienteRequest

```json
{
  "documento": "45678912",
  "nombres": "María López",
  "telefono": "987654321",
  "correo": "maria.lopez@correo.pe"
}
```

El documento debe tener entre 8 y 11 dígitos. El teléfono y el correo son opcionales.

## Categorías

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/categorias` | Administrador | `texto`, `pagina`, `tamano` | `PagedResult<CategoriaDto>` |
| GET | `/api/categorias/{id}` | Administrador | Ninguna | `CategoriaDto` |
| GET | `/api/categorias/combo` | Vendedor, Administrador | Ninguna | `CategoriaComboDto[]` |
| POST | `/api/categorias` | Administrador | `CategoriaRequest` | 201 `CategoriaDto` |
| PUT | `/api/categorias/{id}` | Administrador | `CategoriaRequest` | `CategoriaDto` |
| DELETE | `/api/categorias/{id}` | Administrador | Ninguna | 204 o 409 |

### CategoriaRequest

```json
{
  "nombre": "Helados",
  "estado": true
}
```

No se puede dar de baja una categoría con productos activos.

## Usuarios

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/usuarios` | Administrador | `texto`, `pagina`, `tamano` | `PagedResult<UsuarioDto>` |
| GET | `/api/usuarios/{id}` | Administrador | Ninguna | `UsuarioDto` |
| GET | `/api/usuarios/perfiles` | Administrador | Ninguna | `PerfilDto[]` |
| GET | `/api/usuarios/combo` | Vendedor, Administrador | `perfil` opcional | `UsuarioComboDto[]` |
| POST | `/api/usuarios` | Administrador | `UsuarioRequest` | 201 `UsuarioDto` |
| PUT | `/api/usuarios/{id}` | Administrador | `UsuarioRequest` | `UsuarioDto` |
| DELETE | `/api/usuarios/{id}` | Administrador | Ninguna | 204 o 409 |

### UsuarioRequest

```json
{
  "idPerfil": 2,
  "nombre": "Nuevo Vendedor",
  "correo": "nuevo@yipis.pe",
  "clave": "Clave123!",
  "estado": true
}
```

La clave es obligatoria al crear. En la edición se puede omitir para conservar la actual. El administrador no puede eliminarse a sí mismo, desactivarse ni cambiarse el perfil.

## Catálogo

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/catalogo` | Autenticado | `idCategoria`, `texto`, `pagina`, `tamano` | `PagedResult<CatalogoItemDto>` |
| GET | `/api/catalogo/categorias` | Autenticado | Ninguna | `CategoriaComboDto[]` |

El catálogo solo devuelve productos y categorías activos.

## Ventas

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| POST | `/api/ventas` | Cliente, Vendedor, Administrador | `RegistrarVentaRequest` | 201 `VentaRegistradaDto` |
| GET | `/api/ventas/{id}` | Cliente propietario, Vendedor, Administrador | Ninguna | `VentaDetalleDto` |
| GET | `/api/ventas/mias` | Cliente | `pagina`, `tamano` | `PagedResult<VentaResumenDto>` |

### RegistrarVentaRequest

```json
{
  "idCliente": 2,
  "items": [
    { "idProducto": 1, "cantidad": 2 },
    { "idProducto": 5, "cantidad": 1 }
  ]
}
```

Cuando el rol es Cliente, la API toma el cliente del token e ignora `idCliente`. Cuando el rol es Vendedor o Administrador, `idCliente` es obligatorio. Si falta stock, la venta se revierte y la API responde 409.

## Inventario

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| POST | `/api/inventario/ingreso` | Vendedor, Administrador | `IngresoStockRequest` | `{ stockNuevo }` |
| GET | `/api/inventario/alertas` | Vendedor, Administrador | Ninguna | `ProductoStockBajoDto[]` |

### IngresoStockRequest

```json
{
  "idProducto": 2,
  "cantidad": 10,
  "motivo": "Compra a proveedor"
}
```

El ingreso actualiza el stock y registra un movimiento de tipo Ingreso.

## Reportes

| Método | Ruta | Roles | Solicitud | Respuesta |
|---|---|---|---|---|
| GET | `/api/reportes/ventas` | Vendedor, Administrador | `desde`, `hasta`, `idCliente`, `idUsuario`, `estado`, `pagina`, `tamano` | `ReporteVentasResponse` |
| GET | `/api/reportes/inventario` | Administrador | `idCategoria`, `texto`, `soloStockBajo`, `pagina`, `tamano` | `PagedResult<InventarioReporteDto>` |

### ReporteVentasResponse

```json
{
  "items": [
    {
      "idVenta": 101,
      "fecha": "2026-12-12T18:30:00",
      "cliente": "María López",
      "documento": "45678912",
      "registradoPor": "José Miguel Maldonado",
      "items": 2,
      "total": 23.50,
      "estado": "Registrada"
    }
  ],
  "pagina": 1,
  "tamano": 10,
  "totalFilas": 31,
  "totalPaginas": 4,
  "totalVendido": 742.80
}
```

Los filtros de fecha usan `YYYY-MM-DD`; si `desde` es mayor que `hasta`, la API responde 400. El total vendido se calcula sobre el conjunto filtrado, no sobre la página. El reporte de inventario acepta `soloStockBajo=true` y devuelve `bajoStock` por producto.
