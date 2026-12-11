namespace Yipis.Api.Dtos.Reportes;

public class ReporteVentaItemDto
{
    public int IdVenta { get; set; }
    public DateTime Fecha { get; set; }
    public string Cliente { get; set; } = string.Empty;
    public string Documento { get; set; } = string.Empty;
    public string RegistradoPor { get; set; } = string.Empty;
    public int Items { get; set; }
    public decimal Total { get; set; }
    public string Estado { get; set; } = string.Empty;
}
