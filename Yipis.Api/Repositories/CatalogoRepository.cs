using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Catalogo;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public class CatalogoRepository : ICatalogoRepository
{
    private readonly IDbHelper _db;

    public CatalogoRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<PagedResult<CatalogoItemDto>> ListarAsync(int? idCategoria, string? texto, int pagina, int tamano)
    {
        var filas = await _db.QueryAsync("usp_Catalogo_Listar", reader => new
        {
            Item = new CatalogoItemDto
            {
                IdProducto = reader.GetInt32(reader.GetOrdinal("IdProducto")),
                IdCategoria = reader.GetInt32(reader.GetOrdinal("IdCategoria")),
                Categoria = reader.GetString(reader.GetOrdinal("Categoria")),
                Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
                Precio = reader.GetDecimal(reader.GetOrdinal("Precio")),
                Stock = reader.GetInt32(reader.GetOrdinal("Stock"))
            },
            TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
        },
            new SqlParameter("@IdCategoria", (object?)idCategoria ?? DBNull.Value),
            new SqlParameter("@Texto", (object?)texto ?? DBNull.Value),
            new SqlParameter("@Pagina", pagina),
            new SqlParameter("@Tamano", tamano));

        return new PagedResult<CatalogoItemDto>
        {
            Items = filas.Select(fila => fila.Item).ToList(),
            Pagina = pagina,
            Tamano = tamano,
            TotalFilas = filas.Count == 0 ? 0 : filas[0].TotalFilas
        };
    }
}
