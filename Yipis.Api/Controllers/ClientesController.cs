using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Clientes;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/clientes")]
[Authorize(Roles = "Vendedor,Administrador")]
public class ClientesController : ControllerBase
{
    private const int TamanoPorDefecto = 10;
    private const int TamanoMaximo = 50;

    private readonly IClienteRepository _clientes;

    public ClientesController(IClienteRepository clientes)
    {
        _clientes = clientes;
    }

    [HttpGet]
    public async Task<IActionResult> Listar(string? texto, int pagina = 1, int tamano = TamanoPorDefecto)
    {
        if (pagina < 1)
        {
            pagina = 1;
        }

        if (tamano < 1)
        {
            tamano = TamanoPorDefecto;
        }

        if (tamano > TamanoMaximo)
        {
            tamano = TamanoMaximo;
        }

        var resultado = await _clientes.ListarAsync(texto?.Trim(), pagina, tamano);
        return Ok(resultado);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Obtener(int id)
    {
        var cliente = await _clientes.ObtenerAsync(id);
        if (cliente is null)
        {
            return NotFound(new ErrorDto { Mensaje = "El cliente no existe." });
        }

        return Ok(cliente);
    }

    [HttpGet("combo")]
    public async Task<IActionResult> Combo()
    {
        var clientes = await _clientes.ListarComboAsync();
        return Ok(clientes);
    }

    [HttpPost]
    public async Task<IActionResult> Crear(ClienteRequest request)
    {
        var idCliente = await _clientes.InsertarAsync(request);
        var cliente = await _clientes.ObtenerAsync(idCliente);
        return CreatedAtAction(nameof(Obtener), new { id = idCliente }, cliente);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, ClienteRequest request)
    {
        await _clientes.ActualizarAsync(id, request);
        var cliente = await _clientes.ObtenerAsync(id);
        return Ok(cliente);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await _clientes.EliminarAsync(id);
        return NoContent();
    }
}
