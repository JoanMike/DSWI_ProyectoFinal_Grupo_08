namespace Yipis.Api.Dtos.Auth;

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public DateTime Expira { get; set; }
    public UsuarioSesionDto Usuario { get; set; } = new();
}
