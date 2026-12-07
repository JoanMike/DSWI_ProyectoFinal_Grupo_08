using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Models;

namespace Yipis.Api.Repositories;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly IDbHelper _db;

    public UsuarioRepository(IDbHelper db)
    {
        _db = db;
    }

    public async Task<UsuarioLogin?> ObtenerPorCorreoAsync(string correo)
    {
        var usuarios = await _db.QueryAsync("usp_ValidarUsuario", reader => new UsuarioLogin
        {
            IdUsuario = reader.GetInt32(reader.GetOrdinal("IdUsuario")),
            IdPerfil = reader.GetInt32(reader.GetOrdinal("IdPerfil")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Correo = reader.GetString(reader.GetOrdinal("Correo")),
            ClaveHash = reader.GetString(reader.GetOrdinal("ClaveHash")),
            Estado = reader.GetBoolean(reader.GetOrdinal("Estado")),
            Perfil = reader.GetString(reader.GetOrdinal("Perfil")),
            IdCliente = reader.IsDBNull(reader.GetOrdinal("IdCliente"))
                ? null
                : reader.GetInt32(reader.GetOrdinal("IdCliente"))
        }, new SqlParameter("@Correo", correo));

        return usuarios.FirstOrDefault();
    }
}
