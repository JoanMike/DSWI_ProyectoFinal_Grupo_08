USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Venta)
BEGIN
    DECLARE @DemoVentas TABLE (
        Numero INT PRIMARY KEY,
        IdCliente INT NOT NULL,
        IdUsuario INT NOT NULL,
        DiasAtras INT NOT NULL,
        IdProducto1 INT NOT NULL,
        Cantidad1 INT NOT NULL,
        IdProducto2 INT NULL,
        Cantidad2 INT NULL
    );

    INSERT INTO @DemoVentas (Numero, IdCliente, IdUsuario, DiasAtras, IdProducto1, Cantidad1, IdProducto2, Cantidad2) VALUES
        (1, 1, 4, 12, 1, 1, 8, 1),
        (2, 2, 2, 11, 3, 1, 11, 1),
        (3, 3, 3, 11, 5, 1, NULL, NULL),
        (4, 4, 2, 10, 1, 2, NULL, NULL),
        (5, 5, 3, 10, 7, 1, 9, 1),
        (6, 1, 4, 9, 3, 1, NULL, NULL),
        (7, 2, 2, 9, 5, 2, NULL, NULL),
        (8, 3, 3, 8, 8, 1, 11, 1),
        (9, 4, 2, 8, 1, 1, 7, 1),
        (10, 5, 3, 7, 3, 1, NULL, NULL),
        (11, 1, 4, 7, 5, 1, 9, 1),
        (12, 2, 2, 6, 7, 1, 11, 1),
        (13, 3, 3, 6, 1, 1, NULL, NULL),
        (14, 4, 2, 5, 3, 2, NULL, NULL),
        (15, 5, 3, 5, 8, 1, 5, 1),
        (16, 1, 4, 4, 7, 1, 11, 1),
        (17, 2, 2, 4, 1, 1, 9, 1),
        (18, 3, 3, 3, 3, 1, NULL, NULL),
        (19, 4, 2, 3, 5, 2, 8, 1),
        (20, 5, 3, 2, 1, 1, NULL, NULL),
        (21, 1, 4, 2, 7, 1, 11, 1),
        (22, 2, 2, 1, 3, 1, 9, 1),
        (23, 3, 3, 1, 5, 1, NULL, NULL),
        (24, 4, 2, 0, 8, 1, 1, 1),
        (25, 5, 3, 0, 7, 1, NULL, NULL),
        (26, 1, 4, 0, 3, 1, 11, 1),
        (27, 2, 2, 0, 1, 1, 5, 1),
        (28, 3, 3, 0, 7, 1, NULL, NULL),
        (29, 4, 2, 0, 8, 1, 9, 1),
        (30, 5, 3, 0, 5, 1, 11, 1);

    DECLARE @Numero INT;
    DECLARE @IdCliente INT;
    DECLARE @IdUsuario INT;
    DECLARE @DiasAtras INT;
    DECLARE @IdProducto1 INT;
    DECLARE @Cantidad1 INT;
    DECLARE @IdProducto2 INT;
    DECLARE @Cantidad2 INT;
    DECLARE @IdVenta INT;
    DECLARE @Fecha DATETIME;
    DECLARE @Total DECIMAL(12, 2);

    DECLARE demo CURSOR LOCAL FAST_FORWARD FOR
        SELECT Numero, IdCliente, IdUsuario, DiasAtras, IdProducto1, Cantidad1, IdProducto2, Cantidad2
        FROM @DemoVentas
        ORDER BY Numero;

    OPEN demo;
    FETCH NEXT FROM demo INTO @Numero, @IdCliente, @IdUsuario, @DiasAtras, @IdProducto1, @Cantidad1, @IdProducto2, @Cantidad2;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        SET @Fecha = DATEADD(MINUTE, @Numero * 11, DATEADD(DAY, -@DiasAtras, GETDATE()));

        SELECT @Total = SUM(CAST(d.Cantidad * p.Precio AS DECIMAL(12, 2)))
        FROM (
            SELECT @IdProducto1 AS IdProducto, @Cantidad1 AS Cantidad
            UNION ALL
            SELECT @IdProducto2, @Cantidad2
            WHERE @IdProducto2 IS NOT NULL
        ) d
        INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto;

        INSERT INTO dbo.Venta (IdCliente, IdUsuario, Fecha, Total, Estado)
        VALUES (@IdCliente, @IdUsuario, @Fecha, @Total, 'Registrada');

        SET @IdVenta = CAST(SCOPE_IDENTITY() AS INT);

        INSERT INTO dbo.DetalleVenta (IdVenta, IdProducto, Cantidad, PrecioUnitario, Subtotal)
        SELECT @IdVenta, d.IdProducto, d.Cantidad, p.Precio, CAST(d.Cantidad * p.Precio AS DECIMAL(12, 2))
        FROM (
            SELECT @IdProducto1 AS IdProducto, @Cantidad1 AS Cantidad
            UNION ALL
            SELECT @IdProducto2, @Cantidad2
            WHERE @IdProducto2 IS NOT NULL
        ) d
        INNER JOIN dbo.Producto p ON p.IdProducto = d.IdProducto;

        UPDATE p
        SET p.Stock = p.Stock - d.Cantidad
        FROM dbo.Producto p
        INNER JOIN (
            SELECT @IdProducto1 AS IdProducto, @Cantidad1 AS Cantidad
            UNION ALL
            SELECT @IdProducto2, @Cantidad2
            WHERE @IdProducto2 IS NOT NULL
        ) d ON d.IdProducto = p.IdProducto;

        INSERT INTO dbo.MovimientoInventario (IdProducto, IdUsuario, Tipo, Cantidad, Fecha, Motivo)
        SELECT @IdProducto1, @IdUsuario, 'Salida', @Cantidad1, @Fecha, CONCAT('Venta #', @IdVenta)
        UNION ALL
        SELECT @IdProducto2, @IdUsuario, 'Salida', @Cantidad2, @Fecha, CONCAT('Venta #', @IdVenta)
        WHERE @IdProducto2 IS NOT NULL;

        FETCH NEXT FROM demo INTO @Numero, @IdCliente, @IdUsuario, @DiasAtras, @IdProducto1, @Cantidad1, @IdProducto2, @Cantidad2;
    END

    CLOSE demo;
    DEALLOCATE demo;
END
GO
