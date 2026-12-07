USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Listar
    @Texto VARCHAR(120) = NULL,
    @IdCategoria INT = NULL,
    @Pagina INT = 1,
    @Tamano INT = 10
AS
BEGIN
    SET NOCOUNT ON;

    IF @Pagina IS NULL OR @Pagina < 1 SET @Pagina = 1;
    IF @Tamano IS NULL OR @Tamano < 1 SET @Tamano = 10;
    IF @Tamano > 50 SET @Tamano = 50;

    SELECT
        p.IdProducto,
        p.IdCategoria,
        c.Nombre AS Categoria,
        p.Nombre,
        p.Precio,
        p.Stock,
        p.StockMinimo,
        p.Estado,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Producto p
    INNER JOIN dbo.Categoria c ON c.IdCategoria = p.IdCategoria
    WHERE p.Estado = 1
      AND (@IdCategoria IS NULL OR p.IdCategoria = @IdCategoria)
      AND (@Texto IS NULL OR @Texto = '' OR p.Nombre LIKE '%' + @Texto + '%')
    ORDER BY p.Nombre, p.IdProducto
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Obtener
    @IdProducto INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.IdProducto,
        p.IdCategoria,
        c.Nombre AS Categoria,
        p.Nombre,
        p.Precio,
        p.Stock,
        p.StockMinimo,
        p.Estado
    FROM dbo.Producto p
    INNER JOIN dbo.Categoria c ON c.IdCategoria = p.IdCategoria
    WHERE p.IdProducto = @IdProducto
      AND p.Estado = 1;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Stock
    @IdProducto INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.IdProducto,
        p.Stock,
        p.Estado
    FROM dbo.Producto p
    WHERE p.IdProducto = @IdProducto;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Insertar
    @IdCategoria INT,
    @Nombre VARCHAR(120),
    @Precio DECIMAL(10,2),
    @Stock INT,
    @StockMinimo INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.Categoria WHERE IdCategoria = @IdCategoria AND Estado = 1)
        THROW 50002, 'La categoría no existe o está inactiva.', 1;

    INSERT INTO dbo.Producto (IdCategoria, Nombre, Precio, Stock, StockMinimo, Estado)
    VALUES (@IdCategoria, LTRIM(RTRIM(@Nombre)), @Precio, @Stock, @StockMinimo, 1);

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS IdProducto;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Actualizar
    @IdProducto INT,
    @IdCategoria INT,
    @Nombre VARCHAR(120),
    @Precio DECIMAL(10,2),
    @StockMinimo INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.Categoria WHERE IdCategoria = @IdCategoria AND Estado = 1)
        THROW 50002, 'La categoría no existe o está inactiva.', 1;

    UPDATE dbo.Producto
    SET IdCategoria = @IdCategoria,
        Nombre = LTRIM(RTRIM(@Nombre)),
        Precio = @Precio,
        StockMinimo = @StockMinimo
    WHERE IdProducto = @IdProducto
      AND Estado = 1;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El producto no existe.', 1;

    SELECT @Filas AS Filas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Producto_Eliminar
    @IdProducto INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Producto
    SET Estado = 0
    WHERE IdProducto = @IdProducto
      AND Estado = 1;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El producto no existe.', 1;

    SELECT @Filas AS Filas;
END
GO
