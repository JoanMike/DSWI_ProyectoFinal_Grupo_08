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

CREATE OR ALTER PROCEDURE dbo.usp_Venta_ObtenerPorId
    @IdVenta INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        v.IdVenta,
        v.IdCliente,
        c.Nombres AS Cliente,
        v.IdUsuario,
        u.Nombre AS Usuario,
        v.Fecha,
        v.Total,
        v.Estado
    FROM dbo.Venta v
    INNER JOIN dbo.Cliente c ON c.IdCliente = v.IdCliente
    INNER JOIN dbo.Usuario u ON u.IdUsuario = v.IdUsuario
    WHERE v.IdVenta = @IdVenta;

    SELECT
        d.IdDetalle,
        d.IdProducto,
        p.Nombre AS Producto,
        d.Cantidad,
        d.PrecioUnitario,
        d.Subtotal
    FROM dbo.DetalleVenta d
    INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto
    WHERE d.IdVenta = @IdVenta
    ORDER BY d.IdDetalle;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Venta_ListarMias
    @IdUsuario INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        v.IdVenta,
        v.IdCliente,
        c.Nombres AS Cliente,
        u.Nombre AS Usuario,
        v.Fecha,
        v.Total,
        v.Estado
    FROM dbo.Venta v
    INNER JOIN dbo.Cliente c ON c.IdCliente = v.IdCliente
    INNER JOIN dbo.Usuario u ON u.IdUsuario = v.IdUsuario
    WHERE v.IdUsuario = @IdUsuario
    ORDER BY v.Fecha DESC, v.IdVenta DESC;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Reporte_Ventas
    @Desde DATETIME = NULL,
    @Hasta DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        v.IdVenta,
        v.IdCliente,
        c.Nombres AS Cliente,
        u.Nombre AS Usuario,
        v.Fecha,
        v.Total,
        v.Estado
    FROM dbo.Venta v
    INNER JOIN dbo.Cliente c ON c.IdCliente = v.IdCliente
    INNER JOIN dbo.Usuario u ON u.IdUsuario = v.IdUsuario
    WHERE (@Desde IS NULL OR v.Fecha >= @Desde)
      AND (@Hasta IS NULL OR v.Fecha < DATEADD(DAY, 1, CAST(@Hasta AS DATE)))
    ORDER BY v.Fecha DESC, v.IdVenta DESC;
END
GO
CREATE OR ALTER PROCEDURE dbo.usp_RegistrarVenta
    @IdCliente INT,
    @IdUsuario INT,
    @Items NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @Detalle TABLE
    (
        IdProducto INT PRIMARY KEY,
        Cantidad INT NOT NULL
    );

    INSERT INTO @Detalle (IdProducto, Cantidad)
    SELECT
        IdProducto,
        SUM(Cantidad)
    FROM OPENJSON(@Items)
    WITH
    (
        IdProducto INT '$.idProducto',
        Cantidad INT '$.cantidad'
    )
    WHERE IdProducto IS NOT NULL
      AND Cantidad > 0
    GROUP BY IdProducto;

    IF NOT EXISTS (SELECT 1 FROM @Detalle)
    BEGIN
        THROW 50002, 'La venta debe contener al menos un ítem con cantidad mayor a cero.', 1;
    END

    IF NOT EXISTS (SELECT 1 FROM dbo.Cliente WHERE IdCliente = @IdCliente)
    BEGIN
        THROW 50003, 'El cliente indicado no existe.', 1;
    END

    IF NOT EXISTS (SELECT 1 FROM dbo.Usuario WHERE IdUsuario = @IdUsuario AND Estado = 1)
    BEGIN
        THROW 50004, 'El usuario indicado no existe o está inactivo.', 1;
    END

    BEGIN TRY
        BEGIN TRAN;

        DECLARE @IdProducto INT;
        DECLARE @Cantidad INT;
        DECLARE @NombreProducto VARCHAR(120);
        DECLARE @PrecioActual DECIMAL(10,2);
        DECLARE @StockActual INT;
        DECLARE @EstadoProducto BIT;

        DECLARE cur_items CURSOR LOCAL FAST_FORWARD FOR
            SELECT IdProducto, Cantidad
            FROM @Detalle
            ORDER BY IdProducto;

        OPEN cur_items;
        FETCH NEXT FROM cur_items INTO @IdProducto, @Cantidad;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SELECT
                @NombreProducto = Nombre,
                @PrecioActual = Precio,
                @StockActual = Stock,
                @EstadoProducto = Estado
            FROM dbo.Producto WITH (UPDLOCK, HOLDLOCK)
            WHERE IdProducto = @IdProducto;

            IF @NombreProducto IS NULL OR @EstadoProducto = 0
            BEGIN
                CLOSE cur_items;
                DEALLOCATE cur_items;
                THROW 50005, 'Uno de los productos no existe o se encuentra inactivo.', 1;
            END

            IF @StockActual < @Cantidad
            BEGIN
                DECLARE @MensajeStock VARCHAR(250) = CONCAT('Stock insuficiente para ', @NombreProducto, '. Disponible: ', @StockActual, '.');
                CLOSE cur_items;
                DEALLOCATE cur_items;
                THROW 50001, @MensajeStock, 1;
            END

            FETCH NEXT FROM cur_items INTO @IdProducto, @Cantidad;
        END

        CLOSE cur_items;
        DEALLOCATE cur_items;

        DECLARE @Total DECIMAL(12,2);

        SELECT @Total = SUM(CAST(d.Cantidad AS DECIMAL(12,2)) * p.Precio)
        FROM @Detalle d
        INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto;

        DECLARE @Fecha DATETIME = GETDATE();
        DECLARE @EstadoVenta VARCHAR(20) = 'Registrada';

        INSERT INTO dbo.Venta (IdCliente, IdUsuario, Fecha, Total, Estado)
        VALUES (@IdCliente, @IdUsuario, @Fecha, @Total, @EstadoVenta);

        DECLARE @IdVenta INT = SCOPE_IDENTITY();

        INSERT INTO dbo.DetalleVenta (IdVenta, IdProducto, Cantidad, PrecioUnitario, Subtotal)
        SELECT
            @IdVenta,
            d.IdProducto,
            d.Cantidad,
            p.Precio,
            CAST(d.Cantidad AS DECIMAL(12,2)) * p.Precio
        FROM @Detalle d
        INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto;

        UPDATE p
        SET p.Stock = p.Stock - d.Cantidad
        FROM dbo.Producto p
        INNER JOIN @Detalle d ON d.IdProducto = p.IdProducto;

        INSERT INTO dbo.MovimientoInventario (IdProducto, IdUsuario, Tipo, Cantidad, Fecha, Motivo)
        SELECT
            d.IdProducto,
            @IdUsuario,
            'Salida',
            d.Cantidad,
            @Fecha,
            CONCAT('Venta #', @IdVenta)
        FROM @Detalle d;

        COMMIT TRAN;

        SELECT
            @IdVenta AS IdVenta,
            @Fecha AS Fecha,
            @Total AS Total,
            @EstadoVenta AS Estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRAN;

        THROW;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Venta_Obtener
    @IdVenta INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        v.IdVenta,
        v.IdCliente,
        c.Documento,
        c.Nombres AS Cliente,
        v.IdUsuario,
        u.Nombre AS Usuario,
        v.Fecha,
        v.Total,
        v.Estado,
        d.IdDetalle,
        d.IdProducto,
        p.Nombre AS Producto,
        d.Cantidad,
        d.PrecioUnitario,
        d.Subtotal
    FROM dbo.Venta v
    INNER JOIN dbo.Cliente c ON c.IdCliente = v.IdCliente
    INNER JOIN dbo.Usuario u ON u.IdUsuario = v.IdUsuario
    INNER JOIN dbo.DetalleVenta d ON d.IdVenta = v.IdVenta
    INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto
    WHERE v.IdVenta = @IdVenta
    ORDER BY d.IdDetalle;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Venta_MisCompras
    @IdCliente INT,
    @Pagina INT = 1,
    @Tamano INT = 10
AS
BEGIN
    SET NOCOUNT ON;

    IF @Pagina < 1 SET @Pagina = 1;
    IF @Tamano < 1 SET @Tamano = 10;
    IF @Tamano > 50 SET @Tamano = 50;

    SELECT
        v.IdVenta,
        v.IdCliente,
        c.Documento,
        c.Nombres AS Cliente,
        u.Nombre AS RegistradoPor,
        v.Fecha,
        v.Total,
        v.Estado,
        COUNT(*) OVER() AS TotalFilas
    FROM dbo.Venta v
    INNER JOIN dbo.Cliente c ON c.IdCliente = v.IdCliente
    INNER JOIN dbo.Usuario u ON u.IdUsuario = v.IdUsuario
    WHERE v.IdCliente = @IdCliente
    ORDER BY v.Fecha DESC, v.IdVenta DESC
    OFFSET (@Pagina - 1) * @Tamano ROWS FETCH NEXT @Tamano ROWS ONLY;
END
GO