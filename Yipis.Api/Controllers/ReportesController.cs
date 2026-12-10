using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/reportes")]
[Authorize(Roles = "Vendedor,Administrador")]
public class ReportesController : ControllerBase
{
    [HttpGet("ventas")]
    public IActionResult Ventas(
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

        return StatusCode(StatusCodes.Status501NotImplemented, new ErrorDto
        {
            Mensaje = "Reporte de ventas pendiente de conectar con su repositorio."
        });
    }
}