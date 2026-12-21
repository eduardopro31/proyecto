/**
 * Pestaña y autenticación de Administrador.
 */
const AdminTab = (() => {
  // Contraseña temporal de administrador (puedes cambiarla aquí)
  const ADMIN_PASSWORD = "1234";

  function verifyPassword(password) {
    return password === ADMIN_PASSWORD;
  }

  function openTab() {
    const container = document.createElement("div");
    container.className = "admin-tab-view";
    container.innerHTML = `
      <div class="admin-card">
        <h2>Panel de Administrador</h2>
        <p>Sesión iniciada correctamente como Administrador.</p>
      </div>
    `;

    TabManager.registerTab({
      id: "administrador",
      title: "Administrador",
      contentElement: container,
    });
  }

  return { verifyPassword, openTab };
})();
