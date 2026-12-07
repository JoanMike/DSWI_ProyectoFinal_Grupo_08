using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Categorias;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public class CategoriaRepository : ICategoriaRepository
{
    private readonly IDbHelper _db;

    public CategoriaRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<PagedResult<CategoriaDto>> ListarAsync(string? texto, int pagina, int tamano)
    {
        var filas = await _db.QueryAsync("usp_Categoria_Listar", reader => new
        {
            Categoria = MapearCategoria(reader),
            TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
        },
            new SqlParameter("@Texto", (object?)texto ?? DBNull.Value),
            new SqlParameter("@Pagina", pagina),
            new SqlParameter("@Tamano", tamano));

        return new PagedResult<CategoriaDto>
        {
            Items = filas.Select(fila => fila.Categoria).ToList(),
            Pagina = pagina,
            Tamano = tamano,
            TotalFilas = filas.Count == 0 ? 0 : filas[0].TotalFilas
        };
    }

    public Task<CategoriaDto?> ObtenerAsync(int idCategoria)
    {
        return _db.QuerySingleAsync("usp_Categoria_Obtener", MapearCategoria,
            new SqlParameter("@IdCategoria", idCategoria));
    }

    public Task<List<CategoriaComboDto>> ListarComboAsync()
    {
        return _db.QueryAsync("usp_Categoria_Combo", reader => new CategoriaComboDto
        {
            IdCategoria = reader.GetInt32(reader.GetOrdinal("IdCategoria")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre"))
        });
    }

    public async Task<int> InsertarAsync(CategoriaRequest request)
    {
        return await _db.ScalarAsync<int>("usp_Categoria_Insertar",
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Estado", request.Estado));
    }

    public async Task ActualizarAsync(int idCategoria, CategoriaRequest request)
    {
        await _db.ScalarAsync<int>("usp_Categoria_Actualizar",
            new SqlParameter("@IdCategoria", idCategoria),
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Estado", request.Estado));
    }

    public async Task EliminarAsync(int idCategoria)
    {
        await _db.ScalarAsync<int>("usp_Categoria_Eliminar",
            new SqlParameter("@IdCategoria", idCategoria));
    }

    private static CategoriaDto MapearCategoria(SqlDataReader reader)
    {
        return new CategoriaDto
        {
            IdCategoria = reader.GetInt32(reader.GetOrdinal("IdCategoria")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Estado = reader.GetBoolean(reader.GetOrdinal("Estado"))
        };
    }
}
