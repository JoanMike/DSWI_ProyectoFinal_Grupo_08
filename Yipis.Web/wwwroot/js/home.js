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
    } catch (error) {
        UI.toast(error.message, 'danger');
    }
});
