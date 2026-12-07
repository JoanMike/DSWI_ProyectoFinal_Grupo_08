USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_ValidarUsuario
    @Correo VARCHAR(120)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.IdUsuario,
        u.IdPerfil,
        u.Nombre,
        u.Correo,
        u.ClaveHash,
        u.Estado,
        p.Nombre AS Perfil,
        c.IdCliente
    FROM dbo.Usuario u
    INNER JOIN dbo.Perfil p ON p.IdPerfil = u.IdPerfil
    LEFT JOIN dbo.Cliente c ON c.IdUsuario = u.IdUsuario
    WHERE u.Correo = @Correo;
END
GO
