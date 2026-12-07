USE YipisDB;
GO

SELECT 'Tablas' AS Elemento, COUNT(*) AS Cantidad FROM sys.tables WHERE schema_id = SCHEMA_ID('dbo')
UNION ALL
SELECT 'Procedimientos', COUNT(*) FROM sys.procedures WHERE schema_id = SCHEMA_ID('dbo')
UNION ALL
SELECT 'Perfiles', COUNT(*) FROM dbo.Perfil
UNION ALL
SELECT 'Usuarios', COUNT(*) FROM dbo.Usuario
UNION ALL
SELECT 'Clientes', COUNT(*) FROM dbo.Cliente
UNION ALL
SELECT 'Categorias', COUNT(*) FROM dbo.Categoria
UNION ALL
SELECT 'Productos', COUNT(*) FROM dbo.Producto
UNION ALL
SELECT 'Ventas', COUNT(*) FROM dbo.Venta;
GO
