document.addEventListener('DOMContentLoaded', async () => {
    const sesion = window.Auth?.requerir?.([]);
    if (!sesion) return;

    const root = document.getElementById('comprobanteRoot');
    const alerta = document.getElementById('comprobanteAlerta');
    const btnImprimir = document.getElementById('btnImprimirComprobante');

    btnImprimir?.addEventListener('click', () => {
        window.print();
    });

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id') || root?.dataset?.ventaId;
    const idVenta = Number(idParam || 0);

    if (!idVenta || idVenta <= 0) {
        mostrarError('No se indicó un identificador de venta válido.');
        return;
    }

    try {
        const venta = await window.Api.get(`/api/ventas/${idVenta}`);
        renderizarComprobante(venta);
    } catch (error) {
        mostrarError(error?.message || 'No se pudo cargar el comprobante.');
    }

    function mostrarError(mensaje) {
        if (!alerta) return;
        alerta.textContent = mensaje;
        alerta.classList.remove('d-none');
        const body = document.getElementById('compDetalleBody');
        if (body) {
            body.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Sin datos disponibles.</td></tr>';
        }
    }

    function formatearMoneda(valor) {
        return `S/ ${Number(valor || 0).toFixed(2)}`;
    }

    function formatearFecha(valor) {
        if (!valor) return '-';
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? String(valor) : fecha.toLocaleString('es-PE');
    }

    function renderizarComprobante(venta) {
        if (!venta) {
            mostrarError('Comprobante no encontrado.');
            return;
        }

        document.getElementById('compIdVenta').textContent = `${venta.idVenta ?? idVenta}`;
        document.getElementById('compEstado').textContent = venta.estado || 'Registrada';
        document.getElementById('compFecha').textContent = formatearFecha(venta.fechaEmision || venta.fecha || venta.fechaRegistro);
        document.getElementById('compCliente').textContent = venta.cliente || venta.clienteNombre || venta.nombreCliente || (venta.idCliente ? `Cliente #${venta.idCliente}` : '-');
        document.getElementById('compUsuario').textContent = venta.usuario || venta.usuarioNombre || venta.nombreUsuario || (venta.idUsuario ? `Usuario #${venta.idUsuario}` : '-');

        const items = Array.isArray(venta.items) ? venta.items : (Array.isArray(venta.detalles) ? venta.detalles : []);
        const tbody = document.getElementById('compDetalleBody');

        if (items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No hay ítems en este comprobante.</td></tr>';
        } else {
            tbody.innerHTML = items.map((item) => {
                const nombre = window.UI.escapar(item.producto || item.productoNombre || item.nombreProducto || item.nombre || `Producto #${item.idProducto}`);
                const precio = Number(item.precioUnitario ?? item.precio ?? 0);
                const cantidad = Number(item.cantidad ?? 0);
                const subtotal = Number(item.subtotal ?? (precio * cantidad));

                return `
                    <tr>
                        <td data-label="Producto" class="fw-semibold">${nombre}</td>
                        <td data-label="Precio unit." class="text-end tabular-nums">${formatearMoneda(precio)}</td>
                        <td data-label="Cantidad" class="text-center tabular-nums">${cantidad}</td>
                        <td data-label="Subtotal" class="text-end fw-semibold tabular-nums">${formatearMoneda(subtotal)}</td>
                    </tr>`;
            }).join('');
        }

        const totalCalculado = venta.total ?? items.reduce((acc, i) => {
            const p = Number(i.precioUnitario ?? i.precio ?? 0);
            const c = Number(i.cantidad ?? 0);
            return acc + Number(i.subtotal ?? (p * c));
        }, 0);

        document.getElementById('compTotal').textContent = formatearMoneda(totalCalculado);
    }
});