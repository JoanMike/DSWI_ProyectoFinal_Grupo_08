using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/categorias")]
public class CategoriasController : ControllerBase
{
    private readonly ICategoriaRepository _categorias;

    public CategoriasController(ICategoriaRepository categorias)
    {
        _categorias = categorias;
    }

    [HttpGet("combo")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Combo()
    {
        var categorias = await _categorias.ListarComboAsync();
        return Ok(categorias);
    }
}
