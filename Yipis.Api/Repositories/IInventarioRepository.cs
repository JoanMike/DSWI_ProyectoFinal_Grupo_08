using Yipis.Api.Dtos.Inventario;

namespace Yipis.Api.Repositories;

public interface IInventarioRepository
{
    Task<int> IngresarStockAsync(IngresoStockRequest request, int idUsuario);
    Task<List<ProductoStockBajoDto>> ListarAlertasAsync();
}
