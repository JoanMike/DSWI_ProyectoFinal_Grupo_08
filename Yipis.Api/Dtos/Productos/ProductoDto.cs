namespace Yipis.Api.Dtos.Productos;

public class ProductoDto
{
    public int IdProducto { get; set; }
    public int IdCategoria { get; set; }
    public string Categoria { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public decimal Precio { get; set; }
    public int Stock { get; set; }
    public int StockMinimo { get; set; }
    public bool Estado { get; set; }
}
