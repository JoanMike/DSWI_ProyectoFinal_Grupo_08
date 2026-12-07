using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class CategoriasController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
