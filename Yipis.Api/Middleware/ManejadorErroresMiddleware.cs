using System.Text.Json;
using Microsoft.Data.SqlClient;
using Yipis.Api.Dtos.Comunes;

namespace Yipis.Api.Middleware;

public class ManejadorErroresMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ManejadorErroresMiddleware> _logger;

    public ManejadorErroresMiddleware(RequestDelegate next, ILogger<ManejadorErroresMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (SqlException ex) when (ex.Number == 50001)
        {
            await EscribirAsync(context, StatusCodes.Status409Conflict, ex.Message);
        }
        catch (SqlException ex) when (ex.Number == 50002)
        {
            await EscribirAsync(context, StatusCodes.Status409Conflict, ex.Message);
        }
        catch (SqlException ex) when (ex.Number == 50003)
        {
            await EscribirAsync(context, StatusCodes.Status409Conflict, ex.Message);
        }
        catch (SqlException ex) when (ex.Number == 50004)
        {
            await EscribirAsync(context, StatusCodes.Status404NotFound, ex.Message);
        }
        catch (SqlException ex) when (ex.Number == 50005)
        {
            await EscribirAsync(context, StatusCodes.Status400BadRequest, ex.Message);
        }
        catch (SqlException ex) when (ex.Number is 2601 or 2627)
        {
            await EscribirAsync(context, StatusCodes.Status409Conflict, "El registro ya existe.");
        }
        catch (SqlException ex)
        {
            _logger.LogError(ex, "Error de SQL Server.");
            await EscribirAsync(context, StatusCodes.Status500InternalServerError, "Ocurrió un error al acceder a la base de datos.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error no controlado.");
            await EscribirAsync(context, StatusCodes.Status500InternalServerError, "Ocurrió un error inesperado.");
        }
    }

    private static async Task EscribirAsync(HttpContext context, int estado, string mensaje)
    {
        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.Clear();
        context.Response.StatusCode = estado;
        context.Response.ContentType = "application/json";
        var json = JsonSerializer.Serialize(new ErrorDto { Mensaje = mensaje }, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });
        await context.Response.WriteAsync(json);
    }
}
