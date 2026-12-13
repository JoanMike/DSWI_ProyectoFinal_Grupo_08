document.addEventListener('DOMContentLoaded', async () => {
    const actual = Auth.requerir();
    if (!actual) {
        return;
    }

    Auth.aplicarMenu();

    try {
        const perfil = await Api.get('/api/auth/perfil');
        Auth.guardar({ token: Auth.token(), usuario: perfil });
        Auth.aplicarMenu();
        await cargarIndicadores(perfil);
    } catch (error) {
        UI.toast(error.message, 'danger');
    }

    async function cargarIndicadores(perfil) {
        const rol = perfil?.perfil || '';
        const kpiContainer = document.getElementById('dashboardKpis');
        if (!kpiContainer) return;

        try {
            if (rol === 'Administrador' || rol === 'Vendedor') {
                const [productos, alertas, ventas] = await Promise.all([
                    Api.get('/api/productos?pagina=1&tamano=1'),
                    Api.get('/api/inventario/alertas'),
                    Api.get('/api/reportes/ventas?pagina=1&tamano=1')
                ]);

                const totalProductos = Number(productos?.totalFilas || 0);
                const totalAlertas = Array.isArray(alertas) ? alertas.length : 0;
                const totalVentas = Number(ventas?.totalFilas || 0);
                const montoVendido = UI.moneda(ventas?.totalVendido || 0);

                kpiContainer.innerHTML = `
                    <div class="col-6 col-xl-3">
                        <a href="/Productos/Index" class="card border-0 shadow-sm yipis-kpi-card text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Productos activos</div>
                                <div class="yipis-kpi-value tabular-nums">${totalProductos}</div>
                                <div class="yipis-kpi-hint">Catálogo vigente</div>
                            </div>
                        </a>
                    </div>
                    <div class="col-6 col-xl-3">
                        <a href="/Inventario/Index" class="card border-0 shadow-sm yipis-kpi-card ${totalAlertas > 0 ? 'is-alert' : ''} text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Alertas de stock bajo</div>
                                <div class="yipis-kpi-value tabular-nums">${totalAlertas}</div>
                                <div class="yipis-kpi-hint">${totalAlertas > 0 ? 'Requieren reposición' : 'Stock saludable'}</div>
                            </div>
                        </a>
                    </div>
                    <div class="col-6 col-xl-3">
                        <a href="/Reportes/Ventas" class="card border-0 shadow-sm yipis-kpi-card text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Ventas registradas</div>
                                <div class="yipis-kpi-value tabular-nums">${totalVentas}</div>
                                <div class="yipis-kpi-hint">Ver reporte paginado</div>
                            </div>
                        </a>
                    </div>
                    <div class="col-6 col-xl-3">
                        <a href="/Reportes/Ventas" class="card border-0 shadow-sm yipis-kpi-card is-accent text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Total vendido</div>
                                <div class="yipis-kpi-value tabular-nums">${UI.escapar(montoVendido)}</div>
                                <div class="yipis-kpi-hint">Acumulado general</div>
                            </div>
                        </a>
                    </div>`;
            } else if (rol === 'Cliente') {
                const [catalogo, compras] = await Promise.all([
                    Api.get('/api/catalogo?pagina=1&tamano=1'),
                    Api.get('/api/ventas/mias?pagina=1&tamano=1')
                ]);
                const disponibles = Number(catalogo?.totalFilas || 0);
                const misCompras = Number(compras?.totalFilas || 0);

                kpiContainer.innerHTML = `
                    <div class="col-sm-6">
                        <a href="/Catalogo/Index" class="card border-0 shadow-sm yipis-kpi-card is-accent text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Productos disponibles</div>
                                <div class="yipis-kpi-value tabular-nums">${disponibles}</div>
                                <div class="yipis-kpi-hint">Explora helados, paletas, toppings y bebidas →</div>
                            </div>
                        </a>
                    </div>
                    <div class="col-sm-6">
                        <a href="/Ventas/MisCompras" class="card border-0 shadow-sm yipis-kpi-card text-decoration-none h-100">
                            <div class="card-body">
                                <div class="yipis-kpi-label">Mis compras realizadas</div>
                                <div class="yipis-kpi-value tabular-nums">${misCompras}</div>
                                <div class="yipis-kpi-hint">Revisa tus comprobantes e historial →</div>
                            </div>
                        </a>
                    </div>`;
            }
        } catch {
            kpiContainer.innerHTML = '';
        }
    }
});
