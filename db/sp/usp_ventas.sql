USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

CREATE OR ALTER PROCEDURE dbo.usp_RegistrarVenta
    @IdCliente INT,
    @IdUsuario INT,
    @Items NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        IF @Items IS NULL OR ISJSON(@Items) = 0
            THROW 50005, 'El detalle de la venta no es válido.', 1;

        DECLARE @ItemsLeidos TABLE (
            IdProducto INT NULL,
            Cantidad INT NULL
        );

        INSERT INTO @ItemsLeidos (IdProducto, Cantidad)
        SELECT IdProducto, Cantidad
        FROM OPENJSON(@Items)
        WITH (
            IdProducto INT '$.idProducto',
            Cantidad INT '$.cantidad'
        );

        IF NOT EXISTS (SELECT 1 FROM @ItemsLeidos)
            THROW 50005, 'El carrito no contiene productos.', 1;

        IF EXISTS (
            SELECT 1
            FROM @ItemsLeidos
            WHERE IdProducto IS NULL
               OR Cantidad IS NULL
               OR Cantidad <= 0)
            THROW 50005, 'La cantidad de cada producto debe ser mayor a cero.', 1;

        DECLARE @Detalle TABLE (
            IdProducto INT PRIMARY KEY,
            Cantidad INT NOT NULL
        );

        INSERT INTO @Detalle (IdProducto, Cantidad)
        SELECT IdProducto, SUM(Cantidad)
        FROM @ItemsLeidos
        GROUP BY IdProducto;

        IF NOT EXISTS (SELECT 1 FROM dbo.Cliente WHERE IdCliente = @IdCliente)
            THROW 50005, 'El cliente no existe.', 1;

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Usuario
            WHERE IdUsuario = @IdUsuario
              AND Estado = 1)
            THROW 50005, 'El usuario no existe o está inactivo.', 1;

        IF EXISTS (
            SELECT 1
            FROM @Detalle d
            LEFT JOIN dbo.Producto p ON p.IdProducto = d.IdProducto
            WHERE p.IdProducto IS NULL)
            THROW 50005, 'Uno o más productos no existen.', 1;

        BEGIN TRANSACTION;

        DECLARE @Productos TABLE (
            IdProducto INT PRIMARY KEY,
            Nombre VARCHAR(120) NOT NULL,
            Precio DECIMAL(10, 2) NOT NULL,
            Stock INT NOT NULL,
            Estado BIT NOT NULL,
            Cantidad INT NOT NULL
        );

        INSERT INTO @Productos (IdProducto, Nombre, Precio, Stock, Estado, Cantidad)
        SELECT
            p.IdProducto,
            p.Nombre,
            p.Precio,
            p.Stock,
            p.Estado,
            d.Cantidad
        FROM dbo.Producto p WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN @Detalle d ON d.IdProducto = p.IdProducto;

        DECLARE @ProductoNoDisponible VARCHAR(120);
        DECLARE @StockDisponible INT;

        SELECT TOP 1
            @ProductoNoDisponible = Nombre,
            @StockDisponible = Stock
        FROM @Productos
        WHERE Estado = 0 OR Stock < Cantidad
        ORDER BY IdProducto;

        IF @ProductoNoDisponible IS NOT NULL
        BEGIN
            DECLARE @MensajeStock NVARCHAR(300) = CONCAT(
                'El producto ', @ProductoNoDisponible,
                ' no está disponible o no tiene stock suficiente. Disponible: ',
                @StockDisponible, '.');

            THROW 50001, @MensajeStock, 1;
        END

        DECLARE @Total DECIMAL(12, 2);

        SELECT @Total = SUM(CAST(Cantidad * Precio AS DECIMAL(12, 2)))
        FROM @Productos;

        IF @Total IS NULL
            THROW 50005, 'No se pudo calcular el total de la venta.', 1;

        DECLARE @Fecha DATETIME = GETDATE();
        DECLARE @IdVenta INT;

        INSERT INTO dbo.Venta (IdCliente, IdUsuario, Fecha, Total, Estado)
        VALUES (@IdCliente, @IdUsuario, @Fecha, @Total, 'Registrada');

        SET @IdVenta = CAST(SCOPE_IDENTITY() AS INT);

        INSERT INTO dbo.DetalleVenta (IdVenta, IdProducto, Cantidad, PrecioUnitario, Subtotal)
        SELECT
            @IdVenta,
            IdProducto,
            Cantidad,
            Precio,
            CAST(Cantidad * Precio AS DECIMAL(12, 2))
        FROM @Productos;

        UPDATE p
        SET p.Stock = p.Stock - t.Cantidad
        FROM dbo.Producto p
        INNER JOIN @Productos t ON t.IdProducto = p.IdProducto;

        INSERT INTO dbo.MovimientoInventario (IdProducto, IdUsuario, Tipo, Cantidad, Fecha, Motivo)
        SELECT
            IdProducto,
            @IdUsuario,
            'Salida',
            Cantidad,
            @Fecha,
            CONCAT('Venta #', @IdVenta)
        FROM @Productos;

        COMMIT TRANSACTION;

        SELECT
            @IdVenta AS IdVenta,
            @Fecha AS Fecha,
            @Total AS Total,
            'Registrada' AS Estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO
