using Yipis.Api.Dtos.Catalogo;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public interface ICatalogoRepository
{
    Task<PagedResult<CatalogoItemDto>> ListarAsync(int? idCategoria, string? texto, int pagina, int tamano);
}
