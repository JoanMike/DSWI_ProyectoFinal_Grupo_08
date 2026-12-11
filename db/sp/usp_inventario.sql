USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_IngresoStock
    @IdProducto INT,
    @IdUsuario INT,
    @Cantidad INT,
    @Motivo VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Cantidad IS NULL OR @Cantidad <= 0
        THROW 50005, 'La cantidad debe ser mayor a cero.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Usuario WHERE IdUsuario = @IdUsuario AND Estado = 1)
        THROW 50005, 'El usuario no existe o está inactivo.', 1;

    BEGIN TRY
        BEGIN TRAN;

        DECLARE @StockActual INT;
        DECLARE @StockNuevo INT;

        SELECT @StockActual = p.Stock
        FROM dbo.Producto p WITH (UPDLOCK, HOLDLOCK)
        WHERE p.IdProducto = @IdProducto
          AND p.Estado = 1;

        IF @StockActual IS NULL
            THROW 50004, 'El producto no existe.', 1;

        IF CAST(@StockActual AS BIGINT) + @Cantidad > 2147483647
            THROW 50005, 'La cantidad supera el stock máximo permitido.', 1;

        SET @StockNuevo = @StockActual + @Cantidad;

        UPDATE dbo.Producto
        SET Stock = @StockNuevo
        WHERE IdProducto = @IdProducto;

        INSERT INTO dbo.MovimientoInventario (IdProducto, IdUsuario, Tipo, Cantidad, Fecha, Motivo)
        VALUES (
            @IdProducto,
            @IdUsuario,
            'Ingreso',
            @Cantidad,
            GETDATE(),
            COALESCE(NULLIF(LTRIM(RTRIM(@Motivo)), ''), 'Ingreso de stock'));

        COMMIT TRAN;

        SELECT @StockNuevo AS StockNuevo;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRAN;

        THROW;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Stock_Bajo
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.IdProducto,
        p.Nombre,
        c.Nombre AS Categoria,
        p.Stock,
        p.StockMinimo
    FROM dbo.Producto p
    INNER JOIN dbo.Categoria c ON c.IdCategoria = p.IdCategoria
    WHERE p.Estado = 1
      AND p.Stock <= p.StockMinimo
    ORDER BY p.Stock, p.Nombre;
END
GO
