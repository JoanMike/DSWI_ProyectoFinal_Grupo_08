document.addEventListener('DOMContentLoaded', () => {
    const sesion = window.Auth?.requerir?.(['Administrador']);
    if (!sesion) return;

    window.Auth.aplicarMenu();

    const tamano = 10;
    let paginaActual = 1;
    let totalPaginas = 1;

    const tbody = document.getElementById('tbodyInventarioReporte');
    const resumen = document.getElementById('resumenInventarioReporte');
    const paginaTexto = document.getElementById('paginaInventarioReporteTexto');
    const btnAnterior = document.getElementById('btnInventarioReporteAnterior');
    const btnSiguiente = document.getElementById('btnInventarioReporteSiguiente');

    btnAnterior?.addEventListener('click', () => {
        if (paginaActual > 1) cargar(paginaActual - 1);
    });

    btnSiguiente?.addEventListener('click', () => {
        if (paginaActual < totalPaginas) cargar(paginaActual + 1);
    });

    document.getElementById('formFiltrosInventarioReporte')?.addEventListener('submit', (evento) => {
        evento.preventDefault();
        cargar(1);
    });

    document.getElementById('btnLimpiarInventarioReporte')?.addEventListener('click', () => {
        document.getElementById('formFiltrosInventarioReporte').reset();
        document.getElementById('reporteInventarioCategoria').value = '';
        cargar(1);
    });

    cargarCategorias();
    cargar(1);

    async function cargarCategorias() {
        try {
            const categorias = await window.Api.get('/api/categorias/combo');
            const select = document.getElementById('reporteInventarioCategoria');
            if (!select) return;
            (categorias || []).forEach((categoria) => {
                const opcion = document.createElement('option');
                opcion.value = categoria.idCategoria;
                opcion.textContent = categoria.nombre;
                select.appendChild(opcion);
            });
        } catch (error) {
            window.UI.toast(error?.message || 'No se pudieron cargar las categorías.', 'danger');
        }
    }

    async function cargar(pagina) {
        paginaActual = pagina || 1;
        const parametros = new URLSearchParams({ pagina: String(paginaActual), tamano: String(tamano) });
        agregarParametro(parametros, 'idCategoria', document.getElementById('reporteInventarioCategoria').value);
        agregarParametro(parametros, 'texto', document.getElementById('reporteInventarioTexto').value);
        if (document.getElementById('reporteInventarioStockBajo').checked) {
            parametros.set('soloStockBajo', 'true');
        }

        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Cargando inventario...</td></tr>';
        }

        try {
            const respuesta = await window.Api.get('/api/reportes/inventario?' + parametros.toString());
            totalPaginas = Math.max(1, Number(respuesta.totalPaginas || 1));
            paginaActual = Number(respuesta.pagina || paginaActual);
            dibujarTabla(respuesta.items || []);
            actualizarResumen(respuesta);
        } catch (error) {
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No se pudo cargar el reporte.</td></tr>';
            }
            if (resumen) resumen.textContent = 'Sin datos disponibles';
            window.UI.toast(error?.message || 'No se pudo cargar el reporte de inventario.', 'danger');
        }
    }

    function agregarParametro(parametros, nombre, valor) {
        if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
            parametros.set(nombre, String(valor).trim());
        }
    }

    function dibujarTabla(items) {
        if (!tbody) return;
        if (!items.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No hay productos para los filtros seleccionados.</td></tr>';
            return;
        }

        tbody.innerHTML = items.map((producto) => {
            const imgSrc = window.UI?.resolverImagenProducto
                ? window.UI.resolverImagenProducto(producto.nombre, producto.categoria)
                : '';
            return `
            <tr class="${producto.bajoStock ? 'table-warning-soft' : ''}">
                <td data-label="Producto">
                    <div class="d-flex align-items-center gap-2">
                        ${imgSrc ? `<img src="${escapar(imgSrc)}" alt="" width="36" height="27" class="yipis-table-thumb" loading="lazy" decoding="async" />` : ''}
                        <span class="fw-semibold">${escapar(producto.nombre)}</span>
                    </div>
                </td>
                <td data-label="Categoría">${escapar(producto.categoria)}</td>
                <td data-label="Precio" class="text-end tabular-nums">${window.UI.moneda(producto.precio)}</td>
                <td data-label="Stock" class="text-end tabular-nums fw-semibold">${Number(producto.stock || 0)}</td>
                <td data-label="Mínimo" class="text-end tabular-nums text-muted">${Number(producto.stockMinimo || 0)}</td>
                <td data-label="Estado"><span class="badge ${producto.bajoStock ? 'text-bg-warning text-dark' : 'text-bg-success'}">${producto.bajoStock ? 'Stock bajo' : 'Normal'}</span></td>
            </tr>`;
        }).join('');
    }

    function actualizarResumen(respuesta) {
        const totalFilas = Number(respuesta.totalFilas || 0);
        const desde = totalFilas === 0 ? 0 : (paginaActual - 1) * tamano + 1;
        const hasta = Math.min(paginaActual * tamano, totalFilas);
        if (resumen) resumen.textContent = totalFilas === 0 ? 'Sin resultados' : `Mostrando ${desde} a ${hasta} de ${totalFilas} producto(s)`;
        if (paginaTexto) paginaTexto.textContent = `Página ${paginaActual} de ${totalPaginas}`;
        if (btnAnterior) btnAnterior.disabled = paginaActual <= 1;
        if (btnSiguiente) btnSiguiente.disabled = paginaActual >= totalPaginas;
    }

    function escapar(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[caracter]));
    }
});
