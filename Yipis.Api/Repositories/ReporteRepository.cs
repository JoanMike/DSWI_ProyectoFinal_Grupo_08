using System.Data;
using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Reportes;

namespace Yipis.Api.Repositories;

public class ReporteRepository : IReporteRepository
{
    private readonly IDbHelper _db;

    public ReporteRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<ReporteVentasResponse> VentasAsync(
        DateTime? desde,
        DateTime? hasta,
        int? idCliente,
        int? idUsuario,
        string? estado,
        int pagina,
        int tamano)
    {
        var paginaNormalizada = pagina < 1 ? 1 : pagina;
        var tamanoNormalizado = tamano < 1 ? 10 : Math.Min(tamano, 50);

        var filas = await _db.QueryAsync(
            "dbo.usp_Reporte_Ventas",
            reader => new
            {
                Item = new ReporteVentaItemDto
                {
                    IdVenta = reader.GetInt32(reader.GetOrdinal("IdVenta")),
                    Fecha = reader.GetDateTime(reader.GetOrdinal("Fecha")),
                    Cliente = reader.GetString(reader.GetOrdinal("Cliente")),
                    Documento = reader.GetString(reader.GetOrdinal("Documento")),
                    RegistradoPor = reader.GetString(reader.GetOrdinal("RegistradoPor")),
                    Items = reader.GetInt32(reader.GetOrdinal("Items")),
                    Total = reader.GetDecimal(reader.GetOrdinal("Total")),
                    Estado = reader.GetString(reader.GetOrdinal("Estado"))
                },
                TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas")),
                TotalVendido = reader.GetDecimal(reader.GetOrdinal("TotalVendido"))
            },
            new SqlParameter("@Desde", SqlDbType.Date) { Value = (object?)desde?.Date ?? DBNull.Value },
            new SqlParameter("@Hasta", SqlDbType.Date) { Value = (object?)hasta?.Date ?? DBNull.Value },
            new SqlParameter("@IdCliente", SqlDbType.Int) { Value = (object?)idCliente ?? DBNull.Value },
            new SqlParameter("@IdUsuario", SqlDbType.Int) { Value = (object?)idUsuario ?? DBNull.Value },
            new SqlParameter("@Estado", SqlDbType.VarChar, 20) { Value = (object?)estado ?? DBNull.Value },
            new SqlParameter("@Pagina", SqlDbType.Int) { Value = paginaNormalizada },
            new SqlParameter("@Tamano", SqlDbType.Int) { Value = tamanoNormalizado });

        var primera = filas.FirstOrDefault();

        return new ReporteVentasResponse
        {
            Items = filas.Select(fila => fila.Item).ToList(),
            Pagina = paginaNormalizada,
            Tamano = tamanoNormalizado,
            TotalFilas = primera?.TotalFilas ?? 0,
            TotalVendido = primera?.TotalVendido ?? 0
        };
    }

    public async Task<PagedResult<InventarioReporteDto>> InventarioAsync(
        int? idCategoria,
        string? texto,
        bool soloStockBajo,
        int pagina,
        int tamano)
    {
        var paginaNormalizada = pagina < 1 ? 1 : pagina;
        var tamanoNormalizado = tamano < 1 ? 10 : Math.Min(tamano, 50);

        var filas = await _db.QueryAsync(
            "dbo.usp_Reporte_Inventario",
            reader => new
            {
                Item = new InventarioReporteDto
                {
                    IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
                    Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
                    Categoria = reader.GetString(reader.GetOrdinal("Categoria")),
                    Precio = reader.GetDecimal(reader.GetOrdinal("Precio")),
                    Stock = reader.GetInt32(reader.GetOrdinal("Stock")),
                    StockMinimo = reader.GetInt32(reader.GetOrdinal("StockMinimo")),
                    BajoStock = reader.GetBoolean(reader.GetOrdinal("BajoStock"))
                },
                TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
            },
            new SqlParameter("@IdCategoria", SqlDbType.Int) { Value = (object?)idCategoria ?? DBNull.Value },
            new SqlParameter("@Texto", SqlDbType.VarChar, 120) { Value = (object?)texto ?? DBNull.Value },
            new SqlParameter("@SoloStockBajo", SqlDbType.Bit) { Value = soloStockBajo },
            new SqlParameter("@Pagina", SqlDbType.Int) { Value = paginaNormalizada },
            new SqlParameter("@Tamano", SqlDbType.Int) { Value = tamanoNormalizado });

        return new PagedResult<InventarioReporteDto>
        {
            Items = filas.Select(fila => fila.Item).ToList(),
            Pagina = paginaNormalizada,
            Tamano = tamanoNormalizado,
            TotalFilas = filas.FirstOrDefault()?.TotalFilas ?? 0
        };
    }
}
