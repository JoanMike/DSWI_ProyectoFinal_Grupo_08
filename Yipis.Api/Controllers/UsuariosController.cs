using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Usuarios;
using Yipis.Api.Repositories;
using Yipis.Api.Security;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/usuarios")]
[Authorize]
public class UsuariosController : ControllerBase
{
    private const int TamanoPorDefecto = 10;
    private const int TamanoMaximo = 50;

    private readonly IUsuarioRepository _usuarios;
    private readonly PasswordHasher _passwordHasher;

    public UsuariosController(IUsuarioRepository usuarios, PasswordHasher passwordHasher)
    {
        _usuarios = usuarios;
        _passwordHasher = passwordHasher;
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

        var resultado = await _usuarios.ListarAsync(texto?.Trim(), pagina, tamano);
        return Ok(resultado);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Obtener(int id)
    {
        var usuario = await _usuarios.ObtenerAsync(id);
        if (usuario is null)
        {
            return NotFound(new ErrorDto { Mensaje = "El usuario no existe." });
        }

        return Ok(usuario);
    }

    [HttpGet("perfiles")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Perfiles()
    {
        var perfiles = await _usuarios.ListarPerfilesAsync();
        return Ok(perfiles);
    }

    [HttpGet("combo")]
    [Authorize(Roles = "Vendedor,Administrador")]
    public async Task<IActionResult> Combo(string? perfil)
    {
        var usuarios = await _usuarios.ListarComboAsync(perfil?.Trim());
        return Ok(usuarios);
    }

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Crear(UsuarioRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Clave))
        {
            return BadRequest(new ErrorDto { Mensaje = "La clave es obligatoria." });
        }

        var claveHash = _passwordHasher.Hash(request.Clave);
        var idUsuario = await _usuarios.InsertarAsync(request, claveHash);
        var usuario = await _usuarios.ObtenerAsync(idUsuario);
        return CreatedAtAction(nameof(Obtener), new { id = idUsuario }, usuario);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Actualizar(int id, UsuarioRequest request)
    {
        var idActual = UsuarioActualId();
        if (idActual is null)
        {
            return Unauthorized(new ErrorDto { Mensaje = "Token inválido." });
        }

        if (id == idActual.Value)
        {
            if (!request.Estado)
            {
                return Conflict(new ErrorDto { Mensaje = "No puedes desactivar tu propio usuario." });
            }

            var perfilActual = PerfilActualId();
            if (perfilActual.HasValue && request.IdPerfil != perfilActual.Value)
            {
                return Conflict(new ErrorDto { Mensaje = "No puedes cambiarte el perfil." });
            }
        }

        var claveHash = string.IsNullOrWhiteSpace(request.Clave)
            ? null
            : _passwordHasher.Hash(request.Clave);

        await _usuarios.ActualizarAsync(id, request, claveHash);
        var usuario = await _usuarios.ObtenerAsync(id);
        return Ok(usuario);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var idActual = UsuarioActualId();
        if (idActual is null)
        {
            return Unauthorized(new ErrorDto { Mensaje = "Token inválido." });
        }

        if (id == idActual.Value)
        {
            return Conflict(new ErrorDto { Mensaje = "No puedes eliminar tu propio usuario." });
        }

        await _usuarios.EliminarAsync(id);
        return NoContent();
    }

    private int? UsuarioActualId()
    {
        var texto = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(texto, out var id) ? id : null;
    }

    private int? PerfilActualId()
    {
        var texto = User.FindFirst("IdPerfil")?.Value;
        return int.TryParse(texto, out var id) ? id : null;
    }
}
