using Yipis.Api.Models;

namespace Yipis.Api.Repositories;

public interface IUsuarioRepository
{
    Task<UsuarioLogin?> ObtenerPorCorreoAsync(string correo);
}
