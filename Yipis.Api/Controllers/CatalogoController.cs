using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/catalogo")]
[Authorize]
public class CatalogoController : ControllerBase
{
    private const int TamanoPorDefecto = 12;
    private const int TamanoMaximo = 50;

    private readonly ICatalogoRepository _catalogo;
    private readonly ICategoriaRepository _categorias;

    public CatalogoController(ICatalogoRepository catalogo, ICategoriaRepository categorias)
    {
        _catalogo = catalogo;
        _categorias = categorias;
    }

    [HttpGet]
    public async Task<IActionResult> Listar(int? idCategoria, string? texto, int pagina = 1, int tamano = TamanoPorDefecto)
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

        var resultado = await _catalogo.ListarAsync(idCategoria, texto?.Trim(), pagina, tamano);
        return Ok(resultado);
    }

    [HttpGet("categorias")]
    public async Task<IActionResult> Categorias()
    {
        var categorias = await _categorias.ListarComboAsync();
        return Ok(categorias);
    }
}
