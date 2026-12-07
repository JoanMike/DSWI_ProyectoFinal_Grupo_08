using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Clientes;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Repositories;

public class ClienteRepository : IClienteRepository
{
    private readonly IDbHelper _db;

    public ClienteRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<PagedResult<ClienteDto>> ListarAsync(string? texto, int pagina, int tamano)
    {
        var filas = await _db.QueryAsync("usp_Cliente_Listar", reader => new
        {
            Cliente = MapearCliente(reader),
            TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
        },
            new SqlParameter("@Texto", (object?)texto ?? DBNull.Value),
            new SqlParameter("@Pagina", pagina),
            new SqlParameter("@Tamano", tamano));

        return new PagedResult<ClienteDto>
        {
            Items = filas.Select(fila => fila.Cliente).ToList(),
            Pagina = pagina,
            Tamano = tamano,
            TotalFilas = filas.Count == 0 ? 0 : filas[0].TotalFilas
        };
    }

    public Task<ClienteDto?> ObtenerAsync(int idCliente)
    {
        return _db.QuerySingleAsync("usp_Cliente_Obtener", MapearCliente,
            new SqlParameter("@IdCliente", idCliente));
    }

    public Task<List<ClienteComboDto>> ListarComboAsync()
    {
        return _db.QueryAsync("usp_Cliente_Combo", reader => new ClienteComboDto
        {
            IdCliente = reader.GetInt32(reader.GetOrdinal("IdCliente")),
            Documento = reader.GetString(reader.GetOrdinal("Documento")),
            Nombres = reader.GetString(reader.GetOrdinal("Nombres"))
        });
    }

    public async Task<int> InsertarAsync(ClienteRequest request)
    {
        return await _db.ScalarAsync<int>("usp_Cliente_Insertar",
            new SqlParameter("@Documento", request.Documento.Trim()),
            new SqlParameter("@Nombres", request.Nombres.Trim()),
            new SqlParameter("@Telefono", (object?)request.Telefono?.Trim() ?? DBNull.Value),
            new SqlParameter("@Correo", (object?)request.Correo?.Trim() ?? DBNull.Value));
    }

    public async Task ActualizarAsync(int idCliente, ClienteRequest request)
    {
        await _db.ScalarAsync<int>("usp_Cliente_Actualizar",
            new SqlParameter("@IdCliente", idCliente),
            new SqlParameter("@Documento", request.Documento.Trim()),
            new SqlParameter("@Nombres", request.Nombres.Trim()),
            new SqlParameter("@Telefono", (object?)request.Telefono?.Trim() ?? DBNull.Value),
            new SqlParameter("@Correo", (object?)request.Correo?.Trim() ?? DBNull.Value));
    }

    public async Task EliminarAsync(int idCliente)
    {
        await _db.ScalarAsync<int>("usp_Cliente_Eliminar",
            new SqlParameter("@IdCliente", idCliente));
    }

    private static ClienteDto MapearCliente(SqlDataReader reader)
    {
        return new ClienteDto
        {
            IdCliente = reader.GetInt32(reader.GetOrdinal("IdCliente")),
            IdUsuario = reader.IsDBNull(reader.GetOrdinal("IdUsuario"))
                ? null
                : reader.GetInt32(reader.GetOrdinal("IdUsuario")),
            Documento = reader.GetString(reader.GetOrdinal("Documento")),
            Nombres = reader.GetString(reader.GetOrdinal("Nombres")),
            Telefono = reader.IsDBNull(reader.GetOrdinal("Telefono"))
                ? null
                : reader.GetString(reader.GetOrdinal("Telefono")),
            Correo = reader.IsDBNull(reader.GetOrdinal("Correo"))
                ? null
                : reader.GetString(reader.GetOrdinal("Correo"))
        };
    }
}
