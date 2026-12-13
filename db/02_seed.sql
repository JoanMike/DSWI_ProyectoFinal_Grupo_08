USE YipisDB;
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Perfil)
BEGIN
    INSERT INTO dbo.Perfil (Nombre) VALUES
        ('Cliente'),
        ('Vendedor'),
        ('Administrador');
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Usuario)
BEGIN
    DECLARE @PerfilCliente INT = (SELECT IdPerfil FROM dbo.Perfil WHERE Nombre = 'Cliente');
    DECLARE @PerfilVendedor INT = (SELECT IdPerfil FROM dbo.Perfil WHERE Nombre = 'Vendedor');
    DECLARE @PerfilAdministrador INT = (SELECT IdPerfil FROM dbo.Perfil WHERE Nombre = 'Administrador');

    INSERT INTO dbo.Usuario (IdPerfil, Nombre, Correo, ClaveHash, Estado) VALUES
        (@PerfilAdministrador, 'José Miguel Maldonado García', 'admin@yipis.pe', 'PBKDF2$100000$GakZRsGW5fKPqKkkREaKPQ==$fJiyNq15uL6w/cdjyy+k6PKJX3kDb2MG4nLbD4wqM7A=', 1),
        (@PerfilVendedor, 'Jeanpierre Delgadillo Valderrama', 'vendedor@yipis.pe', 'PBKDF2$100000$yba8N7w8mJ05Xrv5gbCW3g==$CT1nnO1XZr+h2yIAFmb8MF19c9y6YC03NCAOo9fpq6E=', 1),
        (@PerfilVendedor, 'Gabriela Ramírez Cutipa', 'vendedor2@yipis.pe', 'PBKDF2$100000$WfQtZ4iRzkAy/0FXmTEAgg==$GtBxcvXQq0Ku8f3zzPb3HlFIVKBSD2ZPBH05ehnJs9I=', 1),
        (@PerfilCliente, 'María López', 'cliente@yipis.pe', 'PBKDF2$100000$ivoLVAVtbU8PZS2NU3AwbA==$uQKrVIRZehm9Cu3InDHXa81XDvjsKgCsQiPFd0eG5YE=', 1),
        (@PerfilVendedor, 'Usuario Inactivo', 'inactivo@yipis.pe', 'PBKDF2$100000$PedCx59sIgCKKahtI11qcA==$VI6u6pf5Fgfy1X51yqGbCEcCQJh3VHID1wGYveI/Otk=', 0);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Cliente)
BEGIN
    DECLARE @UsuarioCliente INT = (SELECT IdUsuario FROM dbo.Usuario WHERE Correo = 'cliente@yipis.pe');

    INSERT INTO dbo.Cliente (IdUsuario, Documento, Nombres, Telefono, Correo) VALUES
        (@UsuarioCliente, '45678912', 'María López', '987654321', 'maria.lopez@correo.pe'),
        (NULL, '12345678', 'Carlos Pérez', '987111222', 'carlos.perez@correo.pe'),
        (NULL, '87654321', 'Lucía Torres', '955333444', 'lucia.torres@correo.pe'),
        (NULL, '10203040', 'Jorge Ramírez', '944555666', 'jorge.ramirez@correo.pe'),
        (NULL, '11223344', 'Ana Flores', '933777888', 'ana.flores@correo.pe');
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Categoria)
BEGIN
    INSERT INTO dbo.Categoria (Nombre, Estado) VALUES
        ('Helados', 1),
        ('Paletas', 1),
        ('Toppings', 1),
        ('Bebidas', 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Producto)
BEGIN
    DECLARE @Helados INT = (SELECT IdCategoria FROM dbo.Categoria WHERE Nombre = 'Helados');
    DECLARE @Paletas INT = (SELECT IdCategoria FROM dbo.Categoria WHERE Nombre = 'Paletas');
    DECLARE @Toppings INT = (SELECT IdCategoria FROM dbo.Categoria WHERE Nombre = 'Toppings');
    DECLARE @Bebidas INT = (SELECT IdCategoria FROM dbo.Categoria WHERE Nombre = 'Bebidas');

    INSERT INTO dbo.Producto (IdCategoria, Nombre, Precio, Stock, StockMinimo, Estado) VALUES
        (@Helados, 'Helado de fresa', 7.50, 40, 10, 1),
        (@Helados, 'Helado de lúcuma', 8.00, 8, 10, 1),
        (@Helados, 'Helado de chocolate', 7.50, 30, 10, 1),
        (@Helados, 'Helado de vainilla', 7.00, 25, 10, 1),
        (@Paletas, 'Paleta de mango', 5.50, 35, 8, 1),
        (@Paletas, 'Paleta de maracuyá', 5.50, 6, 8, 1),
        (@Paletas, 'Paleta de coco', 6.00, 20, 8, 1),
        (@Toppings, 'Sirope de chocolate', 3.50, 50, 15, 1),
        (@Toppings, 'Sirope de fresa', 3.50, 45, 15, 1),
        (@Toppings, 'Granola', 4.00, 12, 10, 1),
        (@Bebidas, 'Agua mineral', 3.00, 60, 20, 1),
        (@Bebidas, 'Gaseosa', 4.50, 18, 20, 1);
END
GO
