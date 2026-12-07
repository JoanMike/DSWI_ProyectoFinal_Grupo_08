using Microsoft.Data.SqlClient;

namespace Yipis.Api.Data;

public interface IDbHelper
{
    Task<List<T>> QueryAsync<T>(string procedimiento, Func<SqlDataReader, T> map, params SqlParameter[] parametros);
    Task<T?> QuerySingleAsync<T>(string procedimiento, Func<SqlDataReader, T> map, params SqlParameter[] parametros);
    Task<int> ExecuteAsync(string procedimiento, params SqlParameter[] parametros);
    Task<T?> ScalarAsync<T>(string procedimiento, params SqlParameter[] parametros);
}
