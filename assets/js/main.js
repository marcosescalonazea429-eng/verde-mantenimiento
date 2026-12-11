/* =========================================================
   Verde Mantenimiento · Interacciones de la página
   Menú, navegación, formulario y detalles de contacto.
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------
     1. Encabezado con sombra al hacer scroll
     --------------------------------------------------------- */
  const header = $("#header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     2. Menú en pantallas pequeñas y medianas
     --------------------------------------------------------- */
  const menuToggle = $("#menuToggle");
  const nav = $("#nav");

  if (menuToggle && nav) {
    const setMenu = (open) => {
      nav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };

    menuToggle.addEventListener("click", () => {
      setMenu(!nav.classList.contains("is-open"));
    });

    $$("a", nav).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1180) setMenu(false);
    });
  }

  /* ---------------------------------------------------------
     3. Navegación: marcar la sección visible
     --------------------------------------------------------- */
  const navLinks = $$('#nav a[href^="#"]');
  const navTargets = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  if (navTargets.length) {
    let ticking = false;

    const updateActive = () => {
      ticking = false;
      const line = window.innerHeight * 0.35;
      let current = navTargets[0].id;

      navTargets.forEach((target) => {
        if (target.el.getBoundingClientRect().top <= line) current = target.id;
      });

      if (window.scrollY < 60) current = "inicio";

      navTargets.forEach((target) => {
        const active = target.id === current;
        target.link.classList.toggle("is-active", active);
        if (active) target.link.setAttribute("aria-current", "true");
        else target.link.removeAttribute("aria-current");
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateActive);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActive);
    updateActive();
  }

  /* ---------------------------------------------------------
     4. Elegir el servicio desde las tarjetas
     --------------------------------------------------------- */
  $$("[data-preselect]").forEach((link) => {
    link.addEventListener("click", () => {
      const select = $("#service");
      if (!select) return;
      const value = link.getAttribute("data-preselect");
      const option = Array.from(select.options).find((opt) => opt.value === value);
      if (option) select.value = value;
    });
  });

  /* ---------------------------------------------------------
     5. Formulario de cotización
     --------------------------------------------------------- */
  const form = $("#quoteForm");
  if (form) {
    const status = $("#formStatus");
    const submitBtn = $("#submitBtn");
    const botField = $('[name="bot-field"]', form);

    const controls = [
      {
        input: $("#name"),
        error: $("#name-error"),
        validate: (value) => value.trim().length >= 2,
        message: "Escribe tu nombre (mínimo 2 letras)."
      },
      {
        input: $("#phone"),
        error: $("#phone-error"),
        validate: (value) => value.replace(/\D/g, "").length >= 10,
        message: "Escribe un teléfono de 10 dígitos para poder contactarte."
      },
      {
        input: $("#municipio"),
        error: $("#municipio-error"),
        validate: (value) => value.trim().length >= 2,
        message: "Escribe tu municipio o localidad."
      },
      {
        input: $("#service"),
        error: $("#service-error"),
        validate: (value) => value !== "",
        message: "Elige el servicio que te interesa."
      },
      {
        input: $("#privacidad"),
        error: $("#privacidad-error"),
        validate: (_, input) => input.checked,
        message: "Acepta el aviso de privacidad para continuar."
      }
    ].filter((control) => control.input && control.error);

    const setError = (control) => {
      const field = control.input.closest(".field");
      if (field) field.classList.add("has-error");
      control.error.textContent = control.message;
      control.error.hidden = false;
      control.input.setAttribute("aria-invalid", "true");
    };

    const clearError = (control) => {
      const field = control.input.closest(".field");
      if (field) field.classList.remove("has-error");
      control.error.textContent = "";
      control.error.hidden = true;
      control.input.removeAttribute("aria-invalid");
    };

    controls.forEach((control) => {
      const eventName = control.input.type === "checkbox" ? "change" : "input";
      control.input.addEventListener(eventName, () => clearError(control));
      control.input.addEventListener("blur", () => {
        if (!control.validate(control.input.value, control.input)) setError(control);
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Si el campo trampa viene lleno, no enviamos nada.
      if (botField && botField.value.trim() !== "") return;

      let firstInvalid = null;
      controls.forEach((control) => {
        if (!control.validate(control.input.value, control.input)) {
          setError(control);
          if (!firstInvalid) firstInvalid = control.input;
        } else {
          clearError(control);
        }
      });

      if (firstInvalid) {
        if (status) {
          status.textContent = "Revisa los campos marcados en rojo.";
          status.className = "form__status is-error";
        }
        firstInvalid.focus();
        return;
      }

      if (status) {
        status.textContent = "";
        status.className = "form__status";
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando…";
      }

      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body
        });

        if (!response.ok) throw new Error("HTTP " + response.status);

        form.reset();
        controls.forEach(clearError);

        if (status) {
          status.textContent =
            "Recibimos tu solicitud. Te contactaremos en horario de atención para coordinar la visita.";
          status.className = "form__status is-success";
          status.focus();
        }
      } catch (error) {
        if (status) {
          status.textContent =
            "No pudimos enviar el formulario. Llámanos al +56 3179 5392 o escríbenos por WhatsApp y te atendemos directamente.";
          status.className = "form__status is-error";
          status.focus();
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Enviar solicitud";
        }
      }
    });
  }

  /* ---------------------------------------------------------
     6. Año del pie de página
     --------------------------------------------------------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
