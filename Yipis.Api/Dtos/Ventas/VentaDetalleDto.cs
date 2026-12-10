namespace Yipis.Api.Dtos.Ventas;

public class VentaDetalleDto
{
    public int IdVenta { get; set; }
    public int IdCliente { get; set; }
    public string Cliente { get; set; } = string.Empty;
    public int IdUsuario { get; set; }
    public string Usuario { get; set; } = string.Empty;
    public DateTime Fecha { get; set; }
    public decimal Total { get; set; }
    public string Estado { get; set; } = string.Empty;
    public int? IdUsuarioPropietario { get; set; }
    public List<VentaDetalleItemDto> Items { get; set; } = [];
}
