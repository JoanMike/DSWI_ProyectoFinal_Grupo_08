USE YipisDB;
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
