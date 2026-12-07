namespace Yipis.Api.Dtos.Comunes;

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int Pagina { get; set; }
    public int Tamano { get; set; }
    public int TotalFilas { get; set; }
    public int TotalPaginas => Tamano == 0 ? 0 : (int)Math.Ceiling((double)TotalFilas / Tamano);
}
