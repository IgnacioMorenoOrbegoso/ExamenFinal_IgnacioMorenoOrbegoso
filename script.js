document.addEventListener("DOMContentLoaded", () => {
  /* ========================================================================
     1. MENÚ MÓVIL ACCESIBLE (ARIA-EXPANDED, TECLA ESCAPE Y CIERRE AL NAVEGAR)
     ======================================================================== */
  const navToggle = document.getElementById("nav-toggle");
  const navToggleText = document.getElementById("nav-toggle-text");
  const mainNav = document.getElementById("main-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  function setMenuState(isOpen) {
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    navToggleText.textContent = isOpen ? "Cerrar" : "Menú";
    mainNav.classList.toggle("is-open", isOpen);
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isExpanded);
    });

    // Cerrar menú al hacer clic en cualquier enlace
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth < 768) {
          setMenuState(false);
        }
      });
    });

    // Cerrar menú con la tecla Escape y devolver el foco al botón
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     2. RESALTADO DINÁMICO DE LA SECCIÓN ACTIVA AL DESPLAZARSE (SCROLL)
     ======================================================================== */
  const sections = document.querySelectorAll("main section[id]");

  function updateActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ========================================================================
     3. VALIDACIÓN ACCESIBLE Y RETROALIMENTACIÓN EN FORMULARIOS
     ======================================================================== */
  function validateField(input, errorElement, message) {
    const value = input.value.trim();
    const isEmail = input.type === "email";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let errorMessage = "";
    if (!value) {
      errorMessage = message;
    } else if (isEmail && !emailRegex.test(value)) {
      errorMessage = "Por favor, ingresa un correo electrónico válido (ejemplo@dominio.com).";
    }

    if (errorMessage) {
      input.setAttribute("aria-invalid", "true");
      errorElement.textContent = errorMessage;
      return false;
    } else {
      input.removeAttribute("aria-invalid");
      errorElement.textContent = "";
      return true;
    }
  }

  function showStatus(statusElement, message, isError = false) {
    statusElement.textContent = message;
    statusElement.hidden = false;
    statusElement.classList.toggle("is-error", isError);
  }

  // Formulario 1: Consultas Directas
  const formConsultas = document.getElementById("form-consultas");
  if (formConsultas) {
    const nombreInput = document.getElementById("consulta-nombre");
    const correoInput = document.getElementById("consulta-correo");
    const temaSelect = document.getElementById("consulta-tema");
    const mensajeInput = document.getElementById("consulta-mensaje");
    const statusConsultas = document.getElementById("status-consultas");

    formConsultas.addEventListener("submit", (event) => {
      event.preventDefault();

      const validNombre = validateField(
        nombreInput,
        document.getElementById("error-consulta-nombre"),
        "Escribe tu nombre completo para poder dirigirnos a ti."
      );
      const validCorreo = validateField(
        correoInput,
        document.getElementById("error-consulta-correo"),
        "Escribe un correo electrónico donde podamos enviarte la respuesta."
      );
      const validMensaje = validateField(
        mensajeInput,
        document.getElementById("error-consulta-mensaje"),
        "Describe brevemente tu duda antes de enviar la consulta."
      );

      if (!validNombre) {
        nombreInput.focus();
        showStatus(statusConsultas, "Revisa los campos marcados antes de enviar tu consulta.", true);
        return;
      }
      if (!validCorreo) {
        correoInput.focus();
        showStatus(statusConsultas, "Revisa los campos marcados antes de enviar tu consulta.", true);
        return;
      }
      if (!validMensaje) {
        mensajeInput.focus();
        showStatus(statusConsultas, "Revisa los campos marcados antes de enviar tu consulta.", true);
        return;
      }

      const folio = `PC-${Math.floor(1000 + Math.random() * 9000)}`;
      showStatus(
        statusConsultas,
        `Gracias, ${nombreInput.value.trim()}. Tu consulta sobre "${temaSelect.value}" fue registrada con el código ${folio}. Responderemos a ${correoInput.value.trim()}.`,
        false
      );
      formConsultas.reset();
    });

    formConsultas.addEventListener("reset", () => {
      [nombreInput, correoInput, mensajeInput].forEach((field) => {
        field.removeAttribute("aria-invalid");
      });
      document.querySelectorAll("#form-consultas .field-error").forEach((el) => {
        el.textContent = "";
      });
      statusConsultas.hidden = true;
    });
  }

  // Formulario 2: Acceso a Cuenta de Usuario
  const formLogin = document.getElementById("form-login");
  if (formLogin) {
    const emailLogin = document.getElementById("usuario-email");
    const passLogin = document.getElementById("usuario-pass");
    const statusLogin = document.getElementById("status-login");

    formLogin.addEventListener("submit", (event) => {
      event.preventDefault();

      const validEmail = validateField(
        emailLogin,
        document.getElementById("error-usuario-email"),
        "Ingresa tu correo electrónico registrado."
      );
      const validPass = validateField(
        passLogin,
        document.getElementById("error-usuario-pass"),
        "Ingresa tu contraseña para continuar."
      );

      if (!validEmail) {
        emailLogin.focus();
        return;
      }
      if (!validPass) {
        passLogin.focus();
        return;
      }

      showStatus(
        statusLogin,
        `Sesión verificada para ${emailLogin.value.trim()}. Bienvenido nuevamente a Pulso Comercial.`,
        false
      );
      passLogin.value = "";
    });
  }

  // Formulario 3: Preferencias de Claridad
  const formPreferencias = document.getElementById("form-preferencias");
  if (formPreferencias) {
    const statusPreferencias = document.getElementById("status-preferencias");

    formPreferencias.addEventListener("submit", (event) => {
      event.preventDefault();
      showStatus(
        statusPreferencias,
        "Tus preferencias de lectura clara y notificaciones se han guardado correctamente.",
        false
      );
    });
  }
});