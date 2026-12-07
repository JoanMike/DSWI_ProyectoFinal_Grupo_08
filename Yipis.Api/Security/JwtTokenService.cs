using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Yipis.Api.Models;

namespace Yipis.Api.Security;

public class JwtTokenService
{
    private readonly IConfiguration _configuration;

    public JwtTokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public (string Token, DateTime Expira) Crear(UsuarioLogin usuario)
    {
        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("Falta la configuración Jwt:Key.");
        var issuer = _configuration["Jwt:Issuer"]
            ?? throw new InvalidOperationException("Falta la configuración Jwt:Issuer.");
        var audience = _configuration["Jwt:Audience"]
            ?? throw new InvalidOperationException("Falta la configuración Jwt:Audience.");
        var minutos = int.TryParse(_configuration["Jwt:Minutos"], out var valor) ? valor : 60;
        var expira = DateTime.UtcNow.AddMinutes(minutos);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, usuario.IdUsuario.ToString()),
            new(ClaimTypes.NameIdentifier, usuario.IdUsuario.ToString()),
            new(ClaimTypes.Name, usuario.Nombre),
            new(ClaimTypes.Email, usuario.Correo),
            new(ClaimTypes.Role, usuario.Perfil),
            new("IdPerfil", usuario.IdPerfil.ToString())
        };

        if (usuario.IdCliente.HasValue)
        {
            claims.Add(new Claim("IdCliente", usuario.IdCliente.Value.ToString()));
        }

        var credenciales = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            notBefore: DateTime.UtcNow,
            expires: expira,
            signingCredentials: credenciales);

        return (new JwtSecurityTokenHandler().WriteToken(token), expira);
    }
}
