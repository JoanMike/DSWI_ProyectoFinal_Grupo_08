window.UI = (function () {
    let confirmDialog = null;
    let confirmResolver = null;
    let liveAnnouncer = null;
    let toastQueue = [];

    const IMAGENES_PRODUCTO = {
        'helado de fresa': '/img/productos/helado-fresa.webp',
        'helado de lucuma': '/img/productos/helado-lucuma.webp',
        'helado de chocolate': '/img/productos/helado-chocolate.webp',
        'helado de vainilla': '/img/productos/helado-vainilla.webp',
        'paleta de mango': '/img/productos/paleta-mango.webp',
        'paleta de maracuya': '/img/productos/paleta-maracuya.webp',
        'paleta de coco': '/img/productos/paleta-coco.webp',
        'sirope de chocolate': '/img/productos/sirope-chocolate.webp',
        'sirope de fresa': '/img/productos/sirope-fresa.webp',
        'granola': '/img/productos/granola.webp',
        'agua mineral': '/img/productos/agua-mineral.webp',
        'gaseosa': '/img/productos/gaseosa.webp'
    };

    const IMAGENES_CATEGORIA = {
        'helados': '/img/productos/helado-fresa.webp',
        'paletas': '/img/productos/paleta-mango.webp',
        'toppings': '/img/productos/granola.webp',
        'bebidas': '/img/productos/agua-mineral.webp'
    };

    function normalizarTexto(valor) {
        return String(valor ?? '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function resolverImagenProducto(nombre, categoria) {
        const claveNombre = normalizarTexto(nombre);
        if (IMAGENES_PRODUCTO[claveNombre]) {
            return IMAGENES_PRODUCTO[claveNombre];
        }
        for (const [clave, ruta] of Object.entries(IMAGENES_PRODUCTO)) {
            if (claveNombre.includes(clave) || clave.includes(claveNombre)) {
                return ruta;
            }
        }
        const claveCat = normalizarTexto(categoria);
        if (IMAGENES_CATEGORIA[claveCat]) {
            return IMAGENES_CATEGORIA[claveCat];
        }
        return '/img/productos/helado-vainilla.webp';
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

    function anunciar(mensaje) {
        if (typeof document.ariaNotify === 'function') {
            document.ariaNotify(mensaje);
            return;
        }
        if (!liveAnnouncer) {
            const label = document.createElement('p');
            label.className = 'visually-hidden';
            label.textContent = 'Notificaciones del sistema';
            liveAnnouncer = document.createElement('div');
            liveAnnouncer.id = 'yipisLiveAnnouncer';
            liveAnnouncer.setAttribute('aria-live', 'polite');
            liveAnnouncer.className = 'visually-hidden';
            document.body.append(label, liveAnnouncer);
        }
        liveAnnouncer.textContent = '';
        window.setTimeout(() => {
            liveAnnouncer.textContent = mensaje;
        }, 50);
    }

    function asegurarContenedorToast() {
        let contenedor = document.getElementById('contenedorToast');
        if (!contenedor) {
            contenedor = document.createElement('div');
            contenedor.id = 'contenedorToast';
            contenedor.className = 'yipis-toast-region';
            contenedor.setAttribute('role', 'region');
            contenedor.setAttribute('aria-label', 'Notificaciones');
            document.body.appendChild(contenedor);
        }
        return contenedor;
    }

    function modalAbierto() {
        return Boolean(document.querySelector('dialog:modal, .modal.show'));
    }

    function toast(mensaje, tipo) {
        if (!mensaje) return;

        // Avoid surfacing background toasts behind native top-layer modal dialogs
        if (document.querySelector('dialog:modal')) {
            toastQueue.push({ mensaje, tipo });
            return;
        }

        const contenedor = asegurarContenedorToast();
        const variante = tipo === 'danger'
            ? 'yipis-toast-danger'
            : tipo === 'success'
                ? 'yipis-toast-success'
                : tipo === 'warning'
                    ? 'yipis-toast-warning'
                    : 'yipis-toast-info';

        const icono = tipo === 'danger'
            ? '!'
            : tipo === 'success'
                ? '✓'
                : tipo === 'warning'
                    ? '⚠'
                    : 'i';

        const elemento = document.createElement('div');
        elemento.className = 'yipis-toast ' + variante;
        elemento.setAttribute('data-toast-item', 'true');

        const cuerpo = document.createElement('div');
        cuerpo.className = 'yipis-toast-content';

        const badgeIcono = document.createElement('span');
        badgeIcono.className = 'yipis-toast-icon';
        badgeIcono.setAttribute('aria-hidden', 'true');
        badgeIcono.textContent = icono;

        const texto = document.createElement('span');
        texto.className = 'yipis-toast-text';
        texto.textContent = mensaje;

        const btnCerrar = document.createElement('button');
        btnCerrar.type = 'button';
        btnCerrar.className = 'yipis-toast-close';
        btnCerrar.setAttribute('aria-label', 'Cerrar notificación');
        btnCerrar.textContent = '×';

        cuerpo.append(badgeIcono, texto, btnCerrar);
        elemento.appendChild(cuerpo);
        contenedor.appendChild(elemento);

        anunciar(mensaje);

        let temporizador = null;
        let pausado = false;

        function cerrar(devolverFoco) {
            if (temporizador) {
                clearTimeout(temporizador);
                temporizador = null;
            }
            const estabaEnfocado = elemento.contains(document.activeElement);
            const siguiente = elemento.nextElementSibling || elemento.previousElementSibling;
            elemento.classList.add('is-leaving');
            window.setTimeout(() => {
                elemento.remove();
                if (devolverFoco && estabaEnfocado && siguiente) {
                    siguiente.querySelector('.yipis-toast-close')?.focus();
                }
            }, 180);
        }

        function programarCierre() {
            if (pausado) return;
            clearTimeout(temporizador);
            temporizador = window.setTimeout(() => cerrar(false), 3800);
        }

        btnCerrar.addEventListener('click', () => cerrar(true));
        elemento.addEventListener('focusin', () => {
            pausado = true;
            clearTimeout(temporizador);
        });
        elemento.addEventListener('focusout', () => {
            pausado = false;
            programarCierre();
        });
        elemento.addEventListener('mouseenter', () => {
            pausado = true;
            clearTimeout(temporizador);
        });
        elemento.addEventListener('mouseleave', () => {
            pausado = false;
            programarCierre();
        });

        programarCierre();
    }

    function vaciarColaToasts() {
        if (!toastQueue.length || modalAbierto()) return;
        const pendientes = toastQueue.splice(0);
        pendientes.forEach((item) => toast(item.mensaje, item.tipo));
    }

    function asegurarDialogoConfirmacion() {
        if (confirmDialog) return confirmDialog;

        const dialog = document.createElement('dialog');
        dialog.id = 'yipisConfirmDialog';
        dialog.className = 'yipis-confirm-dialog';
        dialog.setAttribute('closedby', 'any');
        dialog.setAttribute('aria-labelledby', 'yipisConfirmTitle');
        dialog.setAttribute('aria-describedby', 'yipisConfirmMessage');

        dialog.innerHTML = `
            <form method="dialog" class="yipis-confirm-form">
                <div class="yipis-confirm-header">
                    <span class="yipis-confirm-badge" aria-hidden="true">!</span>
                    <h1 id="yipisConfirmTitle" class="yipis-confirm-title">Confirmar acción</h1>
                </div>
                <p id="yipisConfirmMessage" class="yipis-confirm-message"></p>
                <div class="yipis-confirm-actions">
                    <button type="submit" value="cancel" class="btn btn-outline-secondary" id="yipisConfirmCancel" autofocus>Cancelar</button>
                    <button type="submit" value="confirm" class="btn btn-danger" id="yipisConfirmOk">Sí, continuar</button>
                </div>
            </form>`;

        document.body.appendChild(dialog);

        // Fallback for browsers without native closedby support
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const outside = (e) => {
                const r = dialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let pressedOutside = false;
            dialog.addEventListener('pointerdown', (e) => {
                pressedOutside = outside(e);
            });
            dialog.addEventListener('pointerup', (e) => {
                if (pressedOutside && outside(e)) {
                    dialog.close('cancel');
                }
            });
        }

        dialog.addEventListener('close', () => {
            const aceptado = dialog.returnValue === 'confirm';
            dialog.returnValue = '';
            const resolver = confirmResolver;
            confirmResolver = null;
            if (resolver) resolver(aceptado);
            window.setTimeout(vaciarColaToasts, 50);
        });

        confirmDialog = dialog;
        return dialog;
    }

    function confirmar(mensaje, opciones) {
        const cfg = opciones || {};
        const dialog = asegurarDialogoConfirmacion();
        document.getElementById('yipisConfirmTitle').textContent = cfg.titulo || 'Confirmar acción';
        document.getElementById('yipisConfirmMessage').textContent = mensaje || '¿Deseas continuar?';
        const btnOk = document.getElementById('yipisConfirmOk');
        btnOk.textContent = cfg.textoConfirmar || 'Confirmar';
        btnOk.className = 'btn ' + (cfg.claseConfirmar || 'btn-danger');
        document.getElementById('yipisConfirmCancel').textContent = cfg.textoCancelar || 'Cancelar';

        return new Promise((resolve) => {
            confirmResolver = resolve;
            dialog.returnValue = '';
            dialog.showModal();
            document.getElementById('yipisConfirmCancel').focus();
        });
    }

    function iniciarValidacion(root) {
        const scope = root || document;
        const soportaUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
        const dirtyState = new WeakMap();
        const flagged = new WeakSet();

        const linkError = (el, shown) => {
            const errorId = el.dataset.error;
            if (!errorId) return;
            const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
            if (shown) ids.push(errorId);
            if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
            else el.removeAttribute('aria-describedby');
        };

        const syncAria = (el) => {
            if (!el || !el.matches || !el.matches('input, select, textarea')) return;
            if (el.type === 'hidden' || el.type === 'search') return;

            let invalid = false;
            if (soportaUserInvalid) {
                invalid = el.matches(':user-invalid');
            } else {
                const st = dirtyState.get(el);
                invalid = Boolean(st && st.hasBlurred && st.hasInteracted && !el.validity.valid);
                el.classList.toggle('user-invalid-fallback', invalid);
                el.classList.toggle('user-valid-fallback', Boolean(st && st.hasBlurred && st.hasInteracted && el.validity.valid));
            }

            if (invalid) {
                el.setAttribute('aria-invalid', 'true');
                linkError(el, true);
                flagged.add(el);
            } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
                el.setAttribute('aria-invalid', 'false');
                linkError(el, false);
                flagged.delete(el);
            }
        };

        scope.querySelectorAll('input:not([type="hidden"]):not([type="search"]), select, textarea').forEach((el) => {
            if (!el.hasAttribute('aria-invalid')) {
                el.setAttribute('aria-invalid', 'false');
            }
        });

        scope.addEventListener('blur', (e) => {
            const el = e.target;
            if (!el?.matches?.('input, select, textarea')) return;
            const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
            st.hasBlurred = true;
            dirtyState.set(el, st);
            syncAria(el);
        }, true);

        scope.addEventListener('input', (e) => {
            const el = e.target;
            if (!el?.matches?.('input, select, textarea')) return;
            const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
            st.hasInteracted = true;
            dirtyState.set(el, st);
            if (el.hasAttribute('aria-invalid')) syncAria(el);
        });

        scope.addEventListener('change', (e) => {
            const el = e.target;
            if (!el?.matches?.('input, select, textarea')) return;
            const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
            st.hasInteracted = true;
            st.hasBlurred = true;
            dirtyState.set(el, st);
            syncAria(el);
        }, true);

        scope.addEventListener('invalid', (e) => {
            const el = e.target;
            dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
            syncAria(el);
        }, true);

        scope.addEventListener('reset', (e) => {
            window.setTimeout(() => {
                [...(e.target.elements || [])].forEach((el) => {
                    dirtyState.delete(el);
                    el.classList?.remove('user-invalid-fallback', 'user-valid-fallback');
                    syncAria(el);
                });
            });
        }, true);
    }

    function moneda(valor) {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor || 0);
    }

    document.addEventListener('DOMContentLoaded', () => iniciarValidacion(document));

    return {
        toast,
        moneda,
        confirmar,
        escapar,
        resolverImagenProducto,
        iniciarValidacion
    };
})();
