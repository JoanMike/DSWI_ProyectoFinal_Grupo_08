using System.ComponentModel.DataAnnotations;

namespace Yipis.Api.Dtos.Usuarios;

public class UsuarioRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Selecciona un perfil.")]
    public int IdPerfil { get; set; }

    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(100, ErrorMessage = "El nombre no puede superar los 100 caracteres.")]
    [RegularExpression(@"^.*\S.*$", ErrorMessage = "El nombre es obligatorio.")]
    public string Nombre { get; set; } = string.Empty;

    [Required(ErrorMessage = "El correo es obligatorio.")]
    [EmailAddress(ErrorMessage = "El correo no tiene un formato válido.")]
    [StringLength(120, ErrorMessage = "El correo no puede superar los 120 caracteres.")]
    public string Correo { get; set; } = string.Empty;

    [StringLength(100, MinimumLength = 6, ErrorMessage = "La clave debe tener al menos 6 caracteres.")]
    public string? Clave { get; set; }

    public bool Estado { get; set; } = true;
}
