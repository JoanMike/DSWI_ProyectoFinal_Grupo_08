namespace Yipis.Api.Dtos.Auth;

public class UsuarioSesionDto
{
    public int IdUsuario { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string Perfil { get; set; } = string.Empty;
    public int? IdCliente { get; set; }
}
