/* =========================================================
   Verde Mantenimiento · Contenido editable
   Carga content/site.json y actualiza el texto de la página.
   Si se abre el archivo directamente (file://), se conserva
   el HTML estático como respaldo.
   ========================================================= */
(() => {
  const setText = (selector, value) => {
    if (value === undefined || value === null || value === "") return;
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = value;
    });
  };

  // Convierte rutas absolutas del editor ("/assets/img/x.jpg") en relativas,
  // para que funcionen igual en un dominio propio o en una subcarpeta de GitHub Pages.
  const resolveImg = (p) => (typeof p === "string" && p.startsWith("/") ? p.slice(1) : p);

  function applyContent(data) {
    if (!data) return;
    const b = data.business || {};

    /* ---------- Datos del negocio ---------- */
    if (b.phoneDisplay) {
      setText(".header__phone span", b.phoneDisplay);
      document.querySelectorAll('.contact__list a[href^="tel:"]').forEach((a) => {
        a.textContent = b.phoneDisplay;
      });
    }

    const digits = String(b.phoneDigits || b.phoneDisplay || "").replace(/\D/g, "");
    if (digits) {
      document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
        a.setAttribute("href", "tel:+" + digits);
      });
      document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
        a.setAttribute("href", a.getAttribute("href").replace(/wa\.me\/\d+/, "wa.me/" + digits));
      });
    }

    if (b.email) {
      setText(".contact__mail", b.email);
      document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
        a.setAttribute("href", "mailto:" + b.email);
      });
    }

    if (b.address) setText('[data-cms="business.address"]', b.address);
    if (b.schedule) setText('[data-cms="business.schedule"]', b.schedule);

    /* ---------- Hero ---------- */
    const hero = data.hero || {};
    if (hero.eyebrow) setText('[data-cms="hero.eyebrow"]', hero.eyebrow);
    if (hero.title) {
      document.querySelectorAll('[data-cms="hero.title"]').forEach((el) => {
        el.innerHTML = hero.title;
      });
    }
    if (hero.lead) setText('[data-cms="hero.lead"]', hero.lead);

    /* ---------- Datos estructurados (Google) ---------- */
    try {
      const ld = document.querySelector('script[type="application/ld+json"]');
      if (ld) {
        const json = JSON.parse(ld.textContent);
        if (digits) json.telephone = "+" + digits;
        if (b.email) json.email = b.email;
        ld.textContent = JSON.stringify(json, null, 2);
      }
    } catch (err) {
      /* si el JSON-LD no se puede leer, no interrumpimos la página */
    }

    /* ---------- Servicios (por orden) ---------- */
    if (Array.isArray(data.services)) {
      document.querySelectorAll(".services .card").forEach((card, i) => {
        const item = data.services[i];
        if (!item) return;
        const title = card.querySelector("h3");
        const text = card.querySelector("p");
        if (title && item.title) title.textContent = item.title;
        if (text && item.text) text.textContent = item.text;
      });
    }

    /* ---------- Testimonios (por orden) ---------- */
    if (Array.isArray(data.testimonials)) {
      document.querySelectorAll(".tst__slide").forEach((slide, i) => {
        const item = data.testimonials[i];
        if (!item) return;
        const quote = slide.querySelector("blockquote");
        const name = slide.querySelector(".tst__author strong");
        const place = slide.querySelector(".tst__author div span");
        const avatar = slide.querySelector(".tst__avatar");
        if (quote && item.quote) quote.textContent = item.quote;
        if (name && item.name) name.textContent = item.name;
        if (place && item.place) place.textContent = item.place;
        if (avatar && item.initials) avatar.textContent = item.initials;
      });
    }

    /* ---------- Preguntas frecuentes (por orden) ---------- */
    if (Array.isArray(data.faq)) {
      document.querySelectorAll(".faq__item").forEach((itemEl, i) => {
        const item = data.faq[i];
        if (!item) return;
        const question = itemEl.querySelector(".faq__q > span");
        const answer = itemEl.querySelector(".faq__panel p");
        if (question && item.question) question.textContent = item.question;
        if (answer && item.answer) answer.textContent = item.answer;
      });
    }

    /* ---------- Galería (por orden) ---------- */
    if (Array.isArray(data.gallery)) {
      document.querySelectorAll("#gallery .gallery__item").forEach((itemEl, i) => {
        const item = data.gallery[i];
        if (!item) return;
        const img = itemEl.querySelector("img");
        const cap = itemEl.querySelector(".gallery__cap");
        if (img && item.image) {
          img.src = resolveImg(item.image);
          if (item.alt) img.alt = item.alt;
        }
        if (item.full) itemEl.dataset.full = resolveImg(item.full);
        else if (item.image) itemEl.dataset.full = resolveImg(item.image);
        if (item.caption) itemEl.dataset.caption = item.caption;
        if (item.category) itemEl.dataset.cat = item.category;
        if (cap && item.label) cap.textContent = item.label;
      });
    }
  }

  // Permite probar la hidratación manualmente desde la consola.
  window.VMContent = { apply: applyContent };

  // En file:// no se puede leer el JSON por seguridad del navegador.
  if (location.protocol !== "http:" && location.protocol !== "https:") return;

  fetch("content/site.json", { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(applyContent)
    .catch((err) => console.warn("No se pudo cargar content/site.json:", err));
})();
