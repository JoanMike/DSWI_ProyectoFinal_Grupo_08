namespace Yipis.Api.Dtos.Ventas;

public class RegistrarVentaRequest
{
    public int? IdCliente { get; set; }
    public List<VentaItemRequest> Items { get; set; } = [];
}
