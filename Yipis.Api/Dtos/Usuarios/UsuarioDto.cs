namespace Yipis.Api.Dtos.Usuarios;

public class UsuarioDto
{
    public int IdUsuario { get; set; }
    public int IdPerfil { get; set; }
    public string Perfil { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public bool Estado { get; set; }
}
