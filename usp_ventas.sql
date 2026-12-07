USE BD_YipisPuntoHelado;
GO

IF OBJECT_ID(N'dbo.usp_RegistrarVenta', N'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_RegistrarVenta;
GO

CREATE PROCEDURE dbo.usp_RegistrarVenta
    @IdCliente INT,
    @IdUsuario INT,
    @DetalleJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @Items TABLE (
            IdProducto INT NOT NULL,
            Cantidad INT NOT NULL
        );

        INSERT INTO @Items (IdProducto, Cantidad)
        SELECT IdProducto, Cantidad
        FROM OPENJSON(@DetalleJson)
        WITH (
            IdProducto INT '$.IdProducto',
            Cantidad INT '$.Cantidad'
        );

        IF NOT EXISTS (SELECT 1 FROM @Items)
        BEGIN
            ROLLBACK TRANSACTION;
            RAISERROR(N'400|El carrito no contiene productos.', 16, 1);
            RETURN;
        END

        IF EXISTS (SELECT 1 FROM @Items WHERE Cantidad <= 0)
        BEGIN
            ROLLBACK TRANSACTION;
            RAISERROR(N'400|La cantidad de cada producto debe ser mayor a cero.', 16, 1);
            RETURN;
        END

        DECLARE @ItemsAgrupados TABLE (
            IdProducto INT PRIMARY KEY,
            Cantidad INT NOT NULL
        );

        INSERT INTO @ItemsAgrupados (IdProducto, Cantidad)
        SELECT IdProducto, SUM(Cantidad)
        FROM @Items
        GROUP BY IdProducto;

        IF EXISTS (
            SELECT 1
            FROM @ItemsAgrupados i
            LEFT JOIN dbo.Producto p ON p.IdProducto = i.IdProducto
            WHERE p.IdProducto IS NULL
        )
        BEGIN
            ROLLBACK TRANSACTION;
            RAISERROR(N'400|Uno o más productos enviados no existen.', 16, 1);
            RETURN;
        END

        DECLARE @ProductoSinStock NVARCHAR(200);

        SELECT TOP 1 @ProductoSinStock = p.Nombre
        FROM @ItemsAgrupados i
        INNER JOIN dbo.Producto p WITH (UPDLOCK, ROWLOCK)
            ON p.IdProducto = i.IdProducto
        WHERE p.Estado = 0 OR p.Stock < i.Cantidad;

        IF @ProductoSinStock IS NOT NULL
        BEGIN
            DECLARE @MsgStock NVARCHAR(300) = CONCAT(N'409|Stock insuficiente para el producto: ', @ProductoSinStock);
            ROLLBACK TRANSACTION;
            RAISERROR(@MsgStock, 16, 1);
            RETURN;
        END

        DECLARE @Total DECIMAL(12, 2);

        SELECT @Total = SUM(CAST(i.Cantidad * p.Precio AS DECIMAL(12, 2)))
        FROM @ItemsAgrupados i
        INNER JOIN dbo.Producto p ON p.IdProducto = i.IdProducto;

        DECLARE @IdVenta INT;

        INSERT INTO dbo.Venta (IdCliente, IdUsuario, Fecha, Total, Estado)
        VALUES (@IdCliente, @IdUsuario, GETDATE(), @Total, 'Registrada');

        SET @IdVenta = SCOPE_IDENTITY();

        INSERT INTO dbo.DetalleVenta (IdVenta, IdProducto, Cantidad, PrecioUnitario, Subtotal)
        SELECT
            @IdVenta,
            i.IdProducto,
            i.Cantidad,
            p.Precio,
            CAST(i.Cantidad * p.Precio AS DECIMAL(12, 2))
        FROM @ItemsAgrupados i
        INNER JOIN dbo.Producto p ON p.IdProducto = i.IdProducto;

        UPDATE p
        SET p.Stock = p.Stock - i.Cantidad
        FROM dbo.Producto p
        INNER JOIN @ItemsAgrupados i ON i.IdProducto = p.IdProducto;

        INSERT INTO dbo.MovimientoInventario (IdProducto, IdUsuario, Tipo, Cantidad, Fecha, Motivo)
        SELECT
            i.IdProducto,
            @IdUsuario,
            'Salida',
            i.Cantidad,
            GETDATE(),
            CONCAT(N'Venta #', @IdVenta)
        FROM @ItemsAgrupados i;

        COMMIT TRANSACTION;

        SELECT
            @IdVenta AS IdVenta,
            @Total AS Total,
            'Registrada' AS Estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();

        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END;
GO