window.Carrito = (() => {
    const STORAGE_KEY = 'yipis_carrito_v1';
    let items = cargar();
    let modalInstancia = null;

    function cargar() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const data = raw ? JSON.parse(raw) : [];
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function guardar() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        actualizarBadge();
    }

    function totalCantidad() {
        return items.reduce((acc, item) => acc + Number(item.cantidad || 0), 0);
    }

    function totalMonto() {
        return items.reduce((acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0), 0);
    }

    function formatearMoneda(valor) {
        return `S/ ${Number(valor || 0).toFixed(2)}`;
    }

    async function consultarStockActual(idProducto, stockFallback) {
        try {
            if (window.Api && typeof window.Api.get === 'function') {
                const resp = await window.Api.get(`/api/productos/${idProducto}/stock`);
                if (resp && typeof resp.stock === 'number') return resp.stock;
            }
        } catch {
            // Si el endpoint no responde, usa el stock recibido del catálogo
        }
        return Number(stockFallback ?? 0);
    }

    async function agregar(producto) {
        if (!producto || !producto.idProducto) return;

        const stockDisponible = await consultarStockActual(producto.idProducto, producto.stock);
        if (stockDisponible <= 0) {
            UI?.toast?.('Este producto no tiene stock disponible.', 'warning');
            return;
        }

        const existente = items.find(i => i.idProducto === producto.idProducto);
        const nuevaCantidad = (existente ? existente.cantidad : 0) + 1;

        if (nuevaCantidad > stockDisponible) {
            UI?.toast?.(`Stock máximo disponible: ${stockDisponible} unidad(es).`, 'warning');
            return;
        }

        if (existente) {
            existente.cantidad = nuevaCantidad;
            existente.stock = stockDisponible;
            existente.precio = Number(producto.precio ?? existente.precio);
            existente.nombre = producto.nombre ?? existente.nombre;
        } else {
            items.push({
                idProducto: producto.idProducto,
                nombre: producto.nombre,
                precio: Number(producto.precio),
                stock: stockDisponible,
                cantidad: 1
            });
        }

        guardar();
        renderizarModal();
        UI?.toast?.(`"${producto.nombre}" agregado al carrito.`, 'success');
    }

    function cambiarCantidad(idProducto, delta) {
        const item = items.find(i => i.idProducto === idProducto);
        if (!item) return;

        const nueva = item.cantidad + delta;
        if (nueva <= 0) {
            eliminar(idProducto);
            return;
        }
        if (nueva > item.stock) {
            UI?.toast?.(`Solo hay ${item.stock} unidad(es) en stock.`, 'warning');
            return;
        }

        item.cantidad = nueva;
        guardar();
        renderizarModal();
    }

    function eliminar(idProducto) {
        items = items.filter(i => i.idProducto !== idProducto);
        guardar();
        renderizarModal();
    }

    function vaciar() {
        items = [];
        guardar();
        renderizarModal();
    }

    function asegurarInterfaz() {
        if (!document.getElementById('btnFlotanteCarrito')) {
            const btn = document.createElement('button');
            btn.id = 'btnFlotanteCarrito';
            btn.type = 'button';
            btn.className = 'btn btn-yipis shadow position-fixed bottom-0 end-0 m-4 rounded-pill px-3 py-2';
            btn.style.zIndex = '1040';
            btn.innerHTML = 'Carrito (<span id="badgeCarritoFlotante">0</span>)';
            btn.addEventListener('click', abrir);
            document.body.appendChild(btn);
        }

        if (!document.getElementById('modalCarritoYipis')) {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = `
                <div class="modal fade" id="modalCarritoYipis" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-lg modal-dialog-scrollable">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">Carrito de compras</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                            </div>
                            <div class="modal-body">
                                <div id="carritoClienteWrapper" class="mb-3 d-none">
                                    <label for="carritoSelectCliente" class="form-label fw-semibold">Cliente</label>
                                    <select id="carritoSelectCliente" class="form-select">
                                        <option value="">Seleccione un cliente...</option>
                                    </select>
                                </div>
                                <div id="carritoContenido"></div>
                            </div>
                            <div class="modal-footer justify-content-between">
                                <div class="fw-bold fs-5">Total: <span id="carritoTotalTexto">S/ 0.00</span></div>
                                <div class="d-flex gap-2">
                                    <button type="button" class="btn btn-outline-secondary" id="btnVaciarCarrito">Vaciar</button>
                                    <button type="button" class="btn btn-yipis" id="btnConfirmarVenta">Confirmar venta</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(wrapper.firstElementChild);

            document.getElementById('btnVaciarCarrito').addEventListener('click', vaciar);
            document.getElementById('btnConfirmarVenta').addEventListener('click', confirmarVenta);
        }

        actualizarBadge();
    }

    function actualizarBadge() {
        const badge = document.getElementById('badgeCarritoFlotante');
        if (badge) badge.textContent = String(totalCantidad());
    }

    async function cargarComboClientesSiAplica() {
        const wrapper = document.getElementById('carritoClienteWrapper');
        const select = document.getElementById('carritoSelectCliente');
        if (!wrapper || !select) return;

        const sesion = window.Auth?.usuario?.() || {};
        const perfil = sesion.perfil || sesion.rol || '';

        if (perfil === 'Vendedor' || perfil === 'Administrador') {
            wrapper.classList.remove('d-none');
            if (select.options.length <= 1 && window.Api?.get) {
                try {
                    const lista = await window.Api.get('/api/clientes/combo');
                    (lista || []).forEach(c => {
                        const opt = document.createElement('option');
                        opt.value = c.idCliente;
                        opt.textContent = `${c.nombre} (${c.documento || 'S/D'})`;
                        select.appendChild(opt);
                    });
                } catch {
                    UI?.toast?.('No se pudo cargar la lista de clientes.', 'danger');
                }
            }
        } else {
            wrapper.classList.add('d-none');
        }
    }

    function renderizarModal() {
        const contenedor = document.getElementById('carritoContenido');
        const totalEl = document.getElementById('carritoTotalTexto');
        const btnConfirmar = document.getElementById('btnConfirmarVenta');
        if (!contenedor) return;

        if (items.length === 0) {
            contenedor.innerHTML = '<p class="text-muted text-center my-4">Tu carrito está vacío. Agrega productos desde el catálogo.</p>';
            if (totalEl) totalEl.textContent = formatearMoneda(0);
            if (btnConfirmar) btnConfirmar.disabled = true;
            return;
        }

        if (btnConfirmar) btnConfirmar.disabled = false;
        if (totalEl) totalEl.textContent = formatearMoneda(totalMonto());

        const filas = items.map(item => `
            <tr>
                <td>${item.nombre}</td>
                <td class="text-end">${formatearMoneda(item.precio)}</td>
                <td class="text-center">
                    <div class="btn-group btn-group-sm" role="group">
                        <button type="button" class="btn btn-outline-secondary" data-accion="restar" data-id="${item.idProducto}">-</button>
                        <span class="btn btn-light disabled">${item.cantidad}</span>
                        <button type="button" class="btn btn-outline-secondary" data-accion="sumar" data-id="${item.idProducto}">+</button>
                    </div>
                </td>
                <td class="text-end fw-semibold">${formatearMoneda(item.precio * item.cantidad)}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-outline-danger" data-accion="eliminar" data-id="${item.idProducto}">Quitar</button>
                </td>
            </tr>`).join('');

        contenedor.innerHTML = `
            <div class="table-responsive">
                <table class="table align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th class="text-end">Precio</th>
                            <th class="text-center">Cantidad</th>
                            <th class="text-end">Subtotal</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
            </div>`;

        contenedor.querySelectorAll('button[data-accion]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const accion = btn.dataset.accion;
                if (accion === 'sumar') cambiarCantidad(id, 1);
                if (accion === 'restar') cambiarCantidad(id, -1);
                if (accion === 'eliminar') eliminar(id);
            });
        });
    }

    async function abrir() {
        asegurarInterfaz();
        await cargarComboClientesSiAplica();
        renderizarModal();
        const modalEl = document.getElementById('modalCarritoYipis');
        modalInstancia = bootstrap.Modal.getOrCreateInstance(modalEl);
        modalInstancia.show();
    }

    async function confirmarVenta() {
        if (items.length === 0) return;

        const sesion = window.Auth?.usuario?.() || {};
        const perfil = sesion.perfil || sesion.rol || '';
        const selectCliente = document.getElementById('carritoSelectCliente');

        let idCliente = null;
        if (perfil === 'Vendedor' || perfil === 'Administrador') {
            idCliente = Number(selectCliente?.value || 0);
            if (!idCliente) {
                UI?.toast?.('Selecciona un cliente antes de confirmar la venta.', 'warning');
                return;
            }
        }

        const payload = {
            idCliente: idCliente,
            items: items.map(i => ({
                idProducto: i.idProducto,
                cantidad: i.cantidad
            }))
        };

        const btnConfirmar = document.getElementById('btnConfirmarVenta');
        if (btnConfirmar) btnConfirmar.disabled = true;

        try {
            const respuesta = await window.Api.post('/api/ventas', payload);
            vaciar();
            modalInstancia?.hide();
            UI?.toast?.(`Venta #${respuesta?.idVenta ?? ''} registrada correctamente.`, 'success');
            if (typeof window.cargarCatalogo === 'function') {
                window.cargarCatalogo();
            }
            if (respuesta?.idVenta) {
                window.location.href = `/Ventas/Comprobante?id=${respuesta.idVenta}`;
            }
        } catch (error) {
            UI?.toast?.(error?.message || 'No se pudo registrar la venta.', 'danger');
        } finally {
            if (btnConfirmar) btnConfirmar.disabled = items.length === 0;
        }
    }

    document.addEventListener('DOMContentLoaded', asegurarInterfaz);

    return {
        agregar,
        abrir,
        vaciar,
        obtenerItems: () => [...items],
        total: totalMonto
    };
})();