using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class CuentaController : Controller
{
    [HttpGet]
    public IActionResult Login()
    {
        return View();
    }
}
