using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Productos;

namespace Yipis.Api.Repositories;

public class ProductoRepository : IProductoRepository
{
    private readonly IDbHelper _db;

    public ProductoRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<PagedResult<ProductoDto>> ListarAsync(string? texto, int? idCategoria, int pagina, int tamano)
    {
        var filas = await _db.QueryAsync("usp_Producto_Listar", reader => new
        {
            Producto = MapearProducto(reader),
            TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
        },
            new SqlParameter("@Texto", (object?)texto ?? DBNull.Value),
            new SqlParameter("@IdCategoria", (object?)idCategoria ?? DBNull.Value),
            new SqlParameter("@Pagina", pagina),
            new SqlParameter("@Tamano", tamano));

        return new PagedResult<ProductoDto>
        {
            Items = filas.Select(fila => fila.Producto).ToList(),
            Pagina = pagina,
            Tamano = tamano,
            TotalFilas = filas.Count == 0 ? 0 : filas[0].TotalFilas
        };
    }

    public Task<ProductoDto?> ObtenerAsync(int idProducto)
    {
        return _db.QuerySingleAsync("usp_Producto_Obtener", MapearProducto,
            new SqlParameter("@IdProducto", idProducto));
    }

    public Task<ProductoStockDto?> ObtenerStockAsync(int idProducto)
    {
        return _db.QuerySingleAsync("usp_Producto_Stock", reader => new ProductoStockDto
        {
            IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
            Stock = reader.GetInt32(reader.GetOrdinal("Stock")),
            Estado = reader.GetBoolean(reader.GetOrdinal("Estado"))
        }, new SqlParameter("@IdProducto", idProducto));
    }

    public async Task<int> InsertarAsync(ProductoRequest request)
    {
        return await _db.ScalarAsync<int>("usp_Producto_Insertar",
            new SqlParameter("@IdCategoria", request.IdCategoria),
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Precio", request.Precio),
            new SqlParameter("@Stock", request.Stock),
            new SqlParameter("@StockMinimo", request.StockMinimo));
    }

    public async Task ActualizarAsync(int idProducto, ProductoRequest request)
    {
        await _db.ScalarAsync<int>("usp_Producto_Actualizar",
            new SqlParameter("@IdProducto", idProducto),
            new SqlParameter("@IdCategoria", request.IdCategoria),
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Precio", request.Precio),
            new SqlParameter("@StockMinimo", request.StockMinimo));
    }

    public async Task EliminarAsync(int idProducto)
    {
        await _db.ScalarAsync<int>("usp_Producto_Eliminar",
            new SqlParameter("@IdProducto", idProducto));
    }

    private static ProductoDto MapearProducto(SqlDataReader reader)
    {
        return new ProductoDto
        {
            IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
            IdCategoria = reader.GetInt32(reader.GetOrdinal("IdCategoria")),
            Categoria = reader.GetString(reader.GetOrdinal("Categoria")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Precio = reader.GetDecimal(reader.GetOrdinal("Precio")),
            Stock = reader.GetInt32(reader.GetOrdinal("Stock")),
            StockMinimo = reader.GetInt32(reader.GetOrdinal("StockMinimo")),
            Estado = reader.GetBoolean(reader.GetOrdinal("Estado"))
        };
    }
}
