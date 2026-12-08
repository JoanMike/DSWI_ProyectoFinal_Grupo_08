using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Inventario;

namespace Yipis.Api.Repositories;

public class InventarioRepository : IInventarioRepository
{
    private readonly IDbHelper _db;

    public InventarioRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<int> IngresarStockAsync(IngresoStockRequest request, int idUsuario)
    {
        return await _db.ScalarAsync<int>("usp_IngresoStock",
            new SqlParameter("@IdProducto", request.IdProducto),
            new SqlParameter("@IdUsuario", idUsuario),
            new SqlParameter("@Cantidad", request.Cantidad),
            new SqlParameter("@Motivo", (object?)request.Motivo?.Trim() ?? DBNull.Value));
    }

    public Task<List<ProductoStockBajoDto>> ListarAlertasAsync()
    {
        return _db.QueryAsync("usp_Stock_Bajo", reader => new ProductoStockBajoDto
        {
            IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Categoria = reader.GetString(reader.GetOrdinal("Categoria")),
            Stock = reader.GetInt32(reader.GetOrdinal("Stock")),
            StockMinimo = reader.GetInt32(reader.GetOrdinal("StockMinimo"))
        });
    }
}
