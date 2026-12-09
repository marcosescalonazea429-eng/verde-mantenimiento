/* =========================================================
   Verde Mantenimiento · Jardinería, Albercas y Fumigación
   Interacciones de la página
   ========================================================= */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------
   1. Header: sombra y fondo al hacer scroll
   --------------------------------------------------------- */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 30);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------------------------------------------------------
   2. Menú móvil
   --------------------------------------------------------- */
const burger = $("#burger");
const nav = $("#nav");

function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  document.body.classList.toggle("no-scroll", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

burger.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("menu-open"));
});

$$("a", nav).forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMenu(false);
  }
});

/* ---------------------------------------------------------
   2b. Navegación: resaltar la sección visible
   --------------------------------------------------------- */
const spyLinks = $$('#nav a[href^="#"]:not(.nav__cta), .dock__item[data-target]');
if (spyLinks.length) {
  const sections = $$("main > section[id]").map((el) => ({ id: el.id, el }));
  const hero = $(".hero");
  if (hero) sections.unshift({ id: "inicio", el: hero });

  let spyTick = false;
  const updateActive = () => {
    spyTick = false;
    const line = window.innerHeight * 0.4;
    let current = sections.length ? sections[0].id : "";
    sections.forEach((section) => {
      if (section.el.getBoundingClientRect().top <= line) current = section.id;
    });
    if (window.scrollY < 80) current = "inicio";

    spyLinks.forEach((link) => {
      const target = link.dataset.target || link.getAttribute("href").slice(1);
      const active = target === current;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const onSpyScroll = () => {
    if (spyTick) return;
    spyTick = true;
    requestAnimationFrame(updateActive);
  };

  window.addEventListener("scroll", onSpyScroll, { passive: true });
  window.addEventListener("resize", updateActive);
  updateActive();
}

/* ---------------------------------------------------------
   3. Animaciones al hacer scroll (reveal)
   --------------------------------------------------------- */
const revealEls = $$(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ---------------------------------------------------------
   4. Contadores animados
   --------------------------------------------------------- */
function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) {
    el.textContent = target + suffix;
    return;
  }
  const duration = 1500;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const counters = $$("[data-count]");
if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => counterObserver.observe(el));
} else {
  counters.forEach(animateCounter);
}

/* ---------------------------------------------------------
   5. Cotizador interactivo
   --------------------------------------------------------- */
const calcService = $("#calcService");
const calcArea = $("#calcArea");
const calcAreaOut = $("#calcAreaOut");
const calcAreaLabel = $("#calcAreaLabel");
const calcAreaMin = $("#calcAreaMin");
const calcAreaMax = $("#calcAreaMax");
const calcFreq = $("#calcFreq");
const freqField = $("#freqField");
const extrasWrap = $("#calcExtras");
const calcPrice = $("#calcPrice");
const calcUnit = $("#calcUnit");
const calcNote = $("#calcNote");
const calcList = $("#calcList");

const nf = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0
});
const fmt = (value) => money.format(Math.round(value));

const SERVICES = {
  mantenimiento: {
    label: "Mantenimiento de jardín",
    base: 950,
    perM2: 8,
    areaLabel: "Superficie del jardín",
    areaMin: 20,
    areaMax: 1500,
    areaStep: 10,
    areaDefault: 200,
    unit: "al mes",
    recurring: true,
    freq: { semanal: 1.15, quincenal: 1, mensual: 0.8 },
    note: "Servicio mensual con visitas programadas."
  },
  diseno: {
    label: "Diseño y paisajismo",
    base: 4500,
    perM2: 90,
    areaLabel: "Superficie del jardín",
    areaMin: 20,
    areaMax: 1500,
    areaStep: 10,
    areaDefault: 200,
    unit: "por proyecto",
    note: "Cotización cerrada tras la visita gratuita."
  },
  cesped: {
    label: "Césped y plantación",
    base: 2500,
    perM2: 75,
    areaLabel: "Superficie a intervenir",
    areaMin: 20,
    areaMax: 1500,
    areaStep: 10,
    areaDefault: 200,
    unit: "por proyecto",
    note: "Incluye preparación del terreno y plantación."
  },
  poda: {
    label: "Poda y tala",
    base: 1200,
    perM2: 25,
    areaLabel: "Superficie del jardín",
    areaMin: 20,
    areaMax: 1500,
    areaStep: 10,
    areaDefault: 200,
    unit: "por proyecto",
    note: "Incluye retiro de residuos y corte de troncos."
  },
  riego: {
    label: "Riego automático",
    base: 3500,
    perM2: 55,
    areaLabel: "Superficie a cubrir",
    areaMin: 20,
    areaMax: 1500,
    areaStep: 10,
    areaDefault: 200,
    unit: "por proyecto",
    note: "Incluye programador, tubería y aspersores."
  },
  fumigacion: {
    label: "Fumigación de casa y jardín",
    base: 1400,
    perM2: 6,
    areaLabel: "Superficie a fumigar",
    areaMin: 40,
    areaMax: 600,
    areaStep: 10,
    areaDefault: 120,
    unit: "por servicio",
    note: "Incluye inspección, aplicación y seguimiento."
  },
  alberca: {
    label: "Mantenimiento de alberca",
    base: 1500,
    perM2: 14,
    areaLabel: "Superficie de la alberca",
    areaMin: 10,
    areaMax: 150,
    areaStep: 5,
    areaDefault: 40,
    unit: "al mes",
    recurring: true,
    freq: { semanal: 1.2, quincenal: 1, mensual: 0.7 },
    note: "Servicio mensual con limpieza y balance químico."
  },
  filtrado: {
    label: "Equipo de filtrado",
    base: 9000,
    perM2: 220,
    areaLabel: "Superficie de la alberca",
    areaMin: 10,
    areaMax: 150,
    areaStep: 5,
    areaDefault: 40,
    unit: "por instalación",
    note: "Incluye equipo, instalación y puesta en marcha."
  },
  calefaccion: {
    label: "Bomba de calor",
    base: 24000,
    perM2: 550,
    areaLabel: "Superficie de la alberca",
    areaMin: 10,
    areaMax: 150,
    areaStep: 5,
    areaDefault: 40,
    unit: "por instalación",
    note: "Equipo e instalación; depende del volumen de agua."
  }
};

const EXTRAS = {
  iluminacion: { label: "Iluminación exterior", extra: 0.2, services: ["mantenimiento", "diseno", "cesped"] },
  riegoauto: { label: "Riego automático", extra: 0.15, services: ["mantenimiento", "diseno", "cesped"] },
  plantas: { label: "Plantas y flores", extra: 0.12, services: ["mantenimiento", "diseno", "cesped"] },
  drenaje: { label: "Drenaje", extra: 0.08, services: ["diseno", "cesped", "riego"] },
  retiro: { label: "Retiro de residuos", extra: 0.08, services: ["poda"] },
  wifi: { label: "Control WiFi", extra: 0.1, services: ["riego"] },
  quimicos: { label: "Tratamiento químico", extra: 0.12, services: ["alberca"] },
  cubierta: { label: "Cubierta / domo", extra: 0.3, services: ["alberca"] },
  desinfeccion: { label: "Desinfección profunda", extra: 0.2, services: ["fumigacion"] },
  monitoreo: { label: "Trampas y monitoreo", extra: 0.15, services: ["fumigacion"] },
  automatizacion: { label: "Automatización", extra: 0.15, services: ["filtrado"] },
  garantia: { label: "Garantía extendida", extra: 0.1, services: ["filtrado", "calefaccion"] }
};

function renderExtras(serviceKey) {
  const available = Object.entries(EXTRAS).filter(([, ex]) => ex.services.includes(serviceKey));
  extrasWrap.innerHTML = available
    .map(
      ([key, ex]) => `
        <label class="chip">
          <input type="checkbox" name="extras" value="${key}">
          <span>${ex.label}</span>
        </label>`
    )
    .join("");
}

let activeService = null;

function updateCalc() {
  const key = calcService.value;
  const service = SERVICES[key];
  if (!service) return;

  // Ajustes propios de cada servicio (superficie, frecuencia y extras)
  if (activeService !== key) {
    activeService = key;
    calcArea.min = service.areaMin;
    calcArea.max = service.areaMax;
    calcArea.step = service.areaStep;
    if (Number(calcArea.value) < service.areaMin || Number(calcArea.value) > service.areaMax) {
      calcArea.value = service.areaDefault;
    }
    calcAreaLabel.textContent = service.areaLabel;
    calcAreaMin.textContent = nf.format(service.areaMin) + " m²";
    calcAreaMax.textContent = nf.format(service.areaMax) + " m²";
    freqField.hidden = !service.recurring;
    renderExtras(key);
  }

  const area = Number(calcArea.value);

  // Relleno del slider
  const min = Number(calcArea.min);
  const max = Number(calcArea.max);
  const percent = ((area - min) / (max - min)) * 100;
  calcArea.style.setProperty("--fill", percent + "%");
  calcAreaOut.textContent = nf.format(area) + " m²";

  // Base
  let total = service.base + service.perM2 * area;
  let freqLabel = "";
  if (service.recurring) {
    total *= service.freq[calcFreq.value] || 1;
    freqLabel = calcFreq.options[calcFreq.selectedIndex].textContent;
  }

  // Extras
  const chosen = [];
  let multiplier = 1;
  $$('input[name="extras"]', extrasWrap).forEach((input) => {
    if (input.checked && EXTRAS[input.value]) {
      multiplier += EXTRAS[input.value].extra;
      chosen.push(EXTRAS[input.value].label);
    }
  });
  total *= multiplier;

  // Rango redondeado a cincuentenas
  const low = Math.max(50, Math.round((total * 0.92) / 50) * 50);
  const high = Math.max(low + 50, Math.round((total * 1.12) / 50) * 50);

  calcPrice.textContent = `${fmt(low)} – ${fmt(high)}`;
  calcUnit.textContent = service.unit;
  calcNote.textContent = service.note;

  // Desglose
  const rows = [
    ["Servicio", service.label],
    ["Superficie", nf.format(area) + " m²"]
  ];
  if (service.recurring) rows.push(["Frecuencia", freqLabel]);
  chosen.forEach((label) => rows.push(["Extra", label]));

  calcList.innerHTML = rows
    .map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`)
    .join("");
}

if (calcService) {
  [calcService, calcArea, calcFreq].forEach((el) => {
    el.addEventListener("input", updateCalc);
    el.addEventListener("change", updateCalc);
  });
  extrasWrap.addEventListener("change", updateCalc);
  updateCalc();
}

/* ---------------------------------------------------------
   6. Galería: filtros + lightbox
   --------------------------------------------------------- */
const galleryItems = $$(".gallery__item");
const filterButtons = $$(".filter");
const lightbox = $("#lightbox");
const lbImg = $("#lbImg");
const lbCap = $("#lbCap");
const lbCount = $("#lbCount");
const lbClose = $("#lbClose");
const lbPrev = $("#lbPrev");
const lbNext = $("#lbNext");

let currentFilter = "all";
let lbItems = [];
let lbIndex = 0;
let lastFocused = null;

function getFilteredItems() {
  return galleryItems.filter(
    (item) => currentFilter === "all" || item.dataset.cat === currentFilter
  );
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    galleryItems.forEach((item) => {
      const show = currentFilter === "all" || item.dataset.cat === currentFilter;
      item.classList.toggle("is-hidden", !show);
    });
  });
});

function renderLightbox() {
  const item = lbItems[lbIndex];
  if (!item) return;
  lbImg.src = item.dataset.full;
  lbImg.alt = item.dataset.caption || "Imagen de la galería";
  lbCap.textContent = item.dataset.caption || "";
  lbCount.textContent = `${lbIndex + 1} / ${lbItems.length}`;
}

function openLightbox(item) {
  lbItems = getFilteredItems();
  lbIndex = Math.max(0, lbItems.indexOf(item));
  renderLightbox();
  lastFocused = document.activeElement;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  lbClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  if (lastFocused) lastFocused.focus();
}

function moveLightbox(step) {
  if (!lbItems.length) return;
  lbIndex = (lbIndex + step + lbItems.length) % lbItems.length;
  renderLightbox();
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});

lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click", () => moveLightbox(-1));
lbNext.addEventListener("click", () => moveLightbox(1));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

window.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") moveLightbox(-1);
  if (e.key === "ArrowRight") moveLightbox(1);
});

/* ---------------------------------------------------------
   7. Testimonios (carrusel)
   --------------------------------------------------------- */
const tst = $("#tst");
const tstTrack = $("#tstTrack");
const tstDots = $("#tstDots");
const tstSlides = $$(".tst__slide", tstTrack);
let tstIndex = 0;
let tstTimer = null;
const AUTOPLAY_MS = 7000;

function goToSlide(index) {
  tstIndex = (index + tstSlides.length) % tstSlides.length;
  tstTrack.style.transform = `translateX(-${tstIndex * 100}%)`;
  $$(".tst__dot", tstDots).forEach((dot, i) => {
    dot.classList.toggle("is-active", i === tstIndex);
    dot.setAttribute("aria-current", i === tstIndex ? "true" : "false");
  });
}

function startAutoplay() {
  if (reduceMotion) return;
  stopAutoplay();
  tstTimer = setInterval(() => goToSlide(tstIndex + 1), AUTOPLAY_MS);
}

function stopAutoplay() {
  if (tstTimer) clearInterval(tstTimer);
  tstTimer = null;
}

if (tst && tstSlides.length) {
  tstSlides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "tst__dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir a la opinión ${i + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(i);
      startAutoplay();
    });
    tstDots.appendChild(dot);
  });

  goToSlide(0);
  startAutoplay();

  $("[data-prev]", tst).addEventListener("click", () => {
    goToSlide(tstIndex - 1);
    startAutoplay();
  });
  $("[data-next]", tst).addEventListener("click", () => {
    goToSlide(tstIndex + 1);
    startAutoplay();
  });

  tst.addEventListener("mouseenter", stopAutoplay);
  tst.addEventListener("mouseleave", startAutoplay);
  tst.addEventListener("focusin", stopAutoplay);
  tst.addEventListener("focusout", startAutoplay);

  // Pausa cuando la pestaña no está visible
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });
}

/* ---------------------------------------------------------
   8. FAQ (acordeón)
   --------------------------------------------------------- */
$$(".faq__item").forEach((item) => {
  const button = $(".faq__q", item);
  button.addEventListener("click", () => {
    const isOpen = item.classList.contains("is-open");
    $$(".faq__item").forEach((other) => {
      other.classList.remove("is-open");
      $(".faq__q", other).setAttribute("aria-expanded", "false");
    });
    if (!isOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

/* ---------------------------------------------------------
   9. Formulario de contacto (demo)
   --------------------------------------------------------- */
const contactForm = $("#contactForm");
const formStatus = $("#formStatus");

function showFormStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", isError);
}

if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = $("#name").value.trim();
    const phone = $("#phone").value.trim();
    const email = $("#email").value.trim();
    const privacy = $("#privacy").checked;
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

    if (name.length < 2) {
      showFormStatus("Por favor, escribe tu nombre.", true);
      $("#name").focus();
      return;
    }
    if (phone.length < 6) {
      showFormStatus("Revisa el teléfono de contacto.", true);
      $("#phone").focus();
      return;
    }
    if (!emailValid) {
      showFormStatus("Revisa tu correo, no parece válido.", true);
      $("#email").focus();
      return;
    }
    if (!privacy) {
      showFormStatus("Necesitamos que aceptes la política de privacidad.", true);
      $("#privacy").focus();
      return;
    }

    // Demo: aquí conectarías con tu backend, Formspree o similar.
    const submitBtn = $(".form__submit", contactForm);
    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando…";
    showFormStatus("");

    setTimeout(() => {
      showFormStatus("¡Gracias! Te escribimos en menos de 24 horas hábiles.");
      contactForm.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar solicitud";
    }, 900);
  });
}

/* ---------------------------------------------------------
   10. Newsletter (demo)
   --------------------------------------------------------- */
const newsletterForm = $("#newsletterForm");
const newsletterStatus = $("#newsletterStatus");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#newsEmail");
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());

    if (!emailValid) {
      newsletterStatus.textContent = "Escribe un correo válido.";
      input.focus();
      return;
    }
    newsletterStatus.textContent = "¡Hecho! Te damos la bienvenida al jardín.";
    newsletterForm.reset();
  });
}

/* ---------------------------------------------------------
   11. Año del footer
   --------------------------------------------------------- */
const year = $("#year");
if (year) year.textContent = new Date().getFullYear();
