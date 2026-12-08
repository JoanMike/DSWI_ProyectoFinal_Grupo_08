using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Inventario;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/inventario")]
[Authorize(Roles = "Vendedor,Administrador")]
public class InventarioController : ControllerBase
{
    private readonly IInventarioRepository _inventario;

    public InventarioController(IInventarioRepository inventario)
    {
        _inventario = inventario;
    }

    [HttpPost("ingreso")]
    public async Task<IActionResult> Ingresar(IngresoStockRequest request)
    {
        var idUsuario = UsuarioActualId();
        if (idUsuario is null)
        {
            return Unauthorized(new ErrorDto { Mensaje = "Debes iniciar sesión." });
        }

        var stockNuevo = await _inventario.IngresarStockAsync(request, idUsuario.Value);
        return Ok(new IngresoStockResponse { StockNuevo = stockNuevo });
    }

    [HttpGet("alertas")]
    public async Task<IActionResult> Alertas()
    {
        var alertas = await _inventario.ListarAlertasAsync();
        return Ok(alertas);
    }

    private int? UsuarioActualId()
    {
        var texto = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(texto, out var id) ? id : null;
    }
}
