using Yipis.Api.Dtos.Categorias;

namespace Yipis.Api.Repositories;

public interface ICategoriaRepository
{
    Task<List<CategoriaComboDto>> ListarComboAsync();
}
