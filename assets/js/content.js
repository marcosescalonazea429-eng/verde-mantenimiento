/* =========================================================
   Verde Mantenimiento · Contenido editable
   Carga content/site.json y actualiza la página.
   Si se abre el archivo directamente (file://), se conserva
   el HTML estático como respaldo.
   ========================================================= */
(() => {
  "use strict";

  const setText = (selector, value) => {
    if (value === undefined || value === null || value === "") return;
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = value;
    });
  };

  const setTextIn = (root, selector, value) => {
    if (!root || value === undefined || value === null || value === "") return;
    const el = root.querySelector(selector);
    if (el) el.textContent = value;
  };

  // Convierte rutas absolutas del editor ("/assets/img/x.jpg") en relativas,
  // para que funcionen igual en el dominio propio o en una subcarpeta.
  const resolveImg = (path) =>
    typeof path === "string" && path.startsWith("/") ? path.slice(1) : path;

  const fillList = (list, items) => {
    if (!list || !Array.isArray(items)) return;
    list.innerHTML = "";
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    });
  };

  function applyContent(data) {
    if (!data) return;
    const business = data.business || {};

    /* ---------- Datos del negocio ---------- */
    if (business.phoneDisplay) {
      setText('[data-contact="phone-text"]', business.phoneDisplay);
    }

    const digits = String(business.phoneDigits || business.phoneDisplay || "").replace(/\D/g, "");
    if (digits) {
      document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
        link.setAttribute("href", "tel:+" + digits);
      });
      document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
        link.setAttribute(
          "href",
          link.getAttribute("href").replace(/wa\.me\/\d+/, "wa.me/" + digits)
        );
      });
    }

    if (business.email) {
      setText('[data-contact="email"]', business.email);
      document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
        link.setAttribute("href", "mailto:" + business.email);
      });
    }

    if (business.schedule) setText('[data-contact="schedule"]', business.schedule);
    if (business.coverage) setText('[data-contact="coverage"]', business.coverage);
    if (business.address) setText('[data-contact="address"]', business.address);

    /* ---------- Portada ---------- */
    const hero = data.hero || {};
    if (hero.eyebrow) setText('[data-cms="hero.eyebrow"]', hero.eyebrow);
    if (hero.title) {
      document.querySelectorAll('[data-cms="hero.title"]').forEach((el) => {
        el.innerHTML = hero.title;
      });
    }
    if (hero.lead) setText('[data-cms="hero.lead"]', hero.lead);
    if (hero.caption) setText('[data-cms="hero.caption"]', hero.caption);

    const heroImg = document.querySelector('[data-cms="hero.image"]');
    if (heroImg) {
      if (hero.image) heroImg.src = resolveImg(hero.image);
      if (hero.imageAlt) heroImg.alt = hero.imageAlt;
    }

    /* ---------- Servicios ---------- */
    if (Array.isArray(data.services)) {
      data.services.forEach((service) => {
        if (!service || !service.id) return;
        const root = document.querySelector(`[data-service="${service.id}"]`);
        if (!root) return;

        setTextIn(root, "[data-service-eyebrow]", service.eyebrow);
        setTextIn(root, "[data-service-title]", service.title);
        setTextIn(root, "[data-service-intro]", service.intro);
        setTextIn(root, "[data-service-for]", service.audience);
        setTextIn(root, "[data-service-how]", service.how);

        fillList(root.querySelector("[data-service-includes]"), service.includes);

        const image = root.querySelector(".service__media img");
        if (image) {
          if (service.image) image.src = resolveImg(service.image);
          if (service.imageAlt) image.alt = service.imageAlt;
        }
      });
    }

    /* ---------- Así trabajamos ---------- */
    if (Array.isArray(data.process)) {
      document.querySelectorAll("[data-process]").forEach((el, index) => {
        const item = data.process[index];
        if (!item) return;
        setTextIn(el, "h3", item.title);
        setTextIn(el, "p", item.text);
      });
    }

    /* ---------- Consejos ---------- */
    if (Array.isArray(data.tips)) {
      document.querySelectorAll("[data-tip]").forEach((el, index) => {
        const item = data.tips[index];
        if (!item) return;
        setTextIn(el, "h3", item.title);
        fillList(el.querySelector("ul"), item.items);
      });
    }

    /* ---------- Preguntas frecuentes ---------- */
    if (Array.isArray(data.faq)) {
      document.querySelectorAll("[data-faq]").forEach((el, index) => {
        const item = data.faq[index];
        if (!item) return;
        setTextIn(el, "summary span", item.question);
        setTextIn(el, ".faq__answer p", item.answer);
      });
    }

    /* ---------- Datos estructurados (Google) ---------- */
    try {
      const ld = document.querySelector('script[type="application/ld+json"]');
      if (ld) {
        const json = JSON.parse(ld.textContent);
        if (digits) json.telephone = "+" + digits;
        if (business.email) json.email = business.email;
        if (Array.isArray(business.areaServed)) json.areaServed = business.areaServed;
        ld.textContent = JSON.stringify(json, null, 2);
      }
    } catch (error) {
      /* si el JSON-LD no se puede leer, no interrumpimos la página */
    }
  }

  // Permite probar la hidratación manualmente desde la consola.
  window.VMContent = { apply: applyContent };

  // En file:// no se puede leer el JSON por seguridad del navegador.
  if (location.protocol !== "http:" && location.protocol !== "https:") return;

  fetch("content/site.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(applyContent)
    .catch((error) => console.warn("No se pudo cargar content/site.json:", error));
})();
