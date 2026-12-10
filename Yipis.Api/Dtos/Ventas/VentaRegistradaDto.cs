namespace Yipis.Api.Dtos.Ventas;

public class VentaRegistradaDto
{
    public int IdVenta { get; set; }
    public DateTime Fecha { get; set; }
    public decimal Total { get; set; }
    public string Estado { get; set; } = string.Empty;
}

