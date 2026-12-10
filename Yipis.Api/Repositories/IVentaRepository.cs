using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Ventas;

namespace Yipis.Api.Repositories;

public interface IVentaRepository
{
    Task<VentaRegistradaDto> RegistrarAsync(int idCliente, int idUsuario, List<VentaItemRequest> items);
    Task<VentaDetalleDto?> ObtenerPorIdAsync(int idVenta);
    Task<PagedResult<VentaResumenDto>> ListarMisComprasAsync(int idCliente, int pagina, int tamano);
}
