using Yipis.Api.Data;
using Yipis.Api.Dtos.Categorias;

namespace Yipis.Api.Repositories;

public class CategoriaRepository : ICategoriaRepository
{
    private readonly IDbHelper _db;

    public CategoriaRepository(IDbHelper db)
    {
        _db = db;
    }

    public Task<List<CategoriaComboDto>> ListarComboAsync()
    {
        return _db.QueryAsync("usp_Categoria_Combo", reader => new CategoriaComboDto
        {
            IdCategoria = reader.GetInt32(reader.GetOrdinal("IdCategoria")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre"))
        });
    }
}
