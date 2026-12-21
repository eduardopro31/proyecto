/**
 * Administrador de pestañas del sistema Bomberos.
 * Permite activar pestañas existentes y registrar nuevas pestañas dinámicamente.
 */
const TabManager = (() => {
  const tabsBar = document.getElementById("tabsBar");
  const tabsContent = document.getElementById("tabsContent");

  function activateTab(tabId) {
    const buttons = tabsBar.querySelectorAll(".tab-btn");
    const panels = tabsContent.querySelectorAll(".tab-panel");

    buttons.forEach((btn) => {
      const isTarget = btn.dataset.tab === tabId;
      btn.classList.toggle("active", isTarget);
      btn.setAttribute("aria-selected", String(isTarget));
    });

    panels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabId}`);
    });
  }

  function registerTab({ id, title, contentElement }) {
    if (document.getElementById(`tab-${id}`)) {
      activateTab(id);
      return;
    }

    const button = document.createElement("button");
    button.className = "tab-btn";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", "false");
    button.setAttribute("aria-controls", `tab-${id}`);
    button.dataset.tab = id;
    button.id = `btn-tab-${id}`;
    button.textContent = title;

    const panel = document.createElement("section");
    panel.className = "tab-panel";
    panel.id = `tab-${id}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);

    if (contentElement) {
      panel.appendChild(contentElement);
    }

    tabsBar.appendChild(button);
    tabsContent.appendChild(panel);
    activateTab(id);
  }

  function init() {
    tabsBar.addEventListener("click", (event) => {
      const button = event.target.closest(".tab-btn");
      if (!button) return;
      activateTab(button.dataset.tab);
    });
  }

  return { init, activateTab, registerTab };
})();

document.addEventListener("DOMContentLoaded", () => {
  TabManager.init();
});
