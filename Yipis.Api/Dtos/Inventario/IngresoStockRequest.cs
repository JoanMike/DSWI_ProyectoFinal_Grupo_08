using System.ComponentModel.DataAnnotations;

namespace Yipis.Api.Dtos.Inventario;

public class IngresoStockRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Selecciona un producto.")]
    public int IdProducto { get; set; }

    [Range(1, 100000, ErrorMessage = "La cantidad debe estar entre 1 y 100000.")]
    public int Cantidad { get; set; }

    [StringLength(150, ErrorMessage = "El motivo no puede superar los 150 caracteres.")]
    public string? Motivo { get; set; }
}
