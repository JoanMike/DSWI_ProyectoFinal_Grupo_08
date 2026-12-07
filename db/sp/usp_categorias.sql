USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Listar
    @Texto VARCHAR(80) = NULL,
    @Pagina INT = 1,
    @Tamano INT = 10
AS
BEGIN
    SET NOCOUNT ON;

    IF @Pagina IS NULL OR @Pagina < 1 SET @Pagina = 1;
    IF @Tamano IS NULL OR @Tamano < 1 SET @Tamano = 10;
    IF @Tamano > 50 SET @Tamano = 50;

    SELECT
        c.IdCategoria,
        c.Nombre,
        c.Estado,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Categoria c
    WHERE (@Texto IS NULL OR @Texto = '' OR c.Nombre LIKE '%' + @Texto + '%')
    ORDER BY c.Nombre, c.IdCategoria
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Obtener
    @IdCategoria INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.IdCategoria,
        c.Nombre,
        c.Estado
    FROM dbo.Categoria c
    WHERE c.IdCategoria = @IdCategoria;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Combo
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.IdCategoria,
        c.Nombre
    FROM dbo.Categoria c
    WHERE c.Estado = 1
    ORDER BY c.Nombre;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Insertar
    @Nombre VARCHAR(80),
    @Estado BIT = 1
AS
BEGIN
    SET NOCOUNT ON;

    SET @Nombre = LTRIM(RTRIM(@Nombre));

    IF EXISTS (SELECT 1 FROM dbo.Categoria WHERE Nombre = @Nombre)
        THROW 50003, 'La categoría ya está registrada.', 1;

    INSERT INTO dbo.Categoria (Nombre, Estado)
    VALUES (@Nombre, @Estado);

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS IdCategoria;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Actualizar
    @IdCategoria INT,
    @Nombre VARCHAR(80),
    @Estado BIT
AS
BEGIN
    SET NOCOUNT ON;

    SET @Nombre = LTRIM(RTRIM(@Nombre));

    IF EXISTS (
        SELECT 1
        FROM dbo.Categoria
        WHERE Nombre = @Nombre
          AND IdCategoria <> @IdCategoria)
        THROW 50003, 'La categoría ya está registrada.', 1;

    IF @Estado = 0 AND EXISTS (
        SELECT 1
        FROM dbo.Producto
        WHERE IdCategoria = @IdCategoria
          AND Estado = 1)
        THROW 50003, 'No se puede desactivar una categoría con productos activos.', 1;

    UPDATE dbo.Categoria
    SET Nombre = @Nombre,
        Estado = @Estado
    WHERE IdCategoria = @IdCategoria;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'La categoría no existe.', 1;

    SELECT @Filas AS Filas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Categoria_Eliminar
    @IdCategoria INT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM dbo.Producto
        WHERE IdCategoria = @IdCategoria
          AND Estado = 1)
        THROW 50003, 'No se puede eliminar una categoría con productos activos.', 1;

    UPDATE dbo.Categoria
    SET Estado = 0
    WHERE IdCategoria = @IdCategoria;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'La categoría no existe.', 1;

    SELECT @Filas AS Filas;
END
GO
