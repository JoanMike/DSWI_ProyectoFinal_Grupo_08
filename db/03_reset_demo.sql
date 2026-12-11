USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

DELETE FROM dbo.MovimientoInventario;
DELETE FROM dbo.DetalleVenta;
DELETE FROM dbo.Venta;
DELETE FROM dbo.Cliente;
DELETE FROM dbo.Producto;
DELETE FROM dbo.Categoria;
DELETE FROM dbo.Usuario;
DELETE FROM dbo.Perfil;
GO

DBCC CHECKIDENT ('dbo.MovimientoInventario', RESEED, 0);
DBCC CHECKIDENT ('dbo.DetalleVenta', RESEED, 0);
DBCC CHECKIDENT ('dbo.Venta', RESEED, 0);
DBCC CHECKIDENT ('dbo.Cliente', RESEED, 0);
DBCC CHECKIDENT ('dbo.Producto', RESEED, 0);
DBCC CHECKIDENT ('dbo.Categoria', RESEED, 0);
DBCC CHECKIDENT ('dbo.Usuario', RESEED, 0);
DBCC CHECKIDENT ('dbo.Perfil', RESEED, 0);
GO
