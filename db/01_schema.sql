SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
GO

IF DB_ID('YipisDB') IS NULL
BEGIN
    CREATE DATABASE YipisDB;
END
GO

USE YipisDB;
GO

IF OBJECT_ID('dbo.Perfil', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Perfil
    (
        IdPerfil INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Perfil PRIMARY KEY,
        Nombre VARCHAR(30) NOT NULL CONSTRAINT UQ_Perfil_Nombre UNIQUE
    );
END
GO

IF OBJECT_ID('dbo.Usuario', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Usuario
    (
        IdUsuario INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Usuario PRIMARY KEY,
        IdPerfil INT NOT NULL,
        Nombre VARCHAR(100) NOT NULL,
        Correo VARCHAR(120) NOT NULL CONSTRAINT UQ_Usuario_Correo UNIQUE,
        ClaveHash VARCHAR(255) NOT NULL,
        Estado BIT NOT NULL CONSTRAINT DF_Usuario_Estado DEFAULT (1),
        CONSTRAINT FK_Usuario_Perfil FOREIGN KEY (IdPerfil) REFERENCES dbo.Perfil (IdPerfil)
    );
END
GO

IF OBJECT_ID('dbo.Cliente', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Cliente
    (
        IdCliente INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Cliente PRIMARY KEY,
        IdUsuario INT NULL,
        Documento VARCHAR(11) NOT NULL CONSTRAINT UQ_Cliente_Documento UNIQUE,
        Nombres VARCHAR(120) NOT NULL,
        Telefono VARCHAR(15) NULL,
        Correo VARCHAR(120) NULL,
        CONSTRAINT FK_Cliente_Usuario FOREIGN KEY (IdUsuario) REFERENCES dbo.Usuario (IdUsuario)
    );
END
GO

IF OBJECT_ID('dbo.Categoria', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Categoria
    (
        IdCategoria INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Categoria PRIMARY KEY,
        Nombre VARCHAR(80) NOT NULL CONSTRAINT UQ_Categoria_Nombre UNIQUE,
        Estado BIT NOT NULL CONSTRAINT DF_Categoria_Estado DEFAULT (1)
    );
END
GO

IF OBJECT_ID('dbo.Producto', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Producto
    (
        IdProducto INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Producto PRIMARY KEY,
        IdCategoria INT NOT NULL,
        Nombre VARCHAR(120) NOT NULL,
        Precio DECIMAL(10,2) NOT NULL CONSTRAINT CK_Producto_Precio CHECK (Precio >= 0),
        Stock INT NOT NULL CONSTRAINT DF_Producto_Stock DEFAULT (0) CONSTRAINT CK_Producto_Stock CHECK (Stock >= 0),
        StockMinimo INT NOT NULL CONSTRAINT DF_Producto_StockMinimo DEFAULT (0) CONSTRAINT CK_Producto_StockMinimo CHECK (StockMinimo >= 0),
        Estado BIT NOT NULL CONSTRAINT DF_Producto_Estado DEFAULT (1),
        CONSTRAINT FK_Producto_Categoria FOREIGN KEY (IdCategoria) REFERENCES dbo.Categoria (IdCategoria)
    );
END
GO

IF OBJECT_ID('dbo.Venta', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Venta
    (
        IdVenta INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Venta PRIMARY KEY,
        IdCliente INT NOT NULL,
        IdUsuario INT NOT NULL,
        Fecha DATETIME NOT NULL CONSTRAINT DF_Venta_Fecha DEFAULT (GETDATE()),
        Total DECIMAL(12,2) NOT NULL CONSTRAINT CK_Venta_Total CHECK (Total >= 0),
        Estado VARCHAR(20) NOT NULL CONSTRAINT DF_Venta_Estado DEFAULT ('Registrada') CONSTRAINT CK_Venta_Estado CHECK (Estado IN ('Registrada', 'Anulada')),
        CONSTRAINT FK_Venta_Cliente FOREIGN KEY (IdCliente) REFERENCES dbo.Cliente (IdCliente),
        CONSTRAINT FK_Venta_Usuario FOREIGN KEY (IdUsuario) REFERENCES dbo.Usuario (IdUsuario)
    );
END
GO

IF OBJECT_ID('dbo.DetalleVenta', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DetalleVenta
    (
        IdDetalle INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DetalleVenta PRIMARY KEY,
        IdVenta INT NOT NULL,
        IdProducto INT NOT NULL,
        Cantidad INT NOT NULL CONSTRAINT CK_DetalleVenta_Cantidad CHECK (Cantidad > 0),
        PrecioUnitario DECIMAL(10,2) NOT NULL CONSTRAINT CK_DetalleVenta_Precio CHECK (PrecioUnitario >= 0),
        Subtotal DECIMAL(12,2) NOT NULL CONSTRAINT CK_DetalleVenta_Subtotal CHECK (Subtotal >= 0),
        CONSTRAINT FK_DetalleVenta_Venta FOREIGN KEY (IdVenta) REFERENCES dbo.Venta (IdVenta),
        CONSTRAINT FK_DetalleVenta_Producto FOREIGN KEY (IdProducto) REFERENCES dbo.Producto (IdProducto)
    );
END
GO

IF OBJECT_ID('dbo.MovimientoInventario', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.MovimientoInventario
    (
        IdMovimiento INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_MovimientoInventario PRIMARY KEY,
        IdProducto INT NOT NULL,
        IdUsuario INT NOT NULL,
        Tipo VARCHAR(10) NOT NULL CONSTRAINT CK_MovimientoInventario_Tipo CHECK (Tipo IN ('Ingreso', 'Salida')),
        Cantidad INT NOT NULL CONSTRAINT CK_MovimientoInventario_Cantidad CHECK (Cantidad > 0),
        Fecha DATETIME NOT NULL CONSTRAINT DF_MovimientoInventario_Fecha DEFAULT (GETDATE()),
        Motivo VARCHAR(150) NULL,
        CONSTRAINT FK_MovimientoInventario_Producto FOREIGN KEY (IdProducto) REFERENCES dbo.Producto (IdProducto),
        CONSTRAINT FK_MovimientoInventario_Usuario FOREIGN KEY (IdUsuario) REFERENCES dbo.Usuario (IdUsuario)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_Cliente_IdUsuario' AND object_id = OBJECT_ID('dbo.Cliente'))
BEGIN
    CREATE UNIQUE INDEX UX_Cliente_IdUsuario ON dbo.Cliente (IdUsuario) WHERE IdUsuario IS NOT NULL;
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Producto_IdCategoria' AND object_id = OBJECT_ID('dbo.Producto'))
BEGIN
    CREATE INDEX IX_Producto_IdCategoria ON dbo.Producto (IdCategoria);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Producto_Estado_Stock' AND object_id = OBJECT_ID('dbo.Producto'))
BEGIN
    CREATE INDEX IX_Producto_Estado_Stock ON dbo.Producto (Estado, Stock);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Venta_Fecha' AND object_id = OBJECT_ID('dbo.Venta'))
BEGIN
    CREATE INDEX IX_Venta_Fecha ON dbo.Venta (Fecha);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Venta_IdCliente' AND object_id = OBJECT_ID('dbo.Venta'))
BEGIN
    CREATE INDEX IX_Venta_IdCliente ON dbo.Venta (IdCliente);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Venta_IdUsuario' AND object_id = OBJECT_ID('dbo.Venta'))
BEGIN
    CREATE INDEX IX_Venta_IdUsuario ON dbo.Venta (IdUsuario);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_DetalleVenta_IdVenta' AND object_id = OBJECT_ID('dbo.DetalleVenta'))
BEGIN
    CREATE INDEX IX_DetalleVenta_IdVenta ON dbo.DetalleVenta (IdVenta);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_MovimientoInventario_IdProducto_Fecha' AND object_id = OBJECT_ID('dbo.MovimientoInventario'))
BEGIN
    CREATE INDEX IX_MovimientoInventario_IdProducto_Fecha ON dbo.MovimientoInventario (IdProducto, Fecha);
END
GO
