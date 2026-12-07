using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class UsuariosController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
