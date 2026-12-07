using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yipis.Api.Dtos.Auth;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Repositories;
using Yipis.Api.Security;

namespace Yipis.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IUsuarioRepository _usuarios;
    private readonly PasswordHasher _passwordHasher;
    private readonly JwtTokenService _jwtTokenService;

    public AuthController(IUsuarioRepository usuarios, PasswordHasher passwordHasher, JwtTokenService jwtTokenService)
    {
        _usuarios = usuarios;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var usuario = await _usuarios.ObtenerPorCorreoAsync(request.Correo.Trim());
        if (usuario is null || !_passwordHasher.Verificar(request.Clave, usuario.ClaveHash))
        {
            return Unauthorized(new ErrorDto { Mensaje = "Correo o clave incorrectos." });
        }

        if (!usuario.Estado)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new ErrorDto { Mensaje = "El usuario está inactivo." });
        }

        var (token, expira) = _jwtTokenService.Crear(usuario);
        return Ok(new LoginResponse
        {
            Token = token,
            Expira = expira,
            Usuario = new UsuarioSesionDto
            {
                IdUsuario = usuario.IdUsuario,
                Nombre = usuario.Nombre,
                Correo = usuario.Correo,
                Perfil = usuario.Perfil,
                IdCliente = usuario.IdCliente
            }
        });
    }

    [HttpGet("perfil")]
    [Authorize]
    public IActionResult Perfil()
    {
        var idTexto = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(idTexto, out var idUsuario))
        {
            return Unauthorized(new ErrorDto { Mensaje = "Token inválido." });
        }

        var idClienteTexto = User.FindFirst("IdCliente")?.Value;
        int? idCliente = int.TryParse(idClienteTexto, out var cliente) ? cliente : null;

        return Ok(new UsuarioSesionDto
        {
            IdUsuario = idUsuario,
            Nombre = User.FindFirst(ClaimTypes.Name)?.Value ?? string.Empty,
            Correo = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
            Perfil = User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty,
            IdCliente = idCliente
        });
    }
}
