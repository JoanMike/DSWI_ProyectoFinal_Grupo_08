using System.ComponentModel.DataAnnotations;

namespace Yipis.Api.Dtos.Clientes;

public class ClienteRequest
{
    [Required(ErrorMessage = "El documento es obligatorio.")]
    [RegularExpression(@"^\d{8,11}$", ErrorMessage = "El documento debe tener entre 8 y 11 dígitos.")]
    public string Documento { get; set; } = string.Empty;

    [Required(ErrorMessage = "Los nombres son obligatorios.")]
    [StringLength(120, ErrorMessage = "Los nombres no pueden superar los 120 caracteres.")]
    [RegularExpression(@"^.*\S.*$", ErrorMessage = "Los nombres son obligatorios.")]
    public string Nombres { get; set; } = string.Empty;

    [StringLength(15, ErrorMessage = "El teléfono no puede superar los 15 caracteres.")]
    public string? Telefono { get; set; }

    [EmailAddress(ErrorMessage = "El correo no tiene un formato válido.")]
    [StringLength(120, ErrorMessage = "El correo no puede superar los 120 caracteres.")]
    public string? Correo { get; set; }
}
