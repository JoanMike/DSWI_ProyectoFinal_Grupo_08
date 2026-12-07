USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Listar
    @Texto VARCHAR(120) = NULL,
    @Pagina INT = 1,
    @Tamano INT = 10
AS
BEGIN
    SET NOCOUNT ON;

    IF @Pagina IS NULL OR @Pagina < 1 SET @Pagina = 1;
    IF @Tamano IS NULL OR @Tamano < 1 SET @Tamano = 10;
    IF @Tamano > 50 SET @Tamano = 50;

    SELECT
        c.IdCliente,
        c.IdUsuario,
        c.Documento,
        c.Nombres,
        c.Telefono,
        c.Correo,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Cliente c
    WHERE (@Texto IS NULL OR @Texto = ''
        OR c.Documento LIKE '%' + @Texto + '%'
        OR c.Nombres LIKE '%' + @Texto + '%'
        OR ISNULL(c.Correo, '') LIKE '%' + @Texto + '%')
    ORDER BY c.Nombres, c.IdCliente
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Obtener
    @IdCliente INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.IdCliente,
        c.IdUsuario,
        c.Documento,
        c.Nombres,
        c.Telefono,
        c.Correo
    FROM dbo.Cliente c
    WHERE c.IdCliente = @IdCliente;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Combo
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.IdCliente,
        c.Documento,
        c.Nombres
    FROM dbo.Cliente c
    ORDER BY c.Nombres, c.IdCliente;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Insertar
    @Documento VARCHAR(11),
    @Nombres VARCHAR(120),
    @Telefono VARCHAR(15) = NULL,
    @Correo VARCHAR(120) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SET @Documento = LTRIM(RTRIM(@Documento));
    SET @Nombres = LTRIM(RTRIM(@Nombres));
    SET @Telefono = NULLIF(LTRIM(RTRIM(@Telefono)), '');
    SET @Correo = NULLIF(LTRIM(RTRIM(@Correo)), '');

    IF EXISTS (SELECT 1 FROM dbo.Cliente WHERE Documento = @Documento)
        THROW 50003, 'El documento ya está registrado.', 1;

    INSERT INTO dbo.Cliente (Documento, Nombres, Telefono, Correo)
    VALUES (@Documento, @Nombres, @Telefono, @Correo);

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS IdCliente;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Actualizar
    @IdCliente INT,
    @Documento VARCHAR(11),
    @Nombres VARCHAR(120),
    @Telefono VARCHAR(15) = NULL,
    @Correo VARCHAR(120) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SET @Documento = LTRIM(RTRIM(@Documento));
    SET @Nombres = LTRIM(RTRIM(@Nombres));
    SET @Telefono = NULLIF(LTRIM(RTRIM(@Telefono)), '');
    SET @Correo = NULLIF(LTRIM(RTRIM(@Correo)), '');

    IF EXISTS (
        SELECT 1
        FROM dbo.Cliente
        WHERE Documento = @Documento
          AND IdCliente <> @IdCliente)
        THROW 50003, 'El documento ya está registrado.', 1;

    UPDATE dbo.Cliente
    SET Documento = @Documento,
        Nombres = @Nombres,
        Telefono = @Telefono,
        Correo = @Correo
    WHERE IdCliente = @IdCliente;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El cliente no existe.', 1;

    SELECT @Filas AS Filas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Cliente_Eliminar
    @IdCliente INT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM dbo.Venta WHERE IdCliente = @IdCliente)
        THROW 50003, 'No se puede eliminar un cliente con ventas registradas.', 1;

    DELETE FROM dbo.Cliente
    WHERE IdCliente = @IdCliente;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El cliente no existe.', 1;

    SELECT @Filas AS Filas;
END
GO
