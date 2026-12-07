using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Categorias;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/categorias")]
[Authorize]
public class CategoriasController : ControllerBase
{
    private const int TamanoPorDefecto = 10;
    private const int TamanoMaximo = 50;

    private readonly ICategoriaRepository _categorias;

    public CategoriasController(ICategoriaRepository categorias)
    {
        _categorias = categorias;
    }

    [HttpGet]
    [Authorize(Roles = "Administrador")]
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

        var resultado = await _categorias.ListarAsync(texto?.Trim(), pagina, tamano);
        return Ok(resultado);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Obtener(int id)
    {
        var categoria = await _categorias.ObtenerAsync(id);
        if (categoria is null)
        {
            return NotFound(new ErrorDto { Mensaje = "La categoría no existe." });
        }

        return Ok(categoria);
    }

    [HttpGet("combo")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Combo()
    {
        var categorias = await _categorias.ListarComboAsync();
        return Ok(categorias);
    }

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Crear(CategoriaRequest request)
    {
        var idCategoria = await _categorias.InsertarAsync(request);
        var categoria = await _categorias.ObtenerAsync(idCategoria);
        return CreatedAtAction(nameof(Obtener), new { id = idCategoria }, categoria);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Actualizar(int id, CategoriaRequest request)
    {
        await _categorias.ActualizarAsync(id, request);
        var categoria = await _categorias.ObtenerAsync(id);
        return Ok(categoria);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await _categorias.EliminarAsync(id);
        return NoContent();
    }
}
