using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class ReportesController : Controller
{
    public IActionResult Ventas()
    {
        return View();
    }

    public IActionResult Inventario()
    {
        return View();
    }
}
