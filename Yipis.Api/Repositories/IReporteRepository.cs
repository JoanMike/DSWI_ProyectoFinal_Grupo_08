using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Reportes;

namespace Yipis.Api.Repositories;

public interface IReporteRepository
{
    Task<ReporteVentasResponse> VentasAsync(
        DateTime? desde,
        DateTime? hasta,
        int? idCliente,
        int? idUsuario,
        string? estado,
        int pagina,
        int tamano);

    Task<PagedResult<InventarioReporteDto>> InventarioAsync(
        int? idCategoria,
        string? texto,
        bool soloStockBajo,
        int pagina,
        int tamano);
}
