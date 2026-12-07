using System.ComponentModel.DataAnnotations;

namespace Yipis.Api.Dtos.Categorias;

public class CategoriaRequest
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(80, ErrorMessage = "El nombre no puede superar los 80 caracteres.")]
    [RegularExpression(@"^.*\S.*$", ErrorMessage = "El nombre es obligatorio.")]
    public string Nombre { get; set; } = string.Empty;

    public bool Estado { get; set; } = true;
}
