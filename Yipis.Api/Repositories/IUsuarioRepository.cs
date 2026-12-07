using Yipis.Api.Dtos.Comunes;
using Yipis.Api.Dtos.Usuarios;
using Yipis.Api.Models;

namespace Yipis.Api.Repositories;

public interface IUsuarioRepository
{
    Task<UsuarioLogin?> ObtenerPorCorreoAsync(string correo);
    Task<PagedResult<UsuarioDto>> ListarAsync(string? texto, int pagina, int tamano);
    Task<UsuarioDto?> ObtenerAsync(int idUsuario);
    Task<List<PerfilDto>> ListarPerfilesAsync();
    Task<List<UsuarioComboDto>> ListarComboAsync(string? perfil);
    Task<int> InsertarAsync(UsuarioRequest request, string claveHash);
    Task ActualizarAsync(int idUsuario, UsuarioRequest request, string? claveHash);
    Task EliminarAsync(int idUsuario);
}
