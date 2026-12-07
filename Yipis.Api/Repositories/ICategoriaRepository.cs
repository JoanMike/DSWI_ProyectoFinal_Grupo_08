using Yipis.Api.Dtos.Categorias;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public interface ICategoriaRepository
{
    Task<PagedResult<CategoriaDto>> ListarAsync(string? texto, int pagina, int tamano);
    Task<CategoriaDto?> ObtenerAsync(int idCategoria);
    Task<List<CategoriaComboDto>> ListarComboAsync();
    Task<int> InsertarAsync(CategoriaRequest request);
    Task ActualizarAsync(int idCategoria, CategoriaRequest request);
    Task EliminarAsync(int idCategoria);
}
