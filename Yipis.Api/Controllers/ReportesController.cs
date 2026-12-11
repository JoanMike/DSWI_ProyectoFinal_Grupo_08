using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/reportes")]
[Authorize(Roles = "Vendedor,Administrador")]
public class ReportesController : ControllerBase
{
    private readonly IReporteRepository _reportes;

    public ReportesController(IReporteRepository reportes)
    {
        _reportes = reportes;
    }

    [HttpGet("ventas")]
    public async Task<IActionResult> Ventas(
        [FromQuery] DateTime? desde,
        [FromQuery] DateTime? hasta,
        [FromQuery] int? idCliente,
        [FromQuery] int? idUsuario,
        [FromQuery] string? estado,
        [FromQuery] int pagina = 1,
        [FromQuery] int tamano = 10)
    {
        if (desde.HasValue && hasta.HasValue && desde.Value.Date > hasta.Value.Date)
        {
            return BadRequest(new ErrorDto { Mensaje = "La fecha 'desde' no puede ser mayor que 'hasta'." });
        }

        if (idCliente is <= 0 || idUsuario is <= 0)
        {
            return BadRequest(new ErrorDto { Mensaje = "Los filtros de cliente y usuario deben ser mayores a cero." });
        }

        var estadoNormalizado = string.IsNullOrWhiteSpace(estado) ? null : estado.Trim();
        if (estadoNormalizado is not null &&
            !estadoNormalizado.Equals("Registrada", StringComparison.OrdinalIgnoreCase) &&
            !estadoNormalizado.Equals("Anulada", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new ErrorDto { Mensaje = "El estado debe ser Registrada o Anulada." });
        }

        if (estadoNormalizado is not null)
        {
            estadoNormalizado = char.ToUpperInvariant(estadoNormalizado[0]) + estadoNormalizado[1..].ToLowerInvariant();
        }

        var resultado = await _reportes.VentasAsync(
            desde,
            hasta,
            idCliente,
            idUsuario,
            estadoNormalizado,
            pagina,
            tamano);

        return Ok(resultado);
    }

    [HttpGet("inventario")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Inventario(
        [FromQuery] int? idCategoria,
        [FromQuery] string? texto,
        [FromQuery] bool soloStockBajo = false,
        [FromQuery] int pagina = 1,
        [FromQuery] int tamano = 10)
    {
        if (idCategoria is <= 0)
        {
            return BadRequest(new ErrorDto { Mensaje = "La categoría debe ser mayor a cero." });
        }

        var resultado = await _reportes.InventarioAsync(
            idCategoria,
            texto?.Trim(),
            soloStockBajo,
            pagina,
            tamano);

        return Ok(resultado);
    }
}
