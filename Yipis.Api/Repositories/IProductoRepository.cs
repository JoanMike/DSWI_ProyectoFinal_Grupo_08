using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Productos;

namespace Yipis.Api.Repositories;

public interface IProductoRepository
{
    Task<PagedResult<ProductoDto>> ListarAsync(string? texto, int? idCategoria, int pagina, int tamano);
    Task<ProductoDto?> ObtenerAsync(int idProducto);
    Task<ProductoStockDto?> ObtenerStockAsync(int idProducto);
    Task<int> InsertarAsync(ProductoRequest request);
    Task ActualizarAsync(int idProducto, ProductoRequest request);
    Task EliminarAsync(int idProducto);
}
