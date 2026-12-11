USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Catalogo_Listar
    @IdCategoria INT = NULL,
    @Texto VARCHAR(120) = NULL,
    @Pagina INT = 1,
    @Tamano INT = 12
AS
BEGIN
    SET NOCOUNT ON;

    IF @Pagina IS NULL OR @Pagina < 1 SET @Pagina = 1;
    IF @Tamano IS NULL OR @Tamano < 1 SET @Tamano = 12;
    IF @Tamano > 50 SET @Tamano = 50;

    SELECT
        p.IdProducto,
        p.IdCategoria,
        c.Nombre AS Categoria,
        p.Nombre,
        p.Precio,
        p.Stock,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Producto p
    INNER JOIN dbo.Categoria c ON c.IdCategoria = p.IdCategoria
    WHERE p.Estado = 1
      AND c.Estado = 1
      AND (@IdCategoria IS NULL OR p.IdCategoria = @IdCategoria)
      AND (@Texto IS NULL OR @Texto = '' OR p.Nombre LIKE '%' + @Texto + '%')
    ORDER BY p.Nombre, p.IdProducto
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO
