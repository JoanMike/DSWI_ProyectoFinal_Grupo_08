using Yipis.Api.Dtos.Clientes;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public interface IClienteRepository
{
    Task<PagedResult<ClienteDto>> ListarAsync(string? texto, int pagina, int tamano);
    Task<ClienteDto?> ObtenerAsync(int idCliente);
    Task<List<ClienteComboDto>> ListarComboAsync();
    Task<int> InsertarAsync(ClienteRequest request);
    Task ActualizarAsync(int idCliente, ClienteRequest request);
    Task EliminarAsync(int idCliente);
}
