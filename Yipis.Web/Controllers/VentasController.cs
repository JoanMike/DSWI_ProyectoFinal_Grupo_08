using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class VentasController : Controller
{
    public IActionResult Comprobante(int? id)
    {
        ViewBag.VentaId = id;
        return View();
    }

    public IActionResult MisCompras()
    {
        return View();
    }
}
