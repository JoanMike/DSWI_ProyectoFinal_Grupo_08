namespace Yipis.Api.Models;

public class UsuarioLogin
{
    public int IdUsuario { get; set; }
    public int IdPerfil { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string ClaveHash { get; set; } = string.Empty;
    public bool Estado { get; set; }
    public string Perfil { get; set; } = string.Empty;
    public int? IdCliente { get; set; }
}
