USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Reporte_Inventario
    @IdCategoria INT = NULL,
    @Texto VARCHAR(120) = NULL,
    @SoloStockBajo BIT = 0,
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
        p.Nombre,
        c.Nombre AS Categoria,
        p.Precio,
        p.Stock,
        p.StockMinimo,
        CAST(CASE WHEN p.Stock <= p.StockMinimo THEN 1 ELSE 0 END AS BIT) AS BajoStock,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Producto p
    INNER JOIN dbo.Categoria c ON c.IdCategoria = p.IdCategoria
    WHERE p.Estado = 1
      AND c.Estado = 1
      AND (@IdCategoria IS NULL OR p.IdCategoria = @IdCategoria)
      AND (@Texto IS NULL OR @Texto = '' OR p.Nombre LIKE '%' + @Texto + '%')
      AND (@SoloStockBajo = 0 OR p.Stock <= p.StockMinimo)
    ORDER BY p.Nombre, p.IdProducto
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO
