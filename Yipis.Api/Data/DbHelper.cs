using System.Data;
using Microsoft.Data.SqlClient;

namespace Yipis.Api.Data;

public class DbHelper : IDbHelper
{
    private readonly string _connectionString;

    public DbHelper(string connectionString)
    {
        _connectionString = connectionString;
    }

    public async Task<List<T>> QueryAsync<T>(string procedimiento, Func<SqlDataReader, T> map, params SqlParameter[] parametros)
    {
        var lista = new List<T>();
        await using var connection = new SqlConnection(_connectionString);
        await using var command = new SqlCommand(procedimiento, connection)
        {
            CommandType = CommandType.StoredProcedure,
            CommandTimeout = 30
        };
        if (parametros.Length > 0)
        {
            command.Parameters.AddRange(parametros);
        }
        await connection.OpenAsync();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            lista.Add(map(reader));
        }
        return lista;
    }

    public async Task<T?> QuerySingleAsync<T>(string procedimiento, Func<SqlDataReader, T> map, params SqlParameter[] parametros)
    {
        var lista = await QueryAsync(procedimiento, map, parametros);
        return lista.FirstOrDefault();
    }

    public async Task<int> ExecuteAsync(string procedimiento, params SqlParameter[] parametros)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = new SqlCommand(procedimiento, connection)
        {
            CommandType = CommandType.StoredProcedure,
            CommandTimeout = 30
        };
        if (parametros.Length > 0)
        {
            command.Parameters.AddRange(parametros);
        }
        await connection.OpenAsync();
        return await command.ExecuteNonQueryAsync();
    }

    public async Task<T?> ScalarAsync<T>(string procedimiento, params SqlParameter[] parametros)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = new SqlCommand(procedimiento, connection)
        {
            CommandType = CommandType.StoredProcedure,
            CommandTimeout = 30
        };
        if (parametros.Length > 0)
        {
            command.Parameters.AddRange(parametros);
        }
        await connection.OpenAsync();
        var resultado = await command.ExecuteScalarAsync();
        if (resultado is null || resultado is DBNull)
        {
            return default;
        }
        var tipo = Nullable.GetUnderlyingType(typeof(T)) ?? typeof(T);
        return (T)Convert.ChangeType(resultado, tipo);
    }
}
