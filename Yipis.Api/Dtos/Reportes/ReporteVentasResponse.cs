namespace Yipis.Api.Dtos.Reportes;

public class ReporteVentasResponse
{
    public List<ReporteVentaItemDto> Items { get; set; } = new();
    public int Pagina { get; set; }
    public int Tamano { get; set; }
    public int TotalFilas { get; set; }
    public int TotalPaginas => Tamano == 0 ? 0 : (int)Math.Ceiling((double)TotalFilas / Tamano);
    public decimal TotalVendido { get; set; }
}
