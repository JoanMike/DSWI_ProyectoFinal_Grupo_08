window.Usuarios = (function () {
    const tamano = 10;
    const estado = { pagina: 1, texto: '' };
    let modal = null;
    let temporizador = null;
    let perfiles = [];
    let usuarioActual = null;

    const tbody = () => document.getElementById('tbodyUsuarios');

    function celda(texto, clase) {
        const td = document.createElement('td');
        td.textContent = texto || '';
        if (clase) {
            td.className = clase;
        }
        return td;
    }

    function boton(texto, clase, accion, id) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm ' + clase;
        b.textContent = texto;
        b.dataset.accion = accion;
        b.dataset.id = id;
        return b;
    }

    function filaVacia(mensaje) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'usuarios-vacio';
        td.textContent = mensaje;
        tr.appendChild(td);
        return tr;
    }

    function dibujarTabla(items) {
        const cuerpo = tbody();
        cuerpo.replaceChildren();

        if (items.length === 0) {
            cuerpo.appendChild(filaVacia('No se encontraron usuarios.'));
            return;
        }

        items.forEach((usuario) => {
            const tr = document.createElement('tr');
            const tdNom = celda(usuario.nombre, 'fw-semibold');
            tdNom.dataset.label = 'Nombre';
            tr.appendChild(tdNom);
            const tdCor = celda(usuario.correo);
            tdCor.dataset.label = 'Correo';
            tr.appendChild(tdCor);
            const tdPerf = document.createElement('td');
            tdPerf.dataset.label = 'Perfil';
            const badgePerf = document.createElement('span');
            badgePerf.className = 'badge text-bg-light border';
            badgePerf.textContent = usuario.perfil;
            tdPerf.appendChild(badgePerf);
            tr.appendChild(tdPerf);

            const estadoCelda = document.createElement('td');
            estadoCelda.dataset.label = 'Estado';
            const insignia = document.createElement('span');
            insignia.className = 'badge ' + (usuario.estado ? 'text-bg-success' : 'text-bg-secondary');
            insignia.textContent = usuario.estado ? 'Activo' : 'Inactivo';
            estadoCelda.appendChild(insignia);
            tr.appendChild(estadoCelda);

            const acciones = document.createElement('td');
            acciones.className = 'text-end usuarios-acciones';
            acciones.dataset.label = 'Acciones';
            acciones.appendChild(boton('Editar', 'btn-outline-primary me-1', 'editar', usuario.idUsuario));
            if (!usuarioActual || usuario.idUsuario !== usuarioActual.idUsuario) {
                acciones.appendChild(boton('Eliminar', 'btn-outline-danger', 'eliminar', usuario.idUsuario));
            }
            tr.appendChild(acciones);

            cuerpo.appendChild(tr);
        });
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = document.createElement('li');
        li.className = 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : '');
        const botonPagina = document.createElement('button');
        botonPagina.type = 'button';
        botonPagina.className = 'page-link';
        botonPagina.textContent = texto;
        botonPagina.dataset.pagina = pagina;
        botonPagina.disabled = deshabilitado;
        li.appendChild(botonPagina);
        return li;
    }

    function dibujarPaginacion(resultado) {
        const lista = document.getElementById('paginacionUsuarios');
        lista.replaceChildren();

        const resumen = document.getElementById('resumenUsuarios');
        if (resultado.totalFilas === 0) {
            resumen.textContent = 'Sin resultados';
            return;
        }

        const desde = (resultado.pagina - 1) * resultado.tamano + 1;
        const hasta = Math.min(resultado.pagina * resultado.tamano, resultado.totalFilas);
        resumen.textContent = 'Mostrando ' + desde + ' a ' + hasta + ' de ' + resultado.totalFilas + ' usuarios';

        if (resultado.totalPaginas <= 1) {
            return;
        }

        lista.appendChild(itemPagina('Anterior', resultado.pagina - 1, resultado.pagina === 1, false));
        for (let numero = 1; numero <= resultado.totalPaginas; numero++) {
            lista.appendChild(itemPagina(String(numero), numero, false, numero === resultado.pagina));
        }
        lista.appendChild(itemPagina('Siguiente', resultado.pagina + 1, resultado.pagina === resultado.totalPaginas, false));
    }

    async function cargar() {
        const parametros = new URLSearchParams({ pagina: estado.pagina, tamano });
        if (estado.texto) {
            parametros.set('texto', estado.texto);
        }

        try {
            const resultado = await Api.get('/api/usuarios?' + parametros.toString());
            if (resultado.items.length === 0 && estado.pagina > 1) {
                estado.pagina = Math.max(1, resultado.totalPaginas || 1);
                return cargar();
            }
            dibujarTabla(resultado.items);
            dibujarPaginacion(resultado);
        } catch (error) {
            tbody().replaceChildren(filaVacia('No se pudo cargar la lista de usuarios.'));
            UI.toast(error.message, 'danger');
        }
    }

    function llenarPerfiles() {
        const select = document.getElementById('usuarioPerfil');
        select.replaceChildren();
        const inicial = document.createElement('option');
        inicial.value = '';
        inicial.textContent = 'Selecciona un perfil';
        select.appendChild(inicial);
        perfiles.forEach((perfil) => {
            const opcion = document.createElement('option');
            opcion.value = perfil.idPerfil;
            opcion.textContent = perfil.nombre;
            select.appendChild(opcion);
        });
    }

    async function cargarPerfiles() {
        perfiles = await Api.get('/api/usuarios/perfiles');
        llenarPerfiles();
    }

    function mostrarErrorModal(mensaje) {
        const caja = document.getElementById('errorUsuario');
        caja.textContent = mensaje;
        caja.classList.toggle('d-none', !mensaje);
    }

    function aplicarModoSelf(esPropio) {
        document.getElementById('usuarioPerfil').disabled = esPropio;
        document.getElementById('usuarioEstado').disabled = esPropio;
        document.getElementById('ayudaPropio').classList.toggle('d-none', !esPropio);
    }

    function abrirModal(usuario) {
        const edicion = Boolean(usuario);
        const esPropio = edicion && usuarioActual && Number(usuario.idUsuario) === Number(usuarioActual.idUsuario);
        document.getElementById('modalUsuarioTitulo').textContent = edicion ? 'Editar usuario' : 'Nuevo usuario';
        document.getElementById('usuarioId').value = edicion ? usuario.idUsuario : '';
        document.getElementById('usuarioNombre').value = edicion ? usuario.nombre : '';
        document.getElementById('usuarioCorreo').value = edicion ? usuario.correo : '';
        document.getElementById('usuarioPerfil').value = edicion ? usuario.idPerfil : '';
        document.getElementById('usuarioClave').value = '';
        document.getElementById('usuarioClave').placeholder = edicion ? 'Dejar vacía para conservarla' : '';
        document.getElementById('usuarioEstado').checked = edicion ? usuario.estado : true;
        aplicarModoSelf(esPropio);
        mostrarErrorModal('');
        modal.show();
    }

    function leerFormulario() {
        const clave = document.getElementById('usuarioClave').value.trim();
        return {
            idPerfil: Number(document.getElementById('usuarioPerfil').value),
            nombre: document.getElementById('usuarioNombre').value.trim(),
            correo: document.getElementById('usuarioCorreo').value.trim(),
            clave: clave || null,
            estado: document.getElementById('usuarioEstado').checked
        };
    }

    function validar(datos, esNuevo) {
        if (!datos.idPerfil) {
            return 'Selecciona un perfil.';
        }
        if (!datos.nombre) {
            return 'El nombre es obligatorio.';
        }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.correo)) {
            return 'El correo no tiene un formato válido.';
        }
        if (esNuevo && !datos.clave) {
            return 'La clave es obligatoria.';
        }
        if (datos.clave && datos.clave.length < 6) {
            return 'La clave debe tener al menos 6 caracteres.';
        }
        return '';
    }

    async function guardar(evento) {
        evento.preventDefault();
        mostrarErrorModal('');

        const datos = leerFormulario();
        const id = document.getElementById('usuarioId').value;
        const problema = validar(datos, !id);
        if (problema) {
            mostrarErrorModal(problema);
            return;
        }

        const botonGuardar = document.getElementById('btnGuardarUsuario');
        botonGuardar.disabled = true;
        try {
            if (id) {
                await Api.put('/api/usuarios/' + id, datos);
                UI.toast('Usuario actualizado.', 'success');
            } else {
                await Api.post('/api/usuarios', datos);
                UI.toast('Usuario registrado.', 'success');
            }
            modal.hide();
            await cargar();
        } catch (error) {
            mostrarErrorModal(error.message);
        } finally {
            botonGuardar.disabled = false;
        }
    }

    function editar(id) {
        const fila = document.querySelector('button[data-accion="editar"][data-id="' + id + '"]').closest('tr');
        if (!fila) {
            return;
        }

        const celdas = fila.cells;
        const perfilNombre = celdas[2].textContent.trim();
        const perfil = perfiles.find((item) => item.nombre === perfilNombre);
        abrirModal({
            idUsuario: id,
            nombre: celdas[0].textContent,
            correo: celdas[1].textContent,
            idPerfil: perfil ? perfil.idPerfil : '',
            estado: celdas[3].textContent.trim() === 'Activo'
        });
    }

    async function eliminar(id) {
        if (usuarioActual && Number(id) === usuarioActual.idUsuario) {
            UI.toast('No puedes eliminar tu propio usuario.', 'danger');
            return;
        }

        const fila = document.querySelector('button[data-accion="eliminar"][data-id="' + id + '"]').closest('tr');
        const nombre = fila ? fila.cells[0].textContent : '';
        if (!(await UI.confirmar('¿Dar de baja al usuario "' + nombre + '"?', { titulo: 'Dar de baja usuario', textoConfirmar: 'Sí, dar de baja' }))) {
            return;
        }

        try {
            await Api.del('/api/usuarios/' + id);
            UI.toast('Usuario dado de baja.', 'success');
            await cargar();
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    function enlazarEventos() {
        document.getElementById('btnNuevoUsuario').addEventListener('click', () => abrirModal(null));
        document.getElementById('formUsuario').addEventListener('submit', guardar);
        document.getElementById('formFiltros').addEventListener('submit', (evento) => evento.preventDefault());

        document.getElementById('filtroTexto').addEventListener('input', (evento) => {
            clearTimeout(temporizador);
            temporizador = setTimeout(() => {
                estado.texto = evento.target.value.trim();
                estado.pagina = 1;
                cargar();
            }, 300);
        });

        document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
            document.getElementById('filtroTexto').value = '';
            estado.texto = '';
            estado.pagina = 1;
            cargar();
        });

        tbody().addEventListener('click', (evento) => {
            const objetivo = evento.target.closest('button[data-accion]');
            if (!objetivo) {
                return;
            }
            const id = objetivo.dataset.id;
            if (objetivo.dataset.accion === 'editar') {
                editar(id);
            } else if (objetivo.dataset.accion === 'eliminar') {
                eliminar(id);
            }
        });

        document.getElementById('paginacionUsuarios').addEventListener('click', (evento) => {
            const objetivo = evento.target.closest('button[data-pagina]');
            if (!objetivo || objetivo.disabled) {
                return;
            }
            estado.pagina = Number(objetivo.dataset.pagina);
            cargar();
        });
    }

    async function init() {
        usuarioActual = Auth.requerir(['Administrador']);
        if (!usuarioActual) {
            return;
        }

        Auth.aplicarMenu();
        modal = new bootstrap.Modal(document.getElementById('modalUsuario'));
        enlazarEventos();
        try {
            await cargarPerfiles();
        } catch (error) {
            UI.toast('No se pudieron cargar los perfiles. ' + error.message, 'danger');
        }
        await cargar();
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Usuarios.init());
