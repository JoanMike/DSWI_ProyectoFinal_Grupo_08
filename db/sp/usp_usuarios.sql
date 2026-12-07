USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Listar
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
        u.IdUsuario,
        u.IdPerfil,
        p.Nombre AS Perfil,
        u.Nombre,
        u.Correo,
        u.Estado,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Usuario u
    INNER JOIN dbo.Perfil p ON p.IdPerfil = u.IdPerfil
    WHERE (@Texto IS NULL OR @Texto = ''
        OR u.Nombre LIKE '%' + @Texto + '%'
        OR u.Correo LIKE '%' + @Texto + '%')
    ORDER BY u.Nombre, u.IdUsuario
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Obtener
    @IdUsuario INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.IdUsuario,
        u.IdPerfil,
        p.Nombre AS Perfil,
        u.Nombre,
        u.Correo,
        u.Estado
    FROM dbo.Usuario u
    INNER JOIN dbo.Perfil p ON p.IdPerfil = u.IdPerfil
    WHERE u.IdUsuario = @IdUsuario;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Perfil_Listar
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.IdPerfil,
        p.Nombre
    FROM dbo.Perfil p
    ORDER BY p.IdPerfil;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Combo
    @Perfil VARCHAR(30) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.IdUsuario,
        u.Nombre,
        p.Nombre AS Perfil
    FROM dbo.Usuario u
    INNER JOIN dbo.Perfil p ON p.IdPerfil = u.IdPerfil
    WHERE u.Estado = 1
      AND (@Perfil IS NULL OR @Perfil = '' OR p.Nombre = @Perfil)
    ORDER BY u.Nombre, u.IdUsuario;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Insertar
    @IdPerfil INT,
    @Nombre VARCHAR(100),
    @Correo VARCHAR(120),
    @ClaveHash VARCHAR(255),
    @Estado BIT = 1
AS
BEGIN
    SET NOCOUNT ON;

    SET @Nombre = LTRIM(RTRIM(@Nombre));
    SET @Correo = LTRIM(RTRIM(@Correo));

    IF NOT EXISTS (SELECT 1 FROM dbo.Perfil WHERE IdPerfil = @IdPerfil)
        THROW 50005, 'El perfil no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.Usuario WHERE Correo = @Correo)
        THROW 50003, 'El correo ya está registrado.', 1;

    INSERT INTO dbo.Usuario (IdPerfil, Nombre, Correo, ClaveHash, Estado)
    VALUES (@IdPerfil, @Nombre, @Correo, @ClaveHash, @Estado);

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS IdUsuario;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Actualizar
    @IdUsuario INT,
    @IdPerfil INT,
    @Nombre VARCHAR(100),
    @Correo VARCHAR(120),
    @ClaveHash VARCHAR(255) = NULL,
    @Estado BIT
AS
BEGIN
    SET NOCOUNT ON;

    SET @Nombre = LTRIM(RTRIM(@Nombre));
    SET @Correo = LTRIM(RTRIM(@Correo));

    IF NOT EXISTS (SELECT 1 FROM dbo.Perfil WHERE IdPerfil = @IdPerfil)
        THROW 50005, 'El perfil no existe.', 1;

    IF EXISTS (
        SELECT 1
        FROM dbo.Usuario
        WHERE Correo = @Correo
          AND IdUsuario <> @IdUsuario)
        THROW 50003, 'El correo ya está registrado.', 1;

    UPDATE dbo.Usuario
    SET IdPerfil = @IdPerfil,
        Nombre = @Nombre,
        Correo = @Correo,
        ClaveHash = COALESCE(@ClaveHash, ClaveHash),
        Estado = @Estado
    WHERE IdUsuario = @IdUsuario;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El usuario no existe.', 1;

    SELECT @Filas AS Filas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Usuario_Eliminar
    @IdUsuario INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Usuario
    SET Estado = 0
    WHERE IdUsuario = @IdUsuario;

    DECLARE @Filas INT = @@ROWCOUNT;

    IF @Filas = 0
        THROW 50004, 'El usuario no existe.', 1;

    SELECT @Filas AS Filas;
END
GO
