using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class CatalogoController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
