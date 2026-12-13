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
        window.dispatchEvent(new CustomEvent('yipis:carrito-actualizado'));
    }

    function totalCantidad() {
        return items.reduce((acc, item) => acc + Number(item.cantidad || 0), 0);
    }

    function totalMonto() {
        return items.reduce((acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0), 0);
    }

    function formatearMoneda(valor) {
        return window.UI?.moneda ? window.UI.moneda(valor) : `S/ ${Number(valor || 0).toFixed(2)}`;
    }

    async function consultarStockActual(idProducto, stockFallback) {
        try {
            if (window.Api && typeof window.Api.get === 'function') {
                const resp = await window.Api.get(`/api/productos/${idProducto}/stock`);
                if (resp && typeof resp.stock === 'number') return resp.stock;
            }
        } catch {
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

        const existente = items.find((i) => i.idProducto === producto.idProducto);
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
            existente.categoria = producto.categoria ?? existente.categoria;
        } else {
            items.push({
                idProducto: producto.idProducto,
                nombre: producto.nombre,
                categoria: producto.categoria || '',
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
        const item = items.find((i) => i.idProducto === idProducto);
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
        items = items.filter((i) => i.idProducto !== idProducto);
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
            btn.className = 'btn btn-yipis yipis-fab-carrito shadow-lg position-fixed bottom-0 end-0 m-4 rounded-pill px-4 py-2 d-flex align-items-center gap-2';
            btn.style.zIndex = '1040';
            btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span>Ver carrito</span><span class="badge rounded-pill text-bg-light text-dark tabular-nums" id="badgeCarritoFlotante">0</span>';
            btn.addEventListener('click', abrir);
            document.body.appendChild(btn);
        }

        if (!document.getElementById('modalCarritoYipis')) {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = `
                <div class="modal fade" id="modalCarritoYipis" tabindex="-1" aria-labelledby="modalCarritoTitulo" aria-hidden="true">
                    <div class="modal-dialog modal-lg modal-dialog-scrollable">
                        <div class="modal-content border-0 shadow-lg">
                            <div class="modal-header border-bottom">
                                <div>
                                    <h2 class="modal-title h5 mb-0" id="modalCarritoTitulo">Carrito de compras</h2>
                                    <p class="small text-muted mb-0">Revisa tus productos y confirma tu pedido.</p>
                                </div>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                            </div>
                            <div class="modal-body">
                                <div id="carritoClienteWrapper" class="mb-3 d-none">
                                    <label for="carritoSelectCliente" class="form-label fw-semibold">Cliente para la venta en mostrador</label>
                                    <select id="carritoSelectCliente" class="form-select">
                                        <option value="">Seleccione un cliente...</option>
                                    </select>
                                </div>
                                <div id="carritoContenido"></div>
                            </div>
                            <div class="modal-footer justify-content-between bg-light-subtle">
                                <div>
                                    <div class="small text-muted">Total a pagar</div>
                                    <div class="fw-bold fs-4 text-primary-emphasis tabular-nums" id="carritoTotalTexto">S/ 0.00</div>
                                </div>
                                <div class="d-flex gap-2">
                                    <button type="button" class="btn btn-outline-secondary" id="btnVaciarCarrito">Vaciar</button>
                                    <button type="button" class="btn btn-yipis px-4" id="btnConfirmarVenta">Confirmar venta</button>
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
        const cantidad = String(totalCantidad());
        const badge = document.getElementById('badgeCarritoFlotante');
        if (badge) badge.textContent = cantidad;
        const badgeHeader = document.getElementById('badgeCarritoHeader');
        if (badgeHeader) badgeHeader.textContent = cantidad;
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
                    (lista || []).forEach((c) => {
                        const opt = document.createElement('option');
                        opt.value = c.idCliente;
                        opt.textContent = `${c.nombres || c.nombre || 'Cliente'} (${c.documento || 'S/D'})`;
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
        const btnVaciar = document.getElementById('btnVaciarCarrito');
        if (!contenedor) return;

        if (items.length === 0) {
            contenedor.innerHTML = '<div class="text-center py-5 text-muted"><div class="fs-2 mb-2" aria-hidden="true">🍨</div><p class="mb-0">Tu carrito está vacío. Agrega productos desde el catálogo.</p></div>';
            if (totalEl) totalEl.textContent = formatearMoneda(0);
            if (btnConfirmar) btnConfirmar.disabled = true;
            if (btnVaciar) btnVaciar.disabled = true;
            return;
        }

        if (btnConfirmar) btnConfirmar.disabled = false;
        if (btnVaciar) btnVaciar.disabled = false;
        if (totalEl) totalEl.textContent = formatearMoneda(totalMonto());

        const escapar = window.UI?.escapar || ((v) => String(v ?? ''));
        const filas = items.map((item) => {
            const imgSrc = window.UI?.resolverImagenProducto
                ? window.UI.resolverImagenProducto(item.nombre, item.categoria)
                : '';
            const nombreSeguro = escapar(item.nombre);
            return `
            <tr>
                <td data-label="Producto">
                    <div class="d-flex align-items-center gap-2">
                        ${imgSrc ? `<img src="${escapar(imgSrc)}" alt="" width="44" height="33" class="yipis-table-thumb" loading="lazy" decoding="async" />` : ''}
                        <div>
                            <div class="fw-semibold">${nombreSeguro}</div>
                            <div class="small text-muted">Stock disp.: ${Number(item.stock || 0)}</div>
                        </div>
                    </div>
                </td>
                <td data-label="Precio" class="text-end tabular-nums">${formatearMoneda(item.precio)}</td>
                <td data-label="Cantidad" class="text-center">
                    <div class="btn-group btn-group-sm" role="group" aria-label="Cantidad de ${nombreSeguro}">
                        <button type="button" class="btn btn-outline-secondary" data-accion="restar" data-id="${item.idProducto}" aria-label="Disminuir cantidad">−</button>
                        <span class="btn btn-light disabled tabular-nums">${item.cantidad}</span>
                        <button type="button" class="btn btn-outline-secondary" data-accion="sumar" data-id="${item.idProducto}" aria-label="Aumentar cantidad">+</button>
                    </div>
                </td>
                <td data-label="Subtotal" class="text-end fw-semibold tabular-nums">${formatearMoneda(item.precio * item.cantidad)}</td>
                <td data-label="Acción" class="text-end">
                    <button type="button" class="btn btn-sm btn-outline-danger" data-accion="eliminar" data-id="${item.idProducto}">Quitar</button>
                </td>
            </tr>`;
        }).join('');

        contenedor.innerHTML = `
            <div class="table-wrapper" tabindex="0" role="region" aria-label="Detalle del carrito de compras">
                <table class="table align-middle mb-0">
                    <thead>
                        <tr>
                            <th scope="col">Producto</th>
                            <th scope="col" class="text-end">Precio</th>
                            <th scope="col" class="text-center">Cantidad</th>
                            <th scope="col" class="text-end">Subtotal</th>
                            <th scope="col" class="text-end">Acción</th>
                        </tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
            </div>`;

        contenedor.querySelectorAll('button[data-accion]').forEach((btn) => {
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
                selectCliente?.focus();
                return;
            }
        }

        const payload = {
            idCliente: idCliente,
            items: items.map((i) => ({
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
