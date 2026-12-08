namespace Yipis.Api.Dtos.Catalogo;

public class CatalogoItemDto
{
    public int IdProducto { get; set; }
    public int IdCategoria { get; set; }
    public string Categoria { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public decimal Precio { get; set; }
    public int Stock { get; set; }
}
