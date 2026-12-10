using System.Data;
using System.Text.Json;
using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Ventas;

namespace Yipis.Api.Repositories;

public class VentaRepository : IVentaRepository
{
    private readonly IDbHelper _db;

    public VentaRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<VentaRegistradaDto> RegistrarAsync(int idCliente, int idUsuario, List<VentaItemRequest> items)
    {
        var itemsJson = JsonSerializer.Serialize(
            items.Select(i => new { idProducto = i.IdProducto, cantidad = i.Cantidad }));

        var registrada = await _db.QuerySingleAsync(
            "dbo.usp_RegistrarVenta",
            reader => new VentaRegistradaDto
            {
                IdVenta = reader.GetInt32(reader.GetOrdinal("IdVenta")),
                Fecha = reader.GetDateTime(reader.GetOrdinal("Fecha")),
                Total = reader.GetDecimal(reader.GetOrdinal("Total")),
                Estado = reader.GetString(reader.GetOrdinal("Estado"))
            },
            new SqlParameter("@IdCliente", SqlDbType.Int) { Value = idCliente },
            new SqlParameter("@IdUsuario", SqlDbType.Int) { Value = idUsuario },
            new SqlParameter("@Items", SqlDbType.NVarChar, -1) { Value = itemsJson });

        if (registrada is null)
        {
            throw new InvalidOperationException("No se obtuvo respuesta al registrar la venta.");
        }

        return registrada;
    }

    public async Task<VentaDetalleDto?> ObtenerPorIdAsync(int idVenta)
    {
        var filas = await _db.QueryAsync(
            "dbo.usp_Venta_Obtener",
            reader => new
            {
                IdVenta = reader.GetInt32(reader.GetOrdinal("IdVenta")),
                IdCliente = reader.GetInt32(reader.GetOrdinal("IdCliente")),
                Documento = reader.GetString(reader.GetOrdinal("Documento")),
                Cliente = reader.GetString(reader.GetOrdinal("Cliente")),
                IdUsuario = reader.GetInt32(reader.GetOrdinal("IdUsuario")),
                Usuario = reader.GetString(reader.GetOrdinal("Usuario")),
                Fecha = reader.GetDateTime(reader.GetOrdinal("Fecha")),
                Total = reader.GetDecimal(reader.GetOrdinal("Total")),
                Estado = reader.GetString(reader.GetOrdinal("Estado")),
                IdDetalle = reader.GetInt32(reader.GetOrdinal("IdDetalle")),
                IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
                Producto = reader.GetString(reader.GetOrdinal("Producto")),
                Cantidad = reader.GetInt32(reader.GetOrdinal("Cantidad")),
                PrecioUnitario = reader.GetDecimal(reader.GetOrdinal("PrecioUnitario")),
                Subtotal = reader.GetDecimal(reader.GetOrdinal("Subtotal"))
            },
            new SqlParameter("@IdVenta", SqlDbType.Int) { Value = idVenta });

        var primera = filas.FirstOrDefault();
        if (primera is null)
        {
            return null;
        }

        return new VentaDetalleDto
        {
            IdVenta = primera.IdVenta,
            IdCliente = primera.IdCliente,
            Cliente = primera.Cliente,
            IdUsuario = primera.IdUsuario,
            Usuario = primera.Usuario,
            Fecha = primera.Fecha,
            Total = primera.Total,
            Estado = primera.Estado,
            Items = filas.Select(f => new VentaDetalleItemDto
            {
                IdDetalle = f.IdDetalle,
                IdProducto = f.IdProducto,
                Producto = f.Producto,
                Cantidad = f.Cantidad,
                PrecioUnitario = f.PrecioUnitario,
                Subtotal = f.Subtotal
            }).ToList()
        };
    }

    public async Task<PagedResult<VentaResumenDto>> ListarMisComprasAsync(int idCliente, int pagina, int tamano)
    {
        var paginaNormalizada = pagina < 1 ? 1 : pagina;
        var tamanoNormalizado = tamano < 1 ? 10 : Math.Min(tamano, 50);

        var totalFilas = 0;

        var items = await _db.QueryAsync(
            "dbo.usp_Venta_MisCompras",
            reader =>
            {
                if (totalFilas == 0)
                {
                    totalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"));
                }

                return new VentaResumenDto
                {
                    IdVenta = reader.GetInt32(reader.GetOrdinal("IdVenta")),
                    IdCliente = reader.GetInt32(reader.GetOrdinal("IdCliente")),
                    Cliente = reader.GetString(reader.GetOrdinal("Cliente")),
                    Usuario = reader.GetString(reader.GetOrdinal("RegistradoPor")),
                    Fecha = reader.GetDateTime(reader.GetOrdinal("Fecha")),
                    Total = reader.GetDecimal(reader.GetOrdinal("Total")),
                    Estado = reader.GetString(reader.GetOrdinal("Estado"))
                };
            },
            new SqlParameter("@IdCliente", SqlDbType.Int) { Value = idCliente },
            new SqlParameter("@Pagina", SqlDbType.Int) { Value = paginaNormalizada },
            new SqlParameter("@Tamano", SqlDbType.Int) { Value = tamanoNormalizado });

        var totalPaginas = totalFilas == 0 ? 0 : (int)Math.Ceiling((double)totalFilas / tamanoNormalizado);

        return new PagedResult<VentaResumenDto>
        {
            Items = items,
            Pagina = paginaNormalizada,
            Tamano = tamanoNormalizado,
            TotalFilas = totalFilas
            
        };
    }
}
