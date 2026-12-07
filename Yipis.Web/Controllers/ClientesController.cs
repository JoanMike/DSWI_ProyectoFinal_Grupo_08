using Microsoft.AspNetCore.Mvc;

namespace Yipis.Web.Controllers;

public class ClientesController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
