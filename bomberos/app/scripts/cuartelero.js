/**
 * Lógica del panel de Cuartelero con ciclo de guardia bomberil (09:00 AM a 09:00 AM),
 * reloj regresivo en tiempo real y creación de partes con almacenamiento local.
 */
document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================================================
     1. GESTIÓN DEL TEMA SINCRONIZADO
     ========================================================================== */
  const btnThemeCuartelero = document.getElementById("btnThemeCuartelero");
  const themeCuarteleroIcon = document.getElementById("themeCuarteleroIcon");
  const themeCuarteleroText = document.getElementById("themeCuarteleroText");

  function applyCurrentTheme() {
    const savedTheme = localStorage.getItem("bomberos_theme");
    const isDark = savedTheme === "dark";

    document.body.classList.toggle("dark-theme", isDark);
    document.documentElement.classList.toggle("dark-theme", isDark);

    if (themeCuarteleroIcon && themeCuarteleroText) {
      if (isDark) {
        themeCuarteleroIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><circle cx="12" cy="12" r="5"/></svg>`;
        themeCuarteleroText.textContent = "Modo Bomberos";
      } else {
        themeCuarteleroIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
        themeCuarteleroText.textContent = "Modo Oscuro";
      }
    }
  }

  applyCurrentTheme();

  if (btnThemeCuartelero) {
    btnThemeCuartelero.addEventListener("click", () => {
      const isCurrentlyDark =
        document.body.classList.contains("dark-theme") ||
        document.documentElement.classList.contains("dark-theme");
      const newTheme = isCurrentlyDark ? "light" : "dark";

      localStorage.setItem("bomberos_theme", newTheme);
      applyCurrentTheme();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === "bomberos_theme") {
      applyCurrentTheme();
    } else if (event.key === "bomberos_partes_guardia") {
      renderPartes();
    }
  });

  window.addEventListener("focus", () => {
    applyCurrentTheme();
    renderPartes();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      applyCurrentTheme();
      renderPartes();
    }
  });

  /* ==========================================================================
     2. CÁLCULO DEL CICLO DE GUARDIA Y RELOJ REGRESIVO DINÁMICO
     ========================================================================== */
  function obtenerRangoGuardiaActual(fechaReferencia = new Date()) {
    const ahora = new Date(fechaReferencia);
    const inicio = new Date(ahora);

    if (ahora.getHours() < 9) {
      inicio.setDate(inicio.getDate() - 1);
    }
    inicio.setHours(9, 0, 0, 0);

    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 1);
    fin.setHours(9, 0, 0, 0);

    return { inicio, fin };
  }

  const dateElement = document.getElementById("currentDateText");
  const guardiaTurnoCard = document.getElementById("guardiaTurnoPill");
  const guardiaInicioFecha = document.getElementById("guardiaInicioFecha");
  const guardiaFinFecha = document.getElementById("guardiaFinFecha");
  const guardiaProgressFill = document.getElementById("guardiaProgressFill");
  const guardiaProgressPct = document.getElementById("guardiaProgressPct");
  const guardiaTranscurrido = document.getElementById("guardiaTranscurrido");
  const guardiaRestante = document.getElementById("guardiaRestante");

  const { inicio: guardiaInicio } = obtenerRangoGuardiaActual();
  let turnoActualMs = guardiaInicio.getTime();

  if (dateElement) {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const formattedDate = guardiaInicio.toLocaleDateString("es-ES", options);
    dateElement.textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  }

  function formatearFechaCorta(fecha) {
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = fecha.toLocaleDateString("es-ES", { month: "short" }).replace(".", "");
    return `${dia} ${mes}`;
  }

  function actualizarTarjetaTurno(ahora = new Date()) {
    const { inicio, fin } = obtenerRangoGuardiaActual(ahora);

    if (inicio.getTime() !== turnoActualMs) {
      turnoActualMs = inicio.getTime();
      if (dateElement) {
        const formattedDate = inicio.toLocaleDateString("es-ES", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        dateElement.textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
      }
      renderPartes();
    }

    if (guardiaInicioFecha) guardiaInicioFecha.textContent = formatearFechaCorta(inicio);
    if (guardiaFinFecha) guardiaFinFecha.textContent = formatearFechaCorta(fin);

    const totalMs = fin.getTime() - inicio.getTime();
    const elapsedMs = Math.min(Math.max(ahora.getTime() - inicio.getTime(), 0), totalMs);
    const remainMs = Math.max(totalMs - elapsedMs, 0);
    const pct = Math.round((elapsedMs / totalMs) * 100);

    if (guardiaProgressFill) guardiaProgressFill.style.width = `${pct}%`;
    if (guardiaProgressPct) guardiaProgressPct.textContent = `${pct}%`;

    const elMin = Math.floor(elapsedMs / 60000);
    const fmtDur = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

    if (guardiaTranscurrido) guardiaTranscurrido.textContent = `Transc.: ${fmtDur(elMin)}`;

    if (guardiaRestante) {
      const remainSec = Math.floor(remainMs / 1000);
      if (remainSec < 3600) {
        const mm = String(Math.floor(remainSec / 60)).padStart(2, "0");
        const ss = String(remainSec % 60).padStart(2, "0");
        guardiaRestante.textContent = `Restan: ${mm}m ${ss}s`;
      } else {
        const remMin = Math.ceil(remainMs / 60000);
        guardiaRestante.textContent = `Restan: ${fmtDur(remMin)}`;
      }
    }

    if (guardiaTurnoCard) guardiaTurnoCard.classList.toggle("is-urgent", remainMs <= 3600000);
  }

  function actualizarRelojRegresivo() {
    actualizarTarjetaTurno(new Date());
  }

  actualizarRelojRegresivo();
  setInterval(actualizarRelojRegresivo, 1000);

  /* ==========================================================================
     3. BOTONES DE NAVEGACIÓN Y REGISTRO DE CIERRE DE SESIÓN
     ========================================================================== */
  const btnLogout = document.getElementById("btnLogout");

  function registrarNotificacionCuartelero(tipo, titulo, mensaje) {
    try {
      const notificaciones = JSON.parse(localStorage.getItem("bomberos_notificaciones") || "[]");
      const ahora = new Date();
      const horaExacta =
        ahora.toLocaleTimeString("es-ES", {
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
        id: Date.now() + Math.floor(Math.random() * 1000),
        tipo: tipo,
        titulo: titulo,
        usuario: "Cuartelero de Guardia",
        horaExacta: horaExacta,
        fechaExacta: fechaExacta,
        fechaCompleta: `${fechaExacta} - ${horaExacta}`,
        mensaje: mensaje,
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

  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      registrarNotificacionCuartelero(
        "cierre",
        "Cuartelero cerró sesión",
        "El usuario Cuartelero cerró su sesión en el terminal."
      );
      sessionStorage.removeItem("bomberos_cuartelero_auth");
      try { localStorage.removeItem("bomberos_cuartelero_auth"); } catch (e) {}
      window.location.href = "index.html";
    });
  }

  /* ==========================================================================
     4. ALMACENAMIENTO LOCAL DE PARTES (COMPARTIDO CON ADMINISTRADOR)
     ========================================================================== */
  const STORAGE_PARTES_KEY = "bomberos_partes_guardia";
  const STORAGE_PARTES_INIT_KEY = "bomberos_partes_init";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function crearFechaEnGuardiaConOffset(diasOffset, horaStr) {
    const [hh, mm] = horaStr.split(":").map(Number);
    const d = new Date(guardiaInicio);
    d.setDate(d.getDate() + diasOffset);
    if (hh < 9) {
      d.setDate(d.getDate() + 1);
    }
    d.setHours(hh, mm, 0, 0);
    return d.toISOString();
  }

  function inicializarPartesDePrueba() {
    if (localStorage.getItem(STORAGE_PARTES_INIT_KEY)) return;
    localStorage.setItem(STORAGE_PARTES_INIT_KEY, "true");

    const iniciales = [
      // Guardia activa (hoy)
      {
        id: 1004,
        titulo: "Rescate vehicular Ruta 5 Sur",
        timestamp: crearFechaEnGuardiaConOffset(0, "14:32"),
        hora: "14:32 hrs",
        descripcion:
          "Colisión por alcance de alta energía entre vehículo menor y camión de transporte. Unidad de rescate RX-1 procede a estabilización e inmovilización.",
      },
      {
        id: 1003,
        titulo: "Inspección de red de grifos",
        timestamp: crearFechaEnGuardiaConOffset(0, "12:15"),
        hora: "12:15 hrs",
        descripcion:
          "Personal de guardia realiza revisión operativa de 8 grifos en el cuadrante céntrico. Se constata óptima presión en 7 unidades y 1 con fuga menor.",
      },
      {
        id: 1002,
        titulo: "Mantenimiento material mayor",
        timestamp: crearFechaEnGuardiaConOffset(0, "10:40"),
        hora: "10:40 hrs",
        descripcion:
          "Chequeo matutino a unidades B-1 y RX-1 en cuartel. Niveles de aceite, refrigerante y baterías operativos. Tanque de agua al 100%.",
      },
      {
        id: 1001,
        titulo: "Fuga de gas en cilindro",
        timestamp: crearFechaEnGuardiaConOffset(0, "09:15"),
        hora: "09:15 hrs",
        descripcion:
          "Se despacha unidad B-1 a pasaje Los Aromos #234 por falla en regulador de cilindro de 45kg. Se suprime fuga y monitoreo arroja 0% LEL.",
      },
      // Guardia anterior (-1 día)
      {
        id: 902,
        titulo: "Principio de incendio cocina",
        timestamp: crearFechaEnGuardiaConOffset(-1, "19:45"),
        hora: "19:45 hrs",
        descripcion:
          "Unidad B-1 concurre a amago de incendio en campana extractora de local comercial. Situación controlada con extintor de CO2 y ventilación.",
      },
      {
        id: 901,
        titulo: "Relevo y entrega de guardia",
        timestamp: crearFechaEnGuardiaConOffset(-1, "09:30"),
        hora: "09:30 hrs",
        descripcion:
          "Recepción conforme de cuartel, equipos de respiración autónoma cargados y unidades listas para despacho sin novedades pendientes.",
      },
      // Guardia anterior (-2 días)
      {
        id: 801,
        titulo: "Caída de árbol sobre vía",
        timestamp: crearFechaEnGuardiaConOffset(-2, "16:10"),
        hora: "16:10 hrs",
        descripcion:
          "Unidad RX-1 despeja calzada en Av. Libertad por caída de rama de gran tamaño tras ráfagas de viento. Tránsito restablecido de forma segura.",
      },
    ];

    localStorage.setItem(STORAGE_PARTES_KEY, JSON.stringify(iniciales));
  }

  inicializarPartesDePrueba();

  function obtenerPartesGuardados() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PARTES_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function filtrarPartesDeGuardiaActiva(lista) {
    const { inicio, fin } = obtenerRangoGuardiaActual();
    return lista
      .filter((parte) => {
        const t = new Date(parte.timestamp).getTime();
        return t >= inicio.getTime() && t < fin.getTime();
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  /* ==========================================================================
     5. RENDERIZADO DE PARTES DE LA GUARDIA
     ========================================================================== */
  let mostrandoTodos = false;

  const partesList = document.getElementById("partesList");
  const viewModeTitle = document.getElementById("viewModeTitle");
  const partesCountBadge = document.getElementById("partesCountBadge");
  const btnLeerPartes = document.getElementById("btnLeerPartes");
  const readBtnText = document.getElementById("readBtnText");
  const readBtnIcon = document.getElementById("readBtnIcon");

  function renderPartes() {
    if (!partesList) return;

    const partesGuardia = filtrarPartesDeGuardiaActiva(obtenerPartesGuardados());

    if (partesGuardia.length === 0) {
      if (viewModeTitle && partesCountBadge) {
        viewModeTitle.textContent = "Registro de Partes de la Guardia";
        partesCountBadge.textContent = "0 partes en la guardia";
      }

      partesList.innerHTML = `
        <div class="partes-empty-state">
          <div class="empty-icon-box" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <h4>Nueva guardia activa (09:00 a 09:00 hrs)</h4>
          <p>Aún no se han registrado partes en este turno. Usa el botón "Crear parte" para agregar el primer registro.</p>
        </div>
      `;
      return;
    }

    const listaAMostrar = mostrandoTodos
      ? partesGuardia
      : partesGuardia.slice(0, 3);

    if (viewModeTitle && partesCountBadge) {
      if (mostrandoTodos) {
        viewModeTitle.textContent = "Todos los partes de la guardia actual";
        partesCountBadge.textContent = `${partesGuardia.length} partes en total`;
      } else {
        viewModeTitle.textContent = "Registro de Partes";
        partesCountBadge.textContent = `Últimos ${Math.min(3, partesGuardia.length)} de ${partesGuardia.length} partes`;
      }
    }

    if (readBtnText && readBtnIcon && btnLeerPartes) {
      if (mostrandoTodos) {
        readBtnIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
        readBtnText.textContent = "Ver solo últimos 3 partes";
        btnLeerPartes.classList.add("is-active");
      } else {
        readBtnIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
        readBtnText.textContent = "Leer partes del día";
        btnLeerPartes.classList.remove("is-active");
      }
    }

    partesList.innerHTML = listaAMostrar
      .map(
        (parte) => `
        <article class="parte-entry">
          <div class="parte-time-col">
            <span class="parte-hora-stamp">${escapeHtml(parte.hora)}</span>
            <span class="parte-marker" aria-hidden="true"></span>
          </div>
          <div class="parte-content-col">
            <h4 class="parte-titulo">${escapeHtml(parte.titulo)}</h4>
            <p class="parte-descripcion">${escapeHtml(parte.descripcion)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  if (btnLeerPartes) {
    btnLeerPartes.addEventListener("click", () => {
      mostrandoTodos = !mostrandoTodos;
      renderPartes();
    });
  }

  /* ==========================================================================
     6. MODAL CREAR PARTE (TÍTULO MAX 30, DESCRIPCIÓN MAX 300)
     ========================================================================== */
  const btnCrearParte = document.getElementById("btnCrearParte");
  const modalCrearParte = document.getElementById("modalCrearParte");
  const btnCerrarModalParte = document.getElementById("btnCerrarModalParte");
  const btnCancelarParte = document.getElementById("btnCancelarParte");
  const formCrearParte = document.getElementById("formCrearParte");
  const parteTituloInput = document.getElementById("parteTituloInput");
  const parteDescripcionInput = document.getElementById("parteDescripcionInput");
  const tituloCounter = document.getElementById("tituloCounter");
  const descripcionCounter = document.getElementById("descripcionCounter");
  const modalParteError = document.getElementById("modalParteError");

  function actualizarContadores() {
    if (parteTituloInput && tituloCounter) {
      const len = parteTituloInput.value.length;
      tituloCounter.textContent = `${len} / 30`;
      tituloCounter.classList.toggle("is-limit", len >= 30);
    }
    if (parteDescripcionInput && descripcionCounter) {
      const len = parteDescripcionInput.value.length;
      descripcionCounter.textContent = `${len} / 300`;
      descripcionCounter.classList.toggle("is-limit", len >= 300);
    }
  }

  function mostrarErrorModal(msg) {
    if (!modalParteError) return;
    modalParteError.textContent = msg;
    modalParteError.hidden = !msg;
  }

  function abrirModalCrearParte() {
    if (!modalCrearParte) return;
    registrarNotificacionCuartelero(
      "crear_parte",
      "Cuartelero inició creación de parte",
      "El usuario Cuartelero abrió el formulario para crear un nuevo parte."
    );
    if (formCrearParte) formCrearParte.reset();
    mostrarErrorModal("");
    actualizarContadores();
    modalCrearParte.hidden = false;
    if (parteTituloInput) parteTituloInput.focus();
  }

  function cerrarModalCrearParte() {
    if (!modalCrearParte) return;
    modalCrearParte.hidden = true;
    mostrarErrorModal("");
  }

  if (btnCrearParte) {
    btnCrearParte.addEventListener("click", abrirModalCrearParte);
  }
  if (btnCerrarModalParte) {
    btnCerrarModalParte.addEventListener("click", cerrarModalCrearParte);
  }
  if (btnCancelarParte) {
    btnCancelarParte.addEventListener("click", cerrarModalCrearParte);
  }

  if (modalCrearParte) {
    modalCrearParte.addEventListener("click", (e) => {
      if (e.target === modalCrearParte) {
        cerrarModalCrearParte();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalCrearParte && !modalCrearParte.hidden) {
      cerrarModalCrearParte();
    }
  });

  if (parteTituloInput) {
    parteTituloInput.addEventListener("input", () => {
      if (parteTituloInput.value.length > 30) {
        parteTituloInput.value = parteTituloInput.value.slice(0, 30);
      }
      actualizarContadores();
      mostrarErrorModal("");
    });
  }

  if (parteDescripcionInput) {
    parteDescripcionInput.addEventListener("input", () => {
      if (parteDescripcionInput.value.length > 300) {
        parteDescripcionInput.value = parteDescripcionInput.value.slice(0, 300);
      }
      actualizarContadores();
      mostrarErrorModal("");
    });
  }

  if (formCrearParte) {
    formCrearParte.addEventListener("submit", (e) => {
      e.preventDefault();

      const titulo = (parteTituloInput ? parteTituloInput.value : "").trim();
      const descripcion = (parteDescripcionInput ? parteDescripcionInput.value : "").trim();

      if (!titulo) {
        mostrarErrorModal("Debes escribir un título para el parte.");
        if (parteTituloInput) parteTituloInput.focus();
        return;
      }

      if (titulo.length > 30) {
        mostrarErrorModal("El título no puede superar los 30 caracteres.");
        if (parteTituloInput) parteTituloInput.focus();
        return;
      }

      if (!descripcion) {
        mostrarErrorModal("Debes escribir una descripción del parte.");
        if (parteDescripcionInput) parteDescripcionInput.focus();
        return;
      }

      if (descripcion.length > 300) {
        mostrarErrorModal("La descripción no puede superar los 300 caracteres.");
        if (parteDescripcionInput) parteDescripcionInput.focus();
        return;
      }

      const ahora = new Date();
      const hh = String(ahora.getHours()).padStart(2, "0");
      const mm = String(ahora.getMinutes()).padStart(2, "0");

      const nuevoParte = {
        id: Date.now(),
        titulo: titulo,
        descripcion: descripcion,
        timestamp: ahora.toISOString(),
        hora: `${hh}:${mm} hrs`,
      };

      const listaActual = obtenerPartesGuardados();
      listaActual.unshift(nuevoParte);
      localStorage.setItem(STORAGE_PARTES_KEY, JSON.stringify(listaActual));

      registrarNotificacionCuartelero(
        "guardar_parte",
        "Cuartelero guardó un parte",
        `Se registró el parte "${titulo}" en la guardia activa.`
      );

      cerrarModalCrearParte();
      renderPartes();
    });
  }

  renderPartes();
});
