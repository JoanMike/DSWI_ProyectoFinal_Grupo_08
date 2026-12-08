using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class InventarioController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
