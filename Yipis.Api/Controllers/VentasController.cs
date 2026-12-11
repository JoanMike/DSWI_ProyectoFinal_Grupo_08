using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Ventas;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/ventas")]
[Authorize]
public class VentasController : ControllerBase
{
    private readonly IVentaRepository _ventas;

    public VentasController(IVentaRepository ventas)
    {
        _ventas = ventas;
    }

    [HttpPost]
    [Authorize(Roles = "Cliente,Vendedor,Administrador")]
    public async Task<IActionResult> Registrar([FromBody] RegistrarVentaRequest request)
    {
        if (request.Items is null || request.Items.Count == 0)
        {
            return BadRequest(new ErrorDto { Mensaje = "El carrito no contiene productos." });
        }

        var idUsuario = ObtenerIdUsuario();
        if (idUsuario is null)
        {
            return Unauthorized(new ErrorDto { Mensaje = "No se pudo identificar al usuario autenticado." });
        }

        var rol = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
        int idCliente;

        if (rol is "Vendedor" or "Administrador")
        {
            if (!request.IdCliente.HasValue || request.IdCliente.Value <= 0)
            {
                return BadRequest(new ErrorDto { Mensaje = "Debe seleccionar un cliente válido." });
            }
            idCliente = request.IdCliente.Value;
        }
        else
        {
            var idClienteToken = ObtenerIdCliente();
            if (idClienteToken is null || idClienteToken.Value <= 0)
            {
                return BadRequest(new ErrorDto { Mensaje = "El usuario cliente no tiene un cliente vinculado." });
            }
            idCliente = idClienteToken.Value;
        }

        var registrada = await _ventas.RegistrarAsync(idCliente, idUsuario.Value, request.Items);
        return CreatedAtAction(nameof(Obtener), new { id = registrada.IdVenta }, registrada);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Cliente,Vendedor,Administrador")]
    public async Task<IActionResult> Obtener(int id)
    {
        var venta = await _ventas.ObtenerPorIdAsync(id);
        if (venta is null)
        {
            return NotFound(new ErrorDto { Mensaje = "La venta no existe." });
        }

        var rol = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        if (rol == "Cliente")
        {
            var idCliente = ObtenerIdCliente();
            if (idCliente is null || venta.IdCliente != idCliente.Value)
            {
                return Forbid();
            }
        }

        return Ok(venta);
    }

    [HttpGet("mias")]
    [Authorize(Roles = "Cliente")]
    public async Task<IActionResult> Mias([FromQuery] int pagina = 1, [FromQuery] int tamano = 10)
    {
        var idUsuario = ObtenerIdUsuario();
        if (idUsuario is null)
        {
            return Unauthorized(new ErrorDto { Mensaje = "No se pudo identificar al usuario autenticado." });
        }

        var idCliente = ObtenerIdCliente();
        if (idCliente is null || idCliente.Value <= 0)
        {
            return BadRequest(new ErrorDto { Mensaje = "El usuario cliente no tiene un cliente vinculado." });
        }

        var resultado = await _ventas.ListarMisComprasAsync(idCliente.Value, pagina, tamano);
        return Ok(resultado);
    }

    private int? ObtenerIdCliente()
    {
        var raw = User.FindFirstValue("idCliente")
                  ?? User.FindFirstValue("IdCliente");

        return int.TryParse(raw, out var id) ? id : null;
    }
    private int? ObtenerIdUsuario()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? User.FindFirstValue("idUsuario")
                  ?? User.FindFirstValue("sub");

        return int.TryParse(raw, out var id) ? id : null;
    }
}
