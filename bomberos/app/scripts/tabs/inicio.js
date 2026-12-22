/**
 * Lógica de la pantalla de inicio (login).
 */
document.addEventListener("DOMContentLoaded", () => {
  const inicioPanel = document.querySelector(".login-split");
  const feedback = document.getElementById("roleFeedback");
  const adminPasswordBox = document.getElementById("adminPasswordBox");
  const adminPasswordInput = document.getElementById("adminPasswordInput");
  const toggleAdminPassword = document.getElementById("toggleAdminPassword");
  const cancelAdminPassword = document.getElementById("cancelAdminPassword");

  // Botón de alternancia de tema (Modo Bomberos / Modo Oscuro)
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeToggleIcon = document.getElementById("themeToggleIcon");
  const themeToggleLabel = document.getElementById("themeToggleLabel");

  const ADMIN_PASSWORD = "1234";

  /* ==========================================================================
     1. GESTIÓN Y SINCRONIZACIÓN DEL TEMA (MODO BOMBEROS VS MODO OSCURO)
     ========================================================================== */
  function updateThemeButtonState() {
    const isDark =
      document.body.classList.contains("dark-theme") ||
      document.documentElement.classList.contains("dark-theme");

    if (themeToggleIcon && themeToggleLabel) {
      if (isDark) {
        themeToggleIcon.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><circle cx="12" cy="12" r="5"/></svg>`;
        themeToggleLabel.textContent = "Modo Bomberos";
      } else {
        themeToggleIcon.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
        themeToggleLabel.textContent = "Modo Oscuro";
      }
    }
  }

  function syncThemeFromStorage() {
    const savedTheme = localStorage.getItem("bomberos_theme");
    const isDark = savedTheme === "dark";

    document.body.classList.toggle("dark-theme", isDark);
    document.documentElement.classList.toggle("dark-theme", isDark);
    updateThemeButtonState();
  }

  syncThemeFromStorage();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const isCurrentlyDark =
        document.body.classList.contains("dark-theme") ||
        document.documentElement.classList.contains("dark-theme");
      const newTheme = isCurrentlyDark ? "light" : "dark";

      localStorage.setItem("bomberos_theme", newTheme);
      syncThemeFromStorage();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === "bomberos_theme") {
      syncThemeFromStorage();
    }
  });

  window.addEventListener("focus", () => {
    syncThemeFromStorage();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      syncThemeFromStorage();
    }
  });

  /* ==========================================================================
     2. GESTIÓN DE NOTIFICACIONES DE ACTIVIDAD (CUARTELERO)
     ========================================================================== */
  function registrarNotificacionCuartelero(tipo) {
    try {
      const notificaciones = JSON.parse(localStorage.getItem("bomberos_notificaciones") || "[]");
      const ahora = new Date();
      const horaExacta = ahora.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }) + " hrs";
      const fechaExacta = ahora.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

      const nueva = {
        id: Date.now(),
        tipo: tipo,
        titulo: tipo === "activacion" ? "Cuartelero activó sesión" : "Cuartelero cerró sesión",
        usuario: "Cuartelero de Guardia",
        horaExacta: horaExacta,
        fechaExacta: fechaExacta,
        fechaCompleta: `${fechaExacta} - ${horaExacta}`,
        mensaje:
          tipo === "activacion"
            ? "El usuario Cuartelero ingresó al sistema en la guardia activa."
            : "El usuario Cuartelero cerró su sesión en el terminal.",
        timestamp: ahora.getTime(),
        leida: false,
      };

      notificaciones.unshift(nueva);
      if (notificaciones.length > 50) notificaciones.pop();
      localStorage.setItem("bomberos_notificaciones", JSON.stringify(notificaciones));
    } catch (e) {
      console.error("Error al registrar notificación:", e);
    }
  }

  /* ==========================================================================
     3. GESTIÓN DE SELECCIÓN DE ROL Y AUTENTICACIÓN
     ========================================================================== */
  try {
    sessionStorage.removeItem("bomberos_cuartelero_auth");
    sessionStorage.removeItem("bomberos_admin_auth");
    localStorage.removeItem("bomberos_cuartelero_auth");
    localStorage.removeItem("bomberos_admin_auth");
  } catch (e) {}

  if (!inicioPanel || !feedback || !adminPasswordBox || !adminPasswordInput) return;

  function showFeedback(message, type = "normal", isHtml = false) {
    if (isHtml) {
      feedback.innerHTML = message;
    } else {
      feedback.textContent = message;
    }
    feedback.classList.toggle("is-error", type === "error");
    feedback.classList.toggle("is-success", type === "success");
  }

  function openAdminPasswordPrompt() {
    adminPasswordBox.hidden = false;
    adminPasswordInput.value = "";
    adminPasswordInput.focus();
    showFeedback("Ingresa la credencial institucional de Administrador.");
  }

  function hideAdminPasswordPrompt() {
    adminPasswordBox.hidden = true;
    adminPasswordInput.value = "";
    showFeedback("");
  }

  // Selección de rol (Cuartelero / Administrador)
  inicioPanel.addEventListener("click", (event) => {
    const btn = event.target.closest(".role-btn");
    if (!btn) return;

    const role = btn.dataset.role;

    if (role === "Administrador") {
      openAdminPasswordPrompt();
    } else if (role === "Cuartelero") {
      hideAdminPasswordPrompt();
      registrarNotificacionCuartelero("activacion");
      sessionStorage.setItem("bomberos_cuartelero_auth", "true");
      try { localStorage.removeItem("bomberos_cuartelero_auth"); } catch (e) {}
      window.location.href = "cuartelero.html";
    }
  });

  // Mostrar u ocultar contraseña
  if (toggleAdminPassword) {
    toggleAdminPassword.addEventListener("click", () => {
      const isPassword = adminPasswordInput.type === "password";
      adminPasswordInput.type = isPassword ? "text" : "password";
      
      toggleAdminPassword.innerHTML = isPassword
        ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
        : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    });
  }

  // Cancelar
  if (cancelAdminPassword) {
    cancelAdminPassword.addEventListener("click", () => {
      hideAdminPasswordPrompt();
    });
  }

  // Límite estricto de 20 caracteres en la contraseña de administrador
  adminPasswordInput.addEventListener("input", () => {
    if (adminPasswordInput.value.length > 20) {
      adminPasswordInput.value = adminPasswordInput.value.slice(0, 20);
    }
  });

  // Procesar contraseña de administrador
  adminPasswordBox.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredPassword = adminPasswordInput.value.trim();

    if (!enteredPassword) {
      showFeedback("Por favor escribe la contraseña.", "error");
      adminPasswordInput.focus();
      return;
    }

    if (enteredPassword.length > 20) {
      showFeedback("La contraseña no puede superar los 20 caracteres.", "error");
      adminPasswordInput.focus();
      return;
    }

    if (enteredPassword === ADMIN_PASSWORD) {
      sessionStorage.setItem("bomberos_admin_auth", "true");
      try { localStorage.removeItem("bomberos_admin_auth"); } catch (e) {}
      window.location.href = "admin.html";
    } else {
      showFeedback("Credencial incorrecta. Acceso denegado.", "error");
      adminPasswordInput.focus();
      adminPasswordInput.select();
    }
  });
});
