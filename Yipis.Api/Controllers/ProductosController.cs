using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Productos;
using Yipis.Api.Repositories;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/productos")]
public class ProductosController : ControllerBase
{
    private const int TamanoPorDefecto = 10;
    private const int TamanoMaximo = 50;

    private readonly IProductoRepository _productos;

    public ProductosController(IProductoRepository productos)
    {
        _productos = productos;
    }

    [HttpGet]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Listar(string? texto, int? idCategoria, int pagina = 1, int tamano = TamanoPorDefecto)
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

        var resultado = await _productos.ListarAsync(texto?.Trim(), idCategoria, pagina, tamano);
        return Ok(resultado);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Obtener(int id)
    {
        var producto = await _productos.ObtenerAsync(id);
        if (producto is null)
        {
            return NotFound(new ErrorDto { Mensaje = "El producto no existe." });
        }

        return Ok(producto);
    }

    [HttpGet("{id:int}/stock")]
    [Authorize]
    public async Task<IActionResult> ObtenerStock(int id)
    {
        var stock = await _productos.ObtenerStockAsync(id);
        if (stock is null)
        {
            return NotFound(new ErrorDto { Mensaje = "El producto no existe." });
        }

        return Ok(stock);
    }

    [HttpPost]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Crear(ProductoRequest request)
    {
        var idProducto = await _productos.InsertarAsync(request);
        var producto = await _productos.ObtenerAsync(idProducto);
        return CreatedAtAction(nameof(Obtener), new { id = idProducto }, producto);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Actualizar(int id, ProductoRequest request)
    {
        await _productos.ActualizarAsync(id, request);
        var producto = await _productos.ObtenerAsync(id);
        return Ok(producto);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await _productos.EliminarAsync(id);
        return NoContent();
    }
}
