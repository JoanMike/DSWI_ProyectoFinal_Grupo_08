using Microsoft.Data.SqlClient;
using Yipis.Api.Data;
using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Usuarios;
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

    public async Task<PagedResult<UsuarioDto>> ListarAsync(string? texto, int pagina, int tamano)
    {
        var filas = await _db.QueryAsync("usp_Usuario_Listar", reader => new
        {
            Usuario = MapearUsuario(reader),
            TotalFilas = reader.GetInt32(reader.GetOrdinal("TotalFilas"))
        },
            new SqlParameter("@Texto", (object?)texto ?? DBNull.Value),
            new SqlParameter("@Pagina", pagina),
            new SqlParameter("@Tamano", tamano));

        return new PagedResult<UsuarioDto>
        {
            Items = filas.Select(fila => fila.Usuario).ToList(),
            Pagina = pagina,
            Tamano = tamano,
            TotalFilas = filas.Count == 0 ? 0 : filas[0].TotalFilas
        };
    }

    public Task<UsuarioDto?> ObtenerAsync(int idUsuario)
    {
        return _db.QuerySingleAsync("usp_Usuario_Obtener", MapearUsuario,
            new SqlParameter("@IdUsuario", idUsuario));
    }

    public Task<List<PerfilDto>> ListarPerfilesAsync()
    {
        return _db.QueryAsync("usp_Perfil_Listar", reader => new PerfilDto
        {
            IdPerfil = reader.GetInt32(reader.GetOrdinal("IdPerfil")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre"))
        });
    }

    public Task<List<UsuarioComboDto>> ListarComboAsync(string? perfil)
    {
        return _db.QueryAsync("usp_Usuario_Combo", reader => new UsuarioComboDto
        {
            IdUsuario = reader.GetInt32(reader.GetOrdinal("IdUsuario")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Perfil = reader.GetString(reader.GetOrdinal("Perfil"))
        }, new SqlParameter("@Perfil", (object?)perfil ?? DBNull.Value));
    }

    public async Task<int> InsertarAsync(UsuarioRequest request, string claveHash)
    {
        return await _db.ScalarAsync<int>("usp_Usuario_Insertar",
            new SqlParameter("@IdPerfil", request.IdPerfil),
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Correo", request.Correo.Trim()),
            new SqlParameter("@ClaveHash", claveHash),
            new SqlParameter("@Estado", request.Estado));
    }

    public async Task ActualizarAsync(int idUsuario, UsuarioRequest request, string? claveHash)
    {
        await _db.ScalarAsync<int>("usp_Usuario_Actualizar",
            new SqlParameter("@IdUsuario", idUsuario),
            new SqlParameter("@IdPerfil", request.IdPerfil),
            new SqlParameter("@Nombre", request.Nombre.Trim()),
            new SqlParameter("@Correo", request.Correo.Trim()),
            new SqlParameter("@ClaveHash", (object?)claveHash ?? DBNull.Value),
            new SqlParameter("@Estado", request.Estado));
    }

    public async Task EliminarAsync(int idUsuario)
    {
        await _db.ScalarAsync<int>("usp_Usuario_Eliminar",
            new SqlParameter("@IdUsuario", idUsuario));
    }

    private static UsuarioDto MapearUsuario(SqlDataReader reader)
    {
        return new UsuarioDto
        {
            IdUsuario = reader.GetInt32(reader.GetOrdinal("IdUsuario")),
            IdPerfil = reader.GetInt32(reader.GetOrdinal("IdPerfil")),
            Perfil = reader.GetString(reader.GetOrdinal("Perfil")),
            Nombre = reader.GetString(reader.GetOrdinal("Nombre")),
            Correo = reader.GetString(reader.GetOrdinal("Correo")),
            Estado = reader.GetBoolean(reader.GetOrdinal("Estado"))
        };
    }
}
