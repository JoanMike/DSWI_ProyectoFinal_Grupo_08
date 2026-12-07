using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class ProductosController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
