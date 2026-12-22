/**
 * Lógica del Panel de Administrador con visualización de partes del día,
 * historial de guardias anteriores por día y sistema de notificaciones.
 */
document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================================================
     1. GESTIÓN DEL TEMA SINCRONIZADO
     ========================================================================== */
  const btnThemeAdmin = document.getElementById("btnThemeAdmin");
  const themeAdminIcon = document.getElementById("themeAdminIcon");
  const themeAdminText = document.getElementById("themeAdminText");

  function applyCurrentTheme() {
    const savedTheme = localStorage.getItem("bomberos_theme");
    const isDark = savedTheme === "dark";

    document.body.classList.toggle("dark-theme", isDark);
    document.documentElement.classList.toggle("dark-theme", isDark);

    if (themeAdminIcon && themeAdminText) {
      if (isDark) {
        themeAdminIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><circle cx="12" cy="12" r="5"/></svg>`;
        themeAdminText.textContent = "Modo Bomberos";
      } else {
        themeAdminIcon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
        themeAdminText.textContent = "Modo Oscuro";
      }
    }
  }

  applyCurrentTheme();

  if (btnThemeAdmin) {
    btnThemeAdmin.addEventListener("click", () => {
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
    } else if (event.key === "bomberos_notificaciones") {
      renderNotificaciones();
    } else if (event.key === "bomberos_partes_guardia") {
      renderVistaAdmin();
    }
  });

  window.addEventListener("focus", () => {
    applyCurrentTheme();
    renderNotificaciones();
    renderVistaAdmin();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      applyCurrentTheme();
      renderNotificaciones();
      renderVistaAdmin();
    }
  });

  /* ==========================================================================
     2. BOTÓN CERRAR SESIÓN DE ADMINISTRADOR
     ========================================================================== */
  const btnLogoutAdmin = document.getElementById("btnLogoutAdmin");
  if (btnLogoutAdmin) {
    btnLogoutAdmin.addEventListener("click", () => {
      sessionStorage.removeItem("bomberos_admin_auth");
      try { localStorage.removeItem("bomberos_admin_auth"); } catch (e) {}
      window.location.href = "index.html";
    });
  }

  /* ==========================================================================
     3. SISTEMA DE NOTIFICACIONES DE ACTIVIDAD (CUARTELERO) CON HORA EXACTA
     ========================================================================== */
  const btnNotificaciones = document.getElementById("btnNotificaciones");
  const notifDropdown = document.getElementById("notifDropdown");
  const badgeNotifCount = document.getElementById("badgeNotifCount");
  const notifList = document.getElementById("notifList");
  const btnClearNotif = document.getElementById("btnClearNotif");

  function inicializarNotificacionesEjemplo() {
    const yaInicializado = localStorage.getItem("bomberos_notif_init");
    if (!yaInicializado) {
      localStorage.setItem("bomberos_notif_init", "true");
      const ahora = new Date();
      const hora1 = new Date(ahora.getTime() - 45 * 60 * 1000);
      const hora2 = new Date(ahora.getTime() - 2 * 60 * 60 * 1000);

      const formatHora = (d) =>
        d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " hrs";
      const formatFecha = (d) =>
        d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });

      const iniciales = [
        {
          id: 102,
          tipo: "activacion",
          titulo: "Cuartelero activó sesión",
          usuario: "Cuartelero de Guardia",
          horaExacta: formatHora(hora1),
          fechaExacta: formatFecha(hora1),
          fechaCompleta: `${formatFecha(hora1)} - ${formatHora(hora1)}`,
          mensaje: "El usuario Cuartelero inició sesión en la guardia activa.",
          timestamp: hora1.getTime(),
          leida: false,
        },
        {
          id: 101,
          tipo: "cierre",
          titulo: "Cuartelero cerró sesión",
          usuario: "Cuartelero de Guardia",
          horaExacta: formatHora(hora2),
          fechaExacta: formatFecha(hora2),
          fechaCompleta: `${formatFecha(hora2)} - ${formatHora(hora2)}`,
          mensaje: "El usuario Cuartelero cerró su sesión en el terminal.",
          timestamp: hora2.getTime(),
          leida: true,
        },
      ];
      localStorage.setItem("bomberos_notificaciones", JSON.stringify(iniciales));
    }
  }

  inicializarNotificacionesEjemplo();

  function obtenerNotificaciones() {
    try {
      return JSON.parse(localStorage.getItem("bomberos_notificaciones") || "[]");
    } catch (e) {
      return [];
    }
  }

  function renderNotificaciones() {
    if (!notifList || !badgeNotifCount) return;

    const lista = obtenerNotificaciones();
    const noLeidas = lista.filter((n) => !n.leida).length;

    if (noLeidas > 0) {
      badgeNotifCount.hidden = false;
      badgeNotifCount.textContent = noLeidas > 99 ? "99+" : String(noLeidas);
    } else {
      badgeNotifCount.hidden = true;
    }

    if (lista.length === 0) {
      notifList.innerHTML = `
        <div class="notif-empty-state">
          <p>No hay eventos registrados en este momento.</p>
        </div>
      `;
      return;
    }

    notifList.innerHTML = lista
      .map((item) => {
        let avatarClass = "notif-avatar-cierre";
        let iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;
        if (item.tipo === "activacion") {
          avatarClass = "notif-avatar-activacion";
          iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>`;
        } else if (item.tipo === "crear_parte") {
          avatarClass = "notif-avatar-crear";
          iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
        } else if (item.tipo === "guardar_parte") {
          avatarClass = "notif-avatar-guardar";
          iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
        }
        return `
          <div class="notif-item ${item.leida ? "" : "is-unread"}">
            <div class="notif-avatar ${avatarClass}" aria-hidden="true">${iconSvg}</div>
            <div class="notif-body">
              <div class="notif-header-row">
                <span class="notif-title">${escapeHtml(item.titulo)}</span>
                <span class="notif-time-badge">${escapeHtml(item.horaExacta)}</span>
              </div>
              <p class="notif-msg">${escapeHtml(item.mensaje)}</p>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function marcarNotificacionesComoLeidas() {
    const lista = obtenerNotificaciones();
    let huboCambios = false;
    lista.forEach((item) => {
      if (!item.leida) {
        item.leida = true;
        huboCambios = true;
      }
    });
    if (huboCambios) {
      localStorage.setItem("bomberos_notificaciones", JSON.stringify(lista));
      if (badgeNotifCount) badgeNotifCount.hidden = true;
    }
  }

  if (btnNotificaciones && notifDropdown) {
    btnNotificaciones.addEventListener("click", (e) => {
      e.stopPropagation();
      const estaAbierto = !notifDropdown.hidden;
      notifDropdown.hidden = estaAbierto;
      btnNotificaciones.setAttribute("aria-expanded", String(!estaAbierto));

      if (!estaAbierto) {
        marcarNotificacionesComoLeidas();
      }
    });

    document.addEventListener("click", (e) => {
      if (!notifDropdown.hidden && !notifDropdown.contains(e.target) && !btnNotificaciones.contains(e.target)) {
        notifDropdown.hidden = true;
        btnNotificaciones.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !notifDropdown.hidden) {
        notifDropdown.hidden = true;
        btnNotificaciones.setAttribute("aria-expanded", "false");
        btnNotificaciones.focus();
      }
    });
  }

  if (btnClearNotif) {
    btnClearNotif.addEventListener("click", (e) => {
      e.stopPropagation();
      localStorage.removeItem("bomberos_notificaciones");
      renderNotificaciones();
    });
  }

  renderNotificaciones();

  /* ==========================================================================
     4. PARTES DEL DÍA Y PANEL DE HISTORIAL DE GUARDIAS ANTERIORES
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

  function obtenerRangoGuardiaDeFecha(fechaReferencia = new Date()) {
    const ref = new Date(fechaReferencia);
    const inicio = new Date(ref);

    if (ref.getHours() < 9) {
      inicio.setDate(inicio.getDate() - 1);
    }
    inicio.setHours(9, 0, 0, 0);

    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 1);
    fin.setHours(9, 0, 0, 0);

    const y = inicio.getFullYear();
    const m = String(inicio.getMonth() + 1).padStart(2, "0");
    const d = String(inicio.getDate()).padStart(2, "0");

    return {
      inicio,
      fin,
      shiftKey: `${y}-${m}-${d}`,
      fechaLabel: `${d}/${m}/${y}`,
    };
  }

  const guardiaActual = obtenerRangoGuardiaDeFecha();

  const dateElement = document.getElementById("currentDateText");
  const guardiaTurnoCard = document.getElementById("guardiaTurnoPill");
  const guardiaInicioFecha = document.getElementById("guardiaInicioFecha");
  const guardiaFinFecha = document.getElementById("guardiaFinFecha");
  const guardiaProgressFill = document.getElementById("guardiaProgressFill");
  const guardiaProgressPct = document.getElementById("guardiaProgressPct");
  const guardiaTranscurrido = document.getElementById("guardiaTranscurrido");
  const guardiaRestante = document.getElementById("guardiaRestante");

  if (dateElement) {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const formattedDate = guardiaActual.inicio.toLocaleDateString("es-ES", options);
    dateElement.textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  }

  function formatearFechaCorta(fecha) {
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = fecha.toLocaleDateString("es-ES", { month: "short" }).replace(".", "");
    return `${dia} ${mes}`;
  }

  function actualizarTarjetaTurno() {
    const ahora = new Date();
    const { inicio, fin } = obtenerRangoGuardiaDeFecha(ahora);

    if (guardiaInicioFecha) guardiaInicioFecha.textContent = formatearFechaCorta(inicio);
    if (guardiaFinFecha) guardiaFinFecha.textContent = formatearFechaCorta(fin);

    const totalMs = fin.getTime() - inicio.getTime();
    const elapsedMs = Math.min(Math.max(ahora.getTime() - inicio.getTime(), 0), totalMs);
    const remainMs = Math.max(totalMs - elapsedMs, 0);
    const pct = Math.round((elapsedMs / totalMs) * 100);

    if (guardiaProgressFill) guardiaProgressFill.style.width = `${pct}%`;
    if (guardiaProgressPct) guardiaProgressPct.textContent = `${pct}%`;

    const elMin = Math.floor(elapsedMs / 60000);
    const remMin = Math.ceil(remainMs / 60000);
    const fmtDur = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

    if (guardiaTranscurrido) guardiaTranscurrido.textContent = `Transc.: ${fmtDur(elMin)}`;
    if (guardiaRestante) guardiaRestante.textContent = `Restan: ${fmtDur(remMin)}`;
    if (guardiaTurnoCard) guardiaTurnoCard.classList.toggle("is-urgent", remainMs <= 3600000);
  }

  actualizarTarjetaTurno();
  setInterval(actualizarTarjetaTurno, 30000);

  function crearFechaEnGuardiaConOffset(diasOffset, horaStr) {
    const [hh, mm] = horaStr.split(":").map(Number);
    const d = new Date(guardiaActual.inicio);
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

  // Estado de vista del panel Admin: "actual" | "historial-dias" | "historial-detalle"
  let vistaActual = "actual";
  let diaSeleccionado = null;
  let partesSeleccionados = new Set();
  let accionBorradoPendiente = null;
  let calYear = guardiaActual.inicio.getFullYear();
  let calMonth = guardiaActual.inicio.getMonth();

  const partesList = document.getElementById("partesList");
  const partesCountBadge = document.getElementById("partesCountBadge");
  const ledgerMainTitle = document.getElementById("ledgerMainTitle");
  const btnVerHistorial = document.getElementById("btnVerHistorial");
  const btnVerHistorialText = document.getElementById("btnVerHistorialText");
  const btnBackLedger = document.getElementById("btnBackLedger");
  const dayDetailActions = document.getElementById("dayDetailActions");
  const btnBorrarDia = document.getElementById("btnBorrarDia");
  const btnBorrarTodoDia = document.getElementById("btnBorrarTodoDia");
  const btnDescargarDia = document.getElementById("btnDescargarDia");
  const btnEditarDia = document.getElementById("btnEditarDia");
  const modalEditarDia = document.getElementById("modalEditarDia");
  const modalEditarKicker = document.getElementById("modalEditarKicker");
  const modalEditarTitle = document.getElementById("modalEditarTitle");
  const btnCerrarModalEditar = document.getElementById("btnCerrarModalEditar");
  const editChoiceView = document.getElementById("editChoiceView");
  const btnChoiceAgregarNuevo = document.getElementById("btnChoiceAgregarNuevo");
  const btnChoiceEditarExistente = document.getElementById("btnChoiceEditarExistente");
  const editSelectView = document.getElementById("editSelectView");
  const editSelectList = document.getElementById("editSelectList");
  const btnVolverDesdeSeleccion = document.getElementById("btnVolverDesdeSeleccion");
  const formEditarParte = document.getElementById("formEditarParte");
  const clockPreviewText = document.getElementById("clockPreviewText");
  const clockDayStartLabel = document.getElementById("clockDayStartLabel");
  const clockDayEndLabel = document.getElementById("clockDayEndLabel");
  const clockHoursInicio = document.getElementById("clockHoursInicio");
  const clockHoursFin = document.getElementById("clockHoursFin");
  const clockMinutesSelect = document.getElementById("clockMinutesSelect");
  const quickMinButtons = document.querySelectorAll(".btn-quick-min");
  const editParteTituloInput = document.getElementById("editParteTituloInput");
  const editParteDescripcionInput = document.getElementById("editParteDescripcionInput");
  const editTituloCounter = document.getElementById("editTituloCounter");
  const editDescripcionCounter = document.getElementById("editDescripcionCounter");
  const modalEditarError = document.getElementById("modalEditarError");
  const btnVolverDesdeForm = document.getElementById("btnVolverDesdeForm");
  const btnGuardarEdicion = document.getElementById("btnGuardarEdicion");
  const modalConfirmarBorrado = document.getElementById("modalConfirmarBorrado");
  const modalConfirmTitle = document.getElementById("modalConfirmTitle");
  const modalConfirmMsg = document.getElementById("modalConfirmMsg");
  const btnCancelarBorrado = document.getElementById("btnCancelarBorrado");
  const btnConfirmarBorrado = document.getElementById("btnConfirmarBorrado");

  function actualizarTextoBtnBorrar() {
    if (!btnBorrarDia) return;
    const span = btnBorrarDia.querySelector("span");
    if (!span) return;
    span.textContent = partesSeleccionados.size > 0
      ? `Borrar (${partesSeleccionados.size})`
      : "Borrar";
  }

  function renderListaDePartes(partes, emptyTitle, emptyDesc, seleccionable = false) {
    if (!partesList) return;

    if (partes.length === 0) {
      partesList.innerHTML = `
        <div class="partes-empty-state">
          <h4>${escapeHtml(emptyTitle)}</h4>
          <p>${escapeHtml(emptyDesc)}</p>
        </div>
      `;
      return;
    }

    partesList.innerHTML = partes
      .map((parte) => {
        const isChecked = seleccionable && partesSeleccionados.has(String(parte.id));
        const selectControl = seleccionable
          ? `<label class="parte-select-wrap" onclick="event.stopPropagation()">
               <input type="checkbox" class="parte-select-checkbox" data-parte-id="${escapeHtml(parte.id)}" ${isChecked ? "checked" : ""} />
               <span>Seleccionar</span>
             </label>`
          : "";

        return `
        <article class="parte-entry ${seleccionable ? "is-selectable" : ""} ${isChecked ? "is-selected" : ""}" data-parte-id="${escapeHtml(parte.id)}">
          <div class="parte-time-col">
            <span class="parte-hora-stamp">${escapeHtml(parte.hora)}</span>
            <span class="parte-marker" aria-hidden="true"></span>
            ${selectControl}
          </div>
          <div class="parte-content-col">
            <h4 class="parte-titulo">${escapeHtml(parte.titulo)}</h4>
            <p class="parte-descripcion">${escapeHtml(parte.descripcion)}</p>
          </div>
        </article>
      `;
      })
      .join("");

    if (seleccionable) {
      partesList.querySelectorAll(".parte-entry.is-selectable").forEach((entry) => {
        const checkbox = entry.querySelector(".parte-select-checkbox");
        const idStr = String(entry.dataset.parteId);

        const toggleSelect = (checked) => {
          if (checked) {
            partesSeleccionados.add(idStr);
            entry.classList.add("is-selected");
          } else {
            partesSeleccionados.delete(idStr);
            entry.classList.remove("is-selected");
          }
          if (checkbox) checkbox.checked = checked;
          actualizarTextoBtnBorrar();
        };

        if (checkbox) {
          checkbox.addEventListener("change", (e) => {
            toggleSelect(e.target.checked);
          });
        }

        entry.addEventListener("click", () => {
          const nextState = !partesSeleccionados.has(idStr);
          toggleSelect(nextState);
        });
      });
    }
  }

  function agruparDiasAnteriores(todos) {
    const actualKey = obtenerRangoGuardiaDeFecha().shiftKey;
    const mapa = new Map();

    todos.forEach((parte) => {
      const info = obtenerRangoGuardiaDeFecha(new Date(parte.timestamp));
      if (info.shiftKey === actualKey) return; // Excluir la guardia activa de hoy

      if (!mapa.has(info.shiftKey)) {
        mapa.set(info.shiftKey, {
          shiftKey: info.shiftKey,
          fechaLabel: info.fechaLabel,
          inicio: info.inicio,
          fin: info.fin,
          partes: [],
        });
      }
      mapa.get(info.shiftKey).partes.push(parte);
    });

    const dias = Array.from(mapa.values()).sort((a, b) => b.inicio.getTime() - a.inicio.getTime());
    dias.forEach((d) => {
      d.partes.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    });
    return dias;
  }

  function renderVistaAdmin() {
    if (!partesList) return;

    const todos = obtenerPartesGuardados();
    const rangoHoy = obtenerRangoGuardiaDeFecha();

    if (vistaActual === "actual") {
      if (dayDetailActions) dayDetailActions.hidden = true;
      if (btnBackLedger) btnBackLedger.hidden = true;
      if (ledgerMainTitle) ledgerMainTitle.textContent = "Registro de Partes del Día";
      if (btnVerHistorial) btnVerHistorial.classList.remove("is-active");
      if (btnVerHistorialText) btnVerHistorialText.textContent = "Partes de días anteriores";

      const partesHoy = todos
        .filter((p) => {
          const t = new Date(p.timestamp).getTime();
          return t >= rangoHoy.inicio.getTime() && t < rangoHoy.fin.getTime();
        })
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      if (partesCountBadge) {
        partesCountBadge.textContent = `${partesHoy.length} ${partesHoy.length === 1 ? "parte registrado" : "partes registrados"}`;
      }

      renderListaDePartes(
        partesHoy,
        "Nueva guardia activa (09:00 a 09:00 hrs)",
        "No hay partes registrados en la guardia activa actual."
      );
      return;
    }

    const diasAnteriores = agruparDiasAnteriores(todos);

    if (vistaActual === "historial-dias") {
      if (dayDetailActions) dayDetailActions.hidden = true;
      if (btnBackLedger) {
        btnBackLedger.hidden = false;
        btnBackLedger.textContent = "← Volver al día actual";
      }
      if (ledgerMainTitle) ledgerMainTitle.textContent = "Calendario de Guardias";
      if (btnVerHistorial) btnVerHistorial.classList.add("is-active");
      if (btnVerHistorialText) btnVerHistorialText.textContent = "Partes de días anteriores";

      if (partesCountBadge) {
        partesCountBadge.textContent = `${diasAnteriores.length} ${diasAnteriores.length === 1 ? "guardia archivada" : "guardias archivadas"}`;
      }

      const diasPorKey = new Map();
      diasAnteriores.forEach((d) => diasPorKey.set(d.shiftKey, d));

      const nombresMeses = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
      ];
      const diasSemanaHeader = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

      const primerDiaMes = new Date(calYear, calMonth, 1);
      const diasEnMes = new Date(calYear, calMonth + 1, 0).getDate();
      const offsetLunes = (primerDiaMes.getDay() + 6) % 7; // 0 = Lunes ... 6 = Domingo
      const diasMesAnterior = new Date(calYear, calMonth, 0).getDate();
      const totalCeldas = Math.ceil((offsetLunes + diasEnMes) / 7) * 7;

      const hoyKey = rangoHoy.shiftKey;
      const esMesActual = calYear === rangoHoy.inicio.getFullYear() && calMonth === rangoHoy.inicio.getMonth();

      const formatKey = (y, m, d) =>
        `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

      const formatoRangoCorto = (inicio, fin) => {
        const f = (dt) =>
          `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")} 09:00 AM`;
        return `${f(inicio)} → ${f(fin)}`;
      };

      const formatoFechaLarga = (dt) => {
        const txt = dt.toLocaleDateString("es-ES", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        return txt.charAt(0).toUpperCase() + txt.slice(1);
      };

      const celdasHtml = [];
      let guardiasEsteMes = 0;

      for (let i = 0; i < totalCeldas; i++) {
        const num = i - offsetLunes + 1;
        let y = calYear;
        let m = calMonth;
        let d = num;
        let fueraMes = false;

        if (num <= 0) {
          fueraMes = true;
          d = diasMesAnterior + num;
          m = calMonth - 1;
          if (m < 0) { m = 11; y -= 1; }
        } else if (num > diasEnMes) {
          fueraMes = true;
          d = num - diasEnMes;
          m = calMonth + 1;
          if (m > 11) { m = 0; y += 1; }
        }

        const key = formatKey(y, m, d);
        const infoDia = diasPorKey.get(key);
        const esHoy = key === hoyKey;

        if (!fueraMes && infoDia) guardiasEsteMes++;

        const classes = ["cal-cell"];
        if (fueraMes) classes.push("is-outside");
        if (esHoy) classes.push("is-today");
        if (infoDia) classes.push("has-partes");

        if (infoDia) {
          const count = infoDia.partes.length;
          const labelCount = `${count} ${count === 1 ? "parte" : "partes"}`;
          const rangeText = formatoRangoCorto(infoDia.inicio, infoDia.fin);
          const dateTitle = formatoFechaLarga(infoDia.inicio);
          celdasHtml.push(`
            <button
              type="button"
              class="${classes.join(" ")}"
              data-shift-key="${infoDia.shiftKey}"
              data-preview-title="${escapeHtml(dateTitle)}"
              data-preview-range="${escapeHtml(rangeText)}"
              data-preview-count="${escapeHtml(labelCount)}"
              title="${escapeHtml(`${dateTitle} · ${labelCount} (${rangeText})`)}"
            >
              <span class="cal-day-num">${d}</span>
              <span class="cal-day-badge">${count}</span>
              <span class="cal-day-sub">${count === 1 ? "parte" : "partes"}</span>
            </button>
          `);
        } else if (esHoy) {
          celdasHtml.push(`
            <button
              type="button"
              class="${classes.join(" ")}"
              data-go-today="true"
              title="Ir a la guardia activa de hoy"
            >
              <span class="cal-day-num">${d}</span>
              <span class="cal-today-tag">Hoy</span>
            </button>
          `);
        } else {
          celdasHtml.push(`
            <div class="${classes.join(" ")}" aria-disabled="true">
              <span class="cal-day-num">${d}</span>
            </div>
          `);
        }
      }

      const diasDelMesOrdenados = diasAnteriores.filter(
        (d) => d.inicio.getFullYear() === calYear && d.inicio.getMonth() === calMonth
      );

      partesList.innerHTML = `
        <div class="history-calendar">
          <div class="cal-toolbar">
            <div class="cal-nav-group">
              <button type="button" class="cal-nav-btn" id="calPrevMonth" aria-label="Mes anterior" title="Mes anterior">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>
              <div class="cal-month-title">
                <span>${nombresMeses[calMonth]}</span>
                <span class="cal-year">${calYear}</span>
              </div>
              <button type="button" class="cal-nav-btn" id="calNextMonth" aria-label="Mes siguiente" title="Mes siguiente">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            </div>

            <div class="cal-toolbar-meta">
              ${!esMesActual ? `<button type="button" class="cal-today-btn" id="calJumpToday">Ir a hoy</button>` : ""}
              <span class="cal-month-badge">${guardiasEsteMes} ${guardiasEsteMes === 1 ? "día con partes" : "días con partes"}</span>
            </div>
          </div>

          <div class="cal-weekdays" aria-hidden="true">
            ${diasSemanaHeader.map((w) => `<span>${w}</span>`).join("")}
          </div>

          <div class="cal-grid">
            ${celdasHtml.join("")}
          </div>

          <div class="cal-preview-bar" id="calPreviewBar">
            <div class="cal-legend">
              <span class="cal-legend-item"><i class="cal-dot is-archived"></i> Guardia archivada (clic para abrir)</span>
              <span class="cal-legend-item"><i class="cal-dot is-today"></i> Guardia activa (hoy)</span>
              <span class="cal-legend-item"><i class="cal-dot is-empty"></i> Sin partes</span>
            </div>
          </div>

          ${
            diasDelMesOrdenados.length > 0
              ? `
                <div class="cal-quick-strip">
                  <span class="cal-quick-label">Acceso rápido · ${nombresMeses[calMonth]}</span>
                  <div class="cal-quick-chips">
                    ${diasDelMesOrdenados
                      .map((dia) => {
                        const weekdayShort = dia.inicio
                          .toLocaleDateString("es-ES", { weekday: "short" })
                          .replace(".", "");
                        const dayNum = String(dia.inicio.getDate()).padStart(2, "0");
                        return `
                          <button type="button" class="cal-quick-chip" data-shift-key="${dia.shiftKey}">
                            <span class="chip-day">${weekdayShort} ${dayNum}</span>
                            <span class="chip-count">${dia.partes.length} ${dia.partes.length === 1 ? "parte" : "partes"}</span>
                          </button>
                        `;
                      })
                      .join("")}
                  </div>
                </div>
              `
              : `<div class="cal-empty-month">No hay guardias archivadas en ${nombresMeses[calMonth]} de ${calYear}.</div>`
          }
        </div>
      `;

      const prevBtn = document.getElementById("calPrevMonth");
      const nextBtn = document.getElementById("calNextMonth");
      const jumpBtn = document.getElementById("calJumpToday");
      const previewBar = document.getElementById("calPreviewBar");
      const defaultPreviewHtml = previewBar ? previewBar.innerHTML : "";

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          calMonth -= 1;
          if (calMonth < 0) { calMonth = 11; calYear -= 1; }
          renderVistaAdmin();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          calMonth += 1;
          if (calMonth > 11) { calMonth = 0; calYear += 1; }
          renderVistaAdmin();
        });
      }

      if (jumpBtn) {
        jumpBtn.addEventListener("click", () => {
          calYear = rangoHoy.inicio.getFullYear();
          calMonth = rangoHoy.inicio.getMonth();
          renderVistaAdmin();
        });
      }

      const abrirDiaHistorial = (shiftKey) => {
        diaSeleccionado = shiftKey;
        partesSeleccionados.clear();
        actualizarTextoBtnBorrar();
        vistaActual = "historial-detalle";
        renderVistaAdmin();
      };

      partesList.querySelectorAll("[data-shift-key]").forEach((el) => {
        el.addEventListener("click", () => abrirDiaHistorial(el.dataset.shiftKey));
      });

      partesList.querySelectorAll(".cal-cell.has-partes").forEach((cell) => {
        cell.addEventListener("mouseenter", () => {
          if (!previewBar) return;
          previewBar.innerHTML = `
            <div class="cal-preview-detail">
              <strong>${escapeHtml(cell.dataset.previewTitle)}</strong>
              <span class="cal-preview-range">${escapeHtml(cell.dataset.previewRange)}</span>
              <span class="cal-preview-count">${escapeHtml(cell.dataset.previewCount)}</span>
            </div>
          `;
        });
        cell.addEventListener("mouseleave", () => {
          if (previewBar) previewBar.innerHTML = defaultPreviewHtml;
        });
        cell.addEventListener("focus", () => {
          if (!previewBar) return;
          previewBar.innerHTML = `
            <div class="cal-preview-detail">
              <strong>${escapeHtml(cell.dataset.previewTitle)}</strong>
              <span class="cal-preview-range">${escapeHtml(cell.dataset.previewRange)}</span>
              <span class="cal-preview-count">${escapeHtml(cell.dataset.previewCount)}</span>
            </div>
          `;
        });
        cell.addEventListener("blur", () => {
          if (previewBar) previewBar.innerHTML = defaultPreviewHtml;
        });
      });

      const todayCell = partesList.querySelector("[data-go-today]");
      if (todayCell) {
        todayCell.addEventListener("click", () => {
          vistaActual = "actual";
          diaSeleccionado = null;
          renderVistaAdmin();
        });
      }
      return;
    }

    if (vistaActual === "historial-detalle") {
      const grupo = diasAnteriores.find((d) => d.shiftKey === diaSeleccionado);
      if (!grupo) {
        vistaActual = "historial-dias";
        renderVistaAdmin();
        return;
      }

      if (dayDetailActions) dayDetailActions.hidden = false;
      if (btnBackLedger) {
        btnBackLedger.hidden = false;
        btnBackLedger.textContent = "← Volver al calendario";
      }
      if (ledgerMainTitle) {
        const fechaBonita = grupo.inicio.toLocaleDateString("es-ES", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        ledgerMainTitle.textContent = fechaBonita.charAt(0).toUpperCase() + fechaBonita.slice(1);
      }
      if (btnVerHistorial) btnVerHistorial.classList.add("is-active");
      if (btnVerHistorialText) btnVerHistorialText.textContent = "Partes de días anteriores";

      if (partesCountBadge) {
        partesCountBadge.textContent = `${grupo.partes.length} ${grupo.partes.length === 1 ? "parte" : "partes"}`;
      }

      actualizarTextoBtnBorrar();
      renderListaDePartes(
        grupo.partes,
        "Sin registros",
        "No se encontraron partes en esta guardia.",
        true
      );
    }
  }

  if (btnVerHistorial) {
    btnVerHistorial.addEventListener("click", () => {
      if (vistaActual === "actual") {
        vistaActual = "historial-dias";
        diaSeleccionado = null;
        renderVistaAdmin();
      }
    });
  }

  if (btnBackLedger) {
    btnBackLedger.addEventListener("click", () => {
      if (vistaActual === "historial-detalle") {
        vistaActual = "historial-dias";
        diaSeleccionado = null;
      } else {
        vistaActual = "actual";
      }
      renderVistaAdmin();
    });
  }


  function abrirModalConfirmacion(titulo, mensaje, onConfirm) {
    if (!modalConfirmarBorrado || !modalConfirmTitle || !modalConfirmMsg) return;
    modalConfirmTitle.textContent = titulo;
    modalConfirmMsg.textContent = mensaje;
    accionBorradoPendiente = onConfirm;
    modalConfirmarBorrado.hidden = false;
  }

  function cerrarModalConfirmacion() {
    if (!modalConfirmarBorrado) return;
    modalConfirmarBorrado.hidden = true;
    accionBorradoPendiente = null;
  }

  if (btnCancelarBorrado) {
    btnCancelarBorrado.addEventListener("click", cerrarModalConfirmacion);
  }

  if (modalConfirmarBorrado) {
    modalConfirmarBorrado.addEventListener("click", (e) => {
      if (e.target === modalConfirmarBorrado) {
        cerrarModalConfirmacion();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalConfirmarBorrado && !modalConfirmarBorrado.hidden) {
      cerrarModalConfirmacion();
    }
  });

  if (btnConfirmarBorrado) {
    btnConfirmarBorrado.addEventListener("click", () => {
      if (typeof accionBorradoPendiente === "function") {
        accionBorradoPendiente();
      }
      cerrarModalConfirmacion();
    });
  }

  if (btnBorrarDia) {
    btnBorrarDia.addEventListener("click", () => {
      if (vistaActual !== "historial-detalle" || !diaSeleccionado) return;

      if (partesSeleccionados.size === 0) {
        abrirModalConfirmacion(
          "Ningún parte seleccionado",
          "Selecciona al menos un parte de la lista haciendo clic sobre él o en su casilla antes de borrar.",
          null
        );
        if (btnConfirmarBorrado) btnConfirmarBorrado.hidden = true;
        if (btnCancelarBorrado) btnCancelarBorrado.textContent = "Entendido";
        return;
      }

      if (btnConfirmarBorrado) btnConfirmarBorrado.hidden = false;
      if (btnCancelarBorrado) btnCancelarBorrado.textContent = "Cancelar";

      const cantidad = partesSeleccionados.size;
      abrirModalConfirmacion(
        "¿Estás de acuerdo en borrar?",
        `Se borrarán ${cantidad} ${cantidad === 1 ? "parte seleccionado" : "partes seleccionados"} de este día de forma permanente.`,
        () => {
          const todos = obtenerPartesGuardados();
          const restantes = todos.filter((p) => !partesSeleccionados.has(String(p.id)));
          localStorage.setItem(STORAGE_PARTES_KEY, JSON.stringify(restantes));
          partesSeleccionados.clear();
          actualizarTextoBtnBorrar();
          renderVistaAdmin();
        }
      );
    });
  }

  if (btnBorrarTodoDia) {
    btnBorrarTodoDia.addEventListener("click", () => {
      if (vistaActual !== "historial-detalle" || !diaSeleccionado) return;

      if (btnConfirmarBorrado) btnConfirmarBorrado.hidden = false;
      if (btnCancelarBorrado) btnCancelarBorrado.textContent = "Cancelar";

      const dias = agruparDiasAnteriores(obtenerPartesGuardados());
      const grupo = dias.find((d) => d.shiftKey === diaSeleccionado);
      const fechaLabel = grupo ? grupo.fechaLabel : diaSeleccionado;

      abrirModalConfirmacion(
        "¿Estás de acuerdo en borrar todo?",
        `Se borrarán TODOS los partes del día ${fechaLabel} de forma permanente.`,
        () => {
          const todos = obtenerPartesGuardados();
          const restantes = todos.filter((p) => {
            const info = obtenerRangoGuardiaDeFecha(new Date(p.timestamp));
            return info.shiftKey !== diaSeleccionado;
          });
          localStorage.setItem(STORAGE_PARTES_KEY, JSON.stringify(restantes));
          partesSeleccionados.clear();
          actualizarTextoBtnBorrar();
          renderVistaAdmin();
        }
      );
    });
  }


  if (btnDescargarDia) {
    btnDescargarDia.addEventListener("click", () => {
      if (vistaActual !== "historial-detalle" || !diaSeleccionado) return;
      const dias = agruparDiasAnteriores(obtenerPartesGuardados());
      const grupo = dias.find((d) => d.shiftKey === diaSeleccionado);
      if (!grupo) return;
      if (window.BomberosPDF && typeof window.BomberosPDF.generarDocumentoPartePDF === "function") {
        window.BomberosPDF.generarDocumentoPartePDF(grupo);
      }
    });
  }


  /* ==========================================================================
     6. MODAL EDITAR / AGREGAR PARTE EN DÍA ANTERIOR
     ========================================================================== */
  let modoEdicionActual = "nuevo"; // "nuevo" | "editar"
  let idParteEnEdicion = null;

  function actualizarContadoresEdicion() {
    if (editParteTituloInput && editTituloCounter) {
      const len = editParteTituloInput.value.length;
      editTituloCounter.textContent = `${len} / 30`;
      editTituloCounter.classList.toggle("is-limit", len >= 30);
    }
    if (editParteDescripcionInput && editDescripcionCounter) {
      const len = editParteDescripcionInput.value.length;
      editDescripcionCounter.textContent = `${len} / 300`;
      editDescripcionCounter.classList.toggle("is-limit", len >= 300);
    }
  }

  function mostrarErrorEdicion(msg) {
    if (!modalEditarError) return;
    modalEditarError.textContent = msg;
    modalEditarError.hidden = !msg;
  }

  function mostrarVistaModalEditar(vista) {
    if (editChoiceView) editChoiceView.hidden = vista !== "choice";
    if (editSelectView) editSelectView.hidden = vista !== "select";
    if (formEditarParte) formEditarParte.hidden = vista !== "form";
    mostrarErrorEdicion("");
  }

  function abrirModalEditarMenu() {
    if (!modalEditarDia || vistaActual !== "historial-detalle" || !diaSeleccionado) return;
    if (modalEditarKicker) modalEditarKicker.textContent = "Gestión de Guardia";
    if (modalEditarTitle) modalEditarTitle.textContent = "¿Qué deseas hacer?";
    mostrarVistaModalEditar("choice");
    modalEditarDia.hidden = false;
  }

  function cerrarModalEditar() {
    if (!modalEditarDia) return;
    modalEditarDia.hidden = true;
    idParteEnEdicion = null;
    mostrarErrorEdicion("");
  }

  let relojHour = 9;
  let relojShiftDay = "inicio"; // "inicio" | "fin"
  let relojFechaInicioFmt = "";
  let relojFechaFinFmt = "";

  function inicializarMinutosSelect() {
    if (!clockMinutesSelect || clockMinutesSelect.options.length > 0) return;
    for (let m = 0; m < 60; m++) {
      const val = String(m).padStart(2, "0");
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      clockMinutesSelect.appendChild(opt);
    }
  }

  function actualizarPreviewReloj() {
    const esCierreExacto = relojShiftDay === "fin" && relojHour === 9;
    if (clockMinutesSelect) {
      if (esCierreExacto) {
        clockMinutesSelect.value = "00";
        clockMinutesSelect.disabled = true;
      } else {
        clockMinutesSelect.disabled = false;
      }
    }
    quickMinButtons.forEach((b) => {
      b.disabled = esCierreExacto;
    });

    const hh = String(relojHour).padStart(2, "0");
    const mm = clockMinutesSelect ? clockMinutesSelect.value : "00";
    const diaTxt = relojShiftDay === "inicio"
      ? `Inicio (${relojFechaInicioFmt})`
      : `Cierre (${relojFechaFinFmt})`;

    if (clockPreviewText) {
      clockPreviewText.textContent = `${hh}:${mm} hrs · ${diaTxt}`;
    }
  }

  function renderRelojHoras() {
    inicializarMinutosSelect();
    if (!clockHoursInicio || !clockHoursFin) return;

    const horasInicio = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
    const horasFin = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    clockHoursInicio.innerHTML = horasInicio
      .map((h) => {
        const active = relojShiftDay === "inicio" && relojHour === h ? "is-selected" : "";
        return `<button type="button" class="btn-clock-hour ${active}" data-day="inicio" data-hour="${h}">${String(h).padStart(2, "0")}</button>`;
      })
      .join("");

    clockHoursFin.innerHTML = horasFin
      .map((h) => {
        const active = relojShiftDay === "fin" && relojHour === h ? "is-selected" : "";
        const label = h === 9 ? "09 (Cierre)" : String(h).padStart(2, "0");
        return `<button type="button" class="btn-clock-hour ${active}" data-day="fin" data-hour="${h}">${label}</button>`;
      })
      .join("");

    [clockHoursInicio, clockHoursFin].forEach((container) => {
      container.querySelectorAll(".btn-clock-hour").forEach((btn) => {
        btn.addEventListener("click", () => {
          relojShiftDay = btn.dataset.day;
          relojHour = parseInt(btn.dataset.hour, 10);
          renderRelojHoras();
          actualizarPreviewReloj();
        });
      });
    });

    actualizarPreviewReloj();
  }

  if (clockMinutesSelect) {
    clockMinutesSelect.addEventListener("change", actualizarPreviewReloj);
  }
  quickMinButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (clockMinutesSelect && !clockMinutesSelect.disabled) {
        clockMinutesSelect.value = btn.dataset.min;
        actualizarPreviewReloj();
      }
    });
  });

  function actualizarEtiquetasDiasModal() {
    if (!diaSeleccionado) return;
    const dias = agruparDiasAnteriores(obtenerPartesGuardados());
    const grupo = dias.find((d) => d.shiftKey === diaSeleccionado);
    if (!grupo) return;

    const fmt = (d) =>
      `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;

    relojFechaInicioFmt = fmt(grupo.inicio);
    relojFechaFinFmt = fmt(grupo.fin);

    if (clockDayStartLabel) {
      clockDayStartLabel.textContent = `Inicio de guardia (${relojFechaInicioFmt} · 09:00 a 23:59)`;
    }
    if (clockDayEndLabel) {
      clockDayEndLabel.textContent = `Día siguiente (${relojFechaFinFmt} · 00:00 a 09:00)`;
    }
  }

  function construirTimestampEnGuardia(shiftInicioDate, horaHHMM, shiftDay) {
    const [hh, mm] = horaHHMM.split(":").map(Number);
    const fecha = new Date(shiftInicioDate);
    if (shiftDay === "fin") {
      fecha.setDate(fecha.getDate() + 1);
      // Si es exactamente las 09:00 de cierre, se guarda en 08:59:59.999 para permanecer dentro de esta guardia
      if (hh === 9 && mm === 0) {
        fecha.setHours(8, 59, 59, 999);
        return fecha.toISOString();
      }
    }
    fecha.setHours(hh, mm, 0, 0);
    return fecha.toISOString();
  }

  function extraerHHMMDeParte(parte) {
    if (parte && parte.timestamp) {
      const d = new Date(parte.timestamp);
      if (!isNaN(d.getTime())) {
        if (d.getHours() === 8 && d.getMinutes() === 59 && d.getSeconds() === 59) {
          return "09:00";
        }
        return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      }
    }
    const match = String(parte.hora || "").match(/(\d{2}:\d{2})/);
    return match ? match[1] : "09:00";
  }

  function abrirFormularioNuevoParte() {
    modoEdicionActual = "nuevo";
    idParteEnEdicion = null;
    if (modalEditarKicker) modalEditarKicker.textContent = "Agregar parte faltante";
    if (modalEditarTitle) modalEditarTitle.textContent = "Nuevo parte en este día";
    if (btnGuardarEdicion) btnGuardarEdicion.textContent = "Agregar parte";
    if (formEditarParte) formEditarParte.reset();
    actualizarEtiquetasDiasModal();
    relojShiftDay = "inicio";
    relojHour = 9;
    if (clockMinutesSelect) clockMinutesSelect.value = "00";
    renderRelojHoras();
    actualizarContadoresEdicion();
    mostrarVistaModalEditar("form");
    if (editParteTituloInput) editParteTituloInput.focus();
  }

  function abrirFormularioEditarParte(parte) {
    modoEdicionActual = "editar";
    idParteEnEdicion = String(parte.id);
    if (modalEditarKicker) modalEditarKicker.textContent = "Corregir parte";
    if (modalEditarTitle) modalEditarTitle.textContent = "Editar parte existente";
    if (btnGuardarEdicion) btnGuardarEdicion.textContent = "Guardar cambios";
    actualizarEtiquetasDiasModal();
    const hhmm = extraerHHMMDeParte(parte);
    const [hhParsed, mmParsed] = hhmm.split(":");
    const dParte = new Date(parte.timestamp);
    const esDiaSiguiente = !isNaN(dParte.getTime()) && dParte.getHours() < 9;
    relojShiftDay = esDiaSiguiente ? "fin" : "inicio";
    relojHour = parseInt(hhParsed, 10);
    inicializarMinutosSelect();
    if (clockMinutesSelect) clockMinutesSelect.value = mmParsed;
    renderRelojHoras();
    if (editParteTituloInput) editParteTituloInput.value = String(parte.titulo || "").slice(0, 30);
    if (editParteDescripcionInput) editParteDescripcionInput.value = String(parte.descripcion || "").slice(0, 300);
    actualizarContadoresEdicion();
    mostrarVistaModalEditar("form");
    if (editParteTituloInput) editParteTituloInput.focus();
  }

  function abrirSelectorDeParteExistente() {
    const dias = agruparDiasAnteriores(obtenerPartesGuardados());
    const grupo = dias.find((d) => d.shiftKey === diaSeleccionado);
    if (!grupo || !editSelectList) return;

    if (modalEditarKicker) modalEditarKicker.textContent = "Editar parte existente";
    if (modalEditarTitle) modalEditarTitle.textContent = "Selecciona un parte";

    editSelectList.innerHTML = grupo.partes
      .map((p) => {
        const pre = partesSeleccionados.has(String(p.id)) ? "is-preselected" : "";
        return `
          <button type="button" class="edit-select-item ${pre}" data-edit-id="${escapeHtml(p.id)}">
            <div class="edit-select-item-info">
              <span class="edit-select-item-hora">${escapeHtml(p.hora)}</span>
              <span class="edit-select-item-titulo">${escapeHtml(p.titulo)}</span>
            </div>
            <span class="edit-select-item-arrow" aria-hidden="true">→</span>
          </button>
        `;
      })
      .join("");

    editSelectList.querySelectorAll(".edit-select-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = String(btn.dataset.editId);
        const parte = grupo.partes.find((item) => String(item.id) === targetId);
        if (parte) {
          abrirFormularioEditarParte(parte);
        }
      });
    });

    mostrarVistaModalEditar("select");
  }

  if (btnEditarDia) {
    btnEditarDia.addEventListener("click", abrirModalEditarMenu);
  }
  if (btnCerrarModalEditar) {
    btnCerrarModalEditar.addEventListener("click", cerrarModalEditar);
  }
  if (modalEditarDia) {
    modalEditarDia.addEventListener("click", (e) => {
      if (e.target === modalEditarDia) cerrarModalEditar();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEditarDia && !modalEditarDia.hidden) {
      cerrarModalEditar();
    }
  });

  if (btnChoiceAgregarNuevo) {
    btnChoiceAgregarNuevo.addEventListener("click", abrirFormularioNuevoParte);
  }
  if (btnChoiceEditarExistente) {
    btnChoiceEditarExistente.addEventListener("click", abrirSelectorDeParteExistente);
  }
  if (btnVolverDesdeSeleccion) {
    btnVolverDesdeSeleccion.addEventListener("click", () => {
      if (modalEditarKicker) modalEditarKicker.textContent = "Gestión de Guardia";
      if (modalEditarTitle) modalEditarTitle.textContent = "¿Qué deseas hacer?";
      mostrarVistaModalEditar("choice");
    });
  }
  if (btnVolverDesdeForm) {
    btnVolverDesdeForm.addEventListener("click", () => {
      if (modoEdicionActual === "editar") {
        abrirSelectorDeParteExistente();
      } else {
        if (modalEditarKicker) modalEditarKicker.textContent = "Gestión de Guardia";
        if (modalEditarTitle) modalEditarTitle.textContent = "¿Qué deseas hacer?";
        mostrarVistaModalEditar("choice");
      }
    });
  }




  if (editParteTituloInput) {
    editParteTituloInput.addEventListener("input", () => {
      if (editParteTituloInput.value.length > 30) {
        editParteTituloInput.value = editParteTituloInput.value.slice(0, 30);
      }
      actualizarContadoresEdicion();
      mostrarErrorEdicion("");
    });
  }

  if (editParteDescripcionInput) {
    editParteDescripcionInput.addEventListener("input", () => {
      if (editParteDescripcionInput.value.length > 300) {
        editParteDescripcionInput.value = editParteDescripcionInput.value.slice(0, 300);
      }
      actualizarContadoresEdicion();
      mostrarErrorEdicion("");
    });
  }

  if (formEditarParte) {
    formEditarParte.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!diaSeleccionado) return;

      const shiftDay = relojShiftDay;
      const hhStr = String(relojHour).padStart(2, "0");
      const mmStr = (shiftDay === "fin" && relojHour === 9)
        ? "00"
        : (clockMinutesSelect ? clockMinutesSelect.value : "00");
      const horaHHMM = `${hhStr}:${mmStr}`;
      const titulo = editParteTituloInput ? editParteTituloInput.value.trim() : "";
      const descripcion = editParteDescripcionInput ? editParteDescripcionInput.value.trim() : "";
      if (!titulo) {
        mostrarErrorEdicion("Debes escribir un título para el parte.");
        if (editParteTituloInput) editParteTituloInput.focus();
        return;
      }
      if (!descripcion) {
        mostrarErrorEdicion("Debes escribir una descripción para el parte.");
        if (editParteDescripcionInput) editParteDescripcionInput.focus();
        return;
      }

      const dias = agruparDiasAnteriores(obtenerPartesGuardados());
      const grupo = dias.find((d) => d.shiftKey === diaSeleccionado);
      if (!grupo) return;

      const nuevoTimestamp = construirTimestampEnGuardia(grupo.inicio, horaHHMM, shiftDay);
      const nuevaHoraTexto = `${horaHHMM} hrs`;
      const todos = obtenerPartesGuardados();

      if (modoEdicionActual === "nuevo") {
        todos.unshift({
          id: Date.now(),
          titulo,
          descripcion,
          timestamp: nuevoTimestamp,
          hora: nuevaHoraTexto,
        });
      } else if (modoEdicionActual === "editar" && idParteEnEdicion !== null) {
        const idx = todos.findIndex((item) => String(item.id) === idParteEnEdicion);
        if (idx !== -1) {
          todos[idx] = {
            ...todos[idx],
            titulo,
            descripcion,
            timestamp: nuevoTimestamp,
            hora: nuevaHoraTexto,
          };
        }
      }

      localStorage.setItem(STORAGE_PARTES_KEY, JSON.stringify(todos));
      partesSeleccionados.clear();
      actualizarTextoBtnBorrar();
      cerrarModalEditar();
      renderVistaAdmin();
    });
  }

  renderVistaAdmin();
});
