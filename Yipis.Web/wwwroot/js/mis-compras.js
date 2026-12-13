document.addEventListener('DOMContentLoaded', () => {
    const sesion = window.Auth?.requerir?.(['Cliente']);
    if (!sesion) return;

    let paginaActual = 1;
    let totalPaginasGlobal = 1;
    const tamanoPagina = 10;

    const tbody = document.getElementById('misComprasBody');
    const alerta = document.getElementById('misComprasAlerta');
    const resumen = document.getElementById('misComprasResumen');
    const paginaTexto = document.getElementById('misComprasPaginaTexto');
    const btnAnterior = document.getElementById('btnMisComprasAnterior');
    const btnSiguiente = document.getElementById('btnMisComprasSiguiente');

    btnAnterior?.addEventListener('click', () => {
        if (paginaActual > 1) {
            cargarCompras(paginaActual - 1);
        }
    });

    btnSiguiente?.addEventListener('click', () => {
        if (paginaActual < totalPaginasGlobal) {
            cargarCompras(paginaActual + 1);
        }
    });

    cargarCompras(1);

    async function cargarCompras(pagina) {
        ocultarError();
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Cargando compras...</td></tr>';

        try {
            const resp = await window.Api.get(`/api/ventas/mias?pagina=${pagina}&tamano=${tamanoPagina}`);
            const items = Array.isArray(resp?.items) ? resp.items : (Array.isArray(resp) ? resp : []);
            const totalFilas = Number(resp?.totalFilas ?? resp?.totalRegistros ?? resp?.total ?? items.length);
            paginaActual = Number(resp?.pagina ?? pagina);
            const tamano = Number(resp?.tamano ?? tamanoPagina);
            const totalPaginas = Math.max(1, Math.ceil(totalFilas / tamano));
            totalPaginasGlobal = totalPaginas;

            renderizarTabla(items);
            actualizarPaginacion(paginaActual, totalPaginas, totalFilas, items.length);
        } catch (error) {
            mostrarError(error?.message || 'No se pudo obtener el historial de compras.');
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Sin datos disponibles.</td></tr>';
            actualizarPaginacion(1, 1, 0, 0);
        }
    }

    function renderizarTabla(items) {
        if (!items || items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Aún no tienes compras registradas.</td></tr>';
            return;
        }

        tbody.innerHTML = items.map((venta) => {
            const idVenta = Number(venta.idVenta || 0);
            const fecha = window.UI.escapar(formatearFecha(venta.fechaEmision || venta.fecha || venta.fechaRegistro));
            const estado = window.UI.escapar(venta.estado || 'Registrada');
            const total = formatearMoneda(venta.total);

            return `
                <tr>
                    <td data-label="Comprobante" class="fw-semibold tabular-nums">#${idVenta}</td>
                    <td data-label="Fecha">${fecha}</td>
                    <td data-label="Estado"><span class="badge bg-success-subtle text-success border">${estado}</span></td>
                    <td data-label="Total" class="text-end fw-semibold tabular-nums">${total}</td>
                    <td data-label="Acciones" class="text-end">
                        <a href="/Ventas/Comprobante?id=${idVenta}" class="btn btn-sm btn-outline-primary">Ver comprobante</a>
                    </td>
                </tr>`;
        }).join('');
    }

    function actualizarPaginacion(pagina, totalPaginas, totalFilas, cantidadActual) {
        if (paginaTexto) paginaTexto.textContent = `Página ${pagina} de ${totalPaginas}`;
        if (resumen) resumen.textContent = `Mostrando ${cantidadActual} de ${totalFilas} compra(s)`;
        if (btnAnterior) btnAnterior.disabled = pagina <= 1;
        if (btnSiguiente) btnSiguiente.disabled = pagina >= totalPaginas;
    }

    function mostrarError(mensaje) {
        if (!alerta) return;
        alerta.textContent = mensaje;
        alerta.classList.remove('d-none');
    }

    function ocultarError() {
        if (!alerta) return;
        alerta.classList.add('d-none');
        alerta.textContent = '';
    }

    function formatearMoneda(valor) {
        return `S/ ${Number(valor || 0).toFixed(2)}`;
    }

    function formatearFecha(valor) {
        if (!valor) return '-';
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? String(valor) : fecha.toLocaleString('es-PE');
    }
});