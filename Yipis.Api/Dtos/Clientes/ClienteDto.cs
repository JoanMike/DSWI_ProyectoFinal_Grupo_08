namespace Yipis.Api.Dtos.Clientes;

public class ClienteDto
{
    public int IdCliente { get; set; }
    public int? IdUsuario { get; set; }
    public string Documento { get; set; } = string.Empty;
    public string Nombres { get; set; } = string.Empty;
    public string? Telefono { get; set; }
    public string? Correo { get; set; }
}
