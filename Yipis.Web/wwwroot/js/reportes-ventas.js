document.addEventListener('DOMContentLoaded', () => {
    const sesion = window.Auth?.requerir?.(['Vendedor', 'Administrador']);
    if (!sesion) return;

    window.Auth.aplicarMenu();

    const tamano = 10;
    let paginaActual = 1;
    let totalPaginas = 1;

    const tbody = document.getElementById('tbodyVentasReporte');
    const resumen = document.getElementById('resumenVentas');
    const totalVendido = document.getElementById('totalVendidoVentas');
    const paginaTexto = document.getElementById('paginaVentasTexto');
    const btnAnterior = document.getElementById('btnVentasAnterior');
    const btnSiguiente = document.getElementById('btnVentasSiguiente');

    btnAnterior?.addEventListener('click', () => {
        if (paginaActual > 1) cargar(paginaActual - 1);
    });

    btnSiguiente?.addEventListener('click', () => {
        if (paginaActual < totalPaginas) cargar(paginaActual + 1);
    });

    document.getElementById('formFiltrosVentas')?.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const desde = document.getElementById('reporteVentasDesde').value;
        const hasta = document.getElementById('reporteVentasHasta').value;
        if (desde && hasta && desde > hasta) {
            window.UI.toast('La fecha desde no puede ser mayor que la fecha hasta.', 'warning');
            return;
        }
        cargar(1);
    });

    document.getElementById('btnLimpiarVentas')?.addEventListener('click', () => {
        document.getElementById('formFiltrosVentas').reset();
        document.getElementById('reporteVentasCliente').value = '';
        document.getElementById('reporteVentasUsuario').value = '';
        document.getElementById('reporteVentasEstado').value = '';
        cargar(1);
    });

    cargarCombos();
    cargar(1);

    async function cargarCombos() {
        try {
            const [clientes, usuarios] = await Promise.all([
                window.Api.get('/api/clientes/combo'),
                window.Api.get('/api/usuarios/combo')
            ]);
            llenarSelect('reporteVentasCliente', clientes, (cliente) => `${cliente.nombres || cliente.nombre || 'Cliente'} (${cliente.documento || 'S/D'})`);
            llenarSelect('reporteVentasUsuario', usuarios, (usuario) => usuario.nombre);
        } catch (error) {
            window.UI.toast(error?.message || 'No se pudieron cargar los filtros.', 'danger');
        }
    }

    function llenarSelect(id, lista, texto) {
        const select = document.getElementById(id);
        if (!select) return;
        while (select.options.length > 1) select.remove(1);
        (lista || []).forEach((item) => {
            const opcion = document.createElement('option');
            opcion.value = item.idCliente ?? item.idUsuario ?? item.id;
            opcion.textContent = texto(item);
            select.appendChild(opcion);
        });
    }

    async function cargar(pagina) {
        paginaActual = pagina || 1;
        const parametros = new URLSearchParams({ pagina: String(paginaActual), tamano: String(tamano) });
        agregarParametro(parametros, 'desde', document.getElementById('reporteVentasDesde').value);
        agregarParametro(parametros, 'hasta', document.getElementById('reporteVentasHasta').value);
        agregarParametro(parametros, 'idCliente', document.getElementById('reporteVentasCliente').value);
        agregarParametro(parametros, 'idUsuario', document.getElementById('reporteVentasUsuario').value);
        agregarParametro(parametros, 'estado', document.getElementById('reporteVentasEstado').value);

        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Cargando ventas...</td></tr>';
        }

        try {
            const respuesta = await window.Api.get('/api/reportes/ventas?' + parametros.toString());
            totalPaginas = Math.max(1, Number(respuesta.totalPaginas || 1));
            paginaActual = Number(respuesta.pagina || paginaActual);
            dibujarTabla(respuesta.items || []);
            actualizarResumen(respuesta);
        } catch (error) {
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No se pudo cargar el reporte.</td></tr>';
            }
            if (resumen) resumen.textContent = 'Sin datos disponibles';
            if (totalVendido) totalVendido.textContent = '';
            window.UI.toast(error?.message || 'No se pudo cargar el reporte de ventas.', 'danger');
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
            tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No hay ventas para los filtros seleccionados.</td></tr>';
            return;
        }

        tbody.innerHTML = items.map((venta) => `
            <tr>
                <td data-label="Comprobante" class="fw-semibold tabular-nums">#${venta.idVenta}</td>
                <td data-label="Fecha">${formatearFecha(venta.fecha)}</td>
                <td data-label="Cliente">${escapar(venta.cliente)}</td>
                <td data-label="Documento" class="tabular-nums">${escapar(venta.documento)}</td>
                <td data-label="Registrado por">${escapar(venta.registradoPor)}</td>
                <td data-label="Ítems" class="text-center tabular-nums">${Number(venta.items || 0)}</td>
                <td data-label="Estado"><span class="badge ${venta.estado === 'Anulada' ? 'text-bg-danger' : 'text-bg-success'}">${escapar(venta.estado)}</span></td>
                <td data-label="Total" class="text-end fw-semibold tabular-nums">${window.UI.moneda(venta.total)}</td>
                <td data-label="Acción" class="text-end"><a class="btn btn-sm btn-outline-primary" href="/Ventas/Comprobante?id=${venta.idVenta}">Ver</a></td>
            </tr>`).join('');
    }

    function actualizarResumen(respuesta) {
        const totalFilas = Number(respuesta.totalFilas || 0);
        const desde = totalFilas === 0 ? 0 : (paginaActual - 1) * tamano + 1;
        const hasta = Math.min(paginaActual * tamano, totalFilas);
        if (resumen) resumen.textContent = totalFilas === 0 ? 'Sin resultados' : `Mostrando ${desde} a ${hasta} de ${totalFilas} venta(s)`;
        if (totalVendido) totalVendido.textContent = `Total vendido: ${window.UI.moneda(respuesta.totalVendido || 0)}`;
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

    function formatearFecha(valor) {
        if (!valor) return '-';
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? String(valor) : fecha.toLocaleString('es-PE');
    }
});
