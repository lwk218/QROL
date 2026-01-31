// =====================
// QROL PORTFOLIO (PUBLIC) — robusto + animaciones + tabs + fade
// Compatible con tu HTML:
//   #projectsGrid, #servicesGrid, #projectsEmpty, #servicesEmpty
//   #btnWhats, #btnCopy, #year
// Secciones:
//   #proyectos, #servicios
// =====================

const SUPABASE_URL = "https://zokwauwbjgufqpgjfzlb.supabase.co";
const SUPABASE_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpva3dhdXdiamd1ZnFwZ2pmemxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk4MzU0MDcsImV4cCI6MjA4NTQxMTQwN30.blJSq3-LC2Kw8QZq2fO_L2IAtprWmFu6kGvVE32IamE";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

// ===== DOM =====
const projectsGrid = document.getElementById("projectsGrid");
const servicesGrid = document.getElementById("servicesGrid");
const projectsEmpty = document.getElementById("projectsEmpty");
const servicesEmpty = document.getElementById("servicesEmpty");

const btnWhats = document.getElementById("btnWhats");
const btnCopy = document.getElementById("btnCopy");
const yearEl = document.getElementById("year");

const heroEl = document.querySelector(".hero");
const secProjects = document.getElementById("proyectos");
const secServices = document.getElementById("servicios");

if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Helpers =====
function esc(s) {
  return (s || "").replace(/[&<>"']/g, (m) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])
  );
}

function getBullets(row) {
  // acepta bullets o points
  const b = row?.bullets ?? row?.points ?? [];
  return Array.isArray(b) ? b : [];
}

function getTags(row) {
  const t = row?.tags ?? [];
  return Array.isArray(t) ? t : [];
}

function isPublished(row) {
  if (typeof row?.is_published === "boolean") return row.is_published;
  return true; // si no existe la columna, no ocultamos nada
}

function renderBullets(arr) {
  const list = (arr || []).filter(Boolean);
  if (!list.length) return "";
  return `
    <ul class="bullets">
      ${list.map((x) => `<li>${esc(x)}</li>`).join("")}
    </ul>
  `;
}

function renderTags(tags) {
  const t = (tags || []).filter(Boolean);
  if (!t.length) return "";
  return `
    <div class="tags">
      ${t.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}
    </div>
  `;
}

function projectCard(p) {
  const links =
    (p.live_url || p.repo_url)
      ? `
        <div class="cardLinks">
          ${p.live_url ? `<a class="cardLink primary" href="${esc(p.live_url)}" target="_blank" rel="noopener">Ver</a>` : ""}
          ${p.repo_url ? `<a class="cardLink ghost" href="${esc(p.repo_url)}" target="_blank" rel="noopener">Repo</a>` : ""}
        </div>
      `
      : "";

  return `
    <article class="card reveal">
      <div class="cardHead">
        <div>
          <h3 class="cardTitle">${esc(p.title || "Sin título")}</h3>
          ${p.subtitle ? `<div class="cardSub">${esc(p.subtitle)}</div>` : ""}
        </div>
        ${renderTags(getTags(p))}
      </div>

      ${p.description ? `<p class="cardDesc">${esc(p.description)}</p>` : ""}
      ${renderBullets(getBullets(p))}
      ${links}
    </article>
  `;
}

function serviceCard(s) {
  return `
    <article class="card reveal">
      <div class="cardHead">
        <div>
          <h3 class="cardTitle">${esc(s.title || "Sin título")}</h3>
        </div>
      </div>
      ${s.description ? `<p class="cardDesc">${esc(s.description)}</p>` : ""}
      ${renderBullets(getBullets(s))}
    </article>
  `;
}

// ===== Load =====
async function loadProjects() {
  if (!projectsGrid) return;

  const { data, error } = await sb
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("❌ Projects error:", error);
    projectsGrid.innerHTML = "";
    if (projectsEmpty) {
      projectsEmpty.hidden = false;
      projectsEmpty.textContent = "Error cargando proyectos (revisa consola).";
    }
    return;
  }

  const list = (data || []).filter(isPublished);
  projectsGrid.innerHTML = list.map(projectCard).join("");
  if (projectsEmpty) projectsEmpty.hidden = list.length > 0;
}

async function loadServices() {
  if (!servicesGrid) return;

  const { data, error } = await sb
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("❌ Services error:", error);
    servicesGrid.innerHTML = "";
    if (servicesEmpty) {
      servicesEmpty.hidden = false;
      servicesEmpty.textContent = "Error cargando servicios (revisa consola).";
    }
    return;
  }

  const list = (data || []).filter(isPublished);
  servicesGrid.innerHTML = list.map(serviceCard).join("");
  if (servicesEmpty) servicesEmpty.hidden = list.length > 0;
}

// =====================
// Reveal scroll animation
// =====================
function enableReveal() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (reduce) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "60px 0px -10px 0px" }
  );

  items.forEach((el) => io.observe(el));
}

// =====================
// Card glow follow-cursor
// =====================
function enableCardGlow() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const cards = document.querySelectorAll(".card");
  if (!cards.length) return;

  for (const card of cards) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--mx", `50%`);
      card.style.setProperty("--my", `20%`);
    });
  }
}

// =====================
// Hero intro
// =====================
function enableHeroIntro() {
  if (!heroEl) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    heroEl.classList.add("is-in");
    return;
  }
  requestAnimationFrame(() => heroEl.classList.add("is-in"));
}

// =====================
// Mobile tabs (Proyectos/Servicios) + FADE
// =====================
function enableMobileTabs() {
  if (!secProjects || !secServices) return;
  if (document.querySelector(".mobileTabs")) return;

  const tabs = document.createElement("div");
  tabs.className = "mobileTabs";
  tabs.innerHTML = `
    <div class="wrap">
      <div class="mobileTabs__inner">
        <button class="tabBtn is-active" data-tab="proyectos" type="button">Proyectos</button>
        <button class="tabBtn" data-tab="servicios" type="button">Servicios</button>
      </div>
    </div>
  `;

  secProjects.parentNode.insertBefore(tabs, secProjects);

  const DUR = 230;

  function setFade(el, on) {
    if (!el) return;
    if (on) el.classList.add("is-fading");
    else el.classList.remove("is-fading");
  }

  function show(tab, withFade = false) {
    const isMobile = window.matchMedia("(max-width: 780px)").matches;

    if (!isMobile) {
      secProjects.style.display = "";
      secServices.style.display = "";
      setFade(secProjects, false);
      setFade(secServices, false);
      return;
    }

    const showProjects = tab === "proyectos";

    if (!withFade) {
      secProjects.style.display = showProjects ? "" : "none";
      secServices.style.display = showProjects ? "none" : "";
      setFade(secProjects, false);
      setFade(secServices, false);
      return;
    }

    const fromEl = showProjects ? secServices : secProjects;
    const toEl = showProjects ? secProjects : secServices;

    toEl.style.display = "";
    setFade(toEl, true);

    setFade(fromEl, true);

    setTimeout(() => {
      fromEl.style.display = "none";
      setFade(fromEl, false);

      requestAnimationFrame(() => {
        setFade(toEl, false);
      });
    }, DUR);
  }

  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;

    const current = tabs.querySelector(".tabBtn.is-active")?.dataset.tab || "proyectos";
    const next = b.dataset.tab;

    if (current === next) return;

    tabs.querySelectorAll(".tabBtn").forEach((x) => x.classList.remove("is-active"));
    b.classList.add("is-active");

    show(next, true);

    window.scrollTo({
      top: tabs.getBoundingClientRect().top + window.scrollY - 76,
      behavior: "smooth",
    });
  });

  show("proyectos", false);

  window.addEventListener("resize", () => {
    const active = tabs.querySelector(".tabBtn.is-active")?.dataset.tab || "proyectos";
    show(active, false);
  });
}

// ===== Contact buttons =====
const PHONE = "3411555678";
function waLink() {
  const msg = "Hola, quiero información sobre tus sistemas (QROL).";
  return `https://wa.me/52${PHONE}?text=${encodeURIComponent(msg)}`;
}

if (btnWhats) {
  btnWhats.addEventListener("click", () => {
    window.open(waLink(), "_blank", "noopener");
  });
}
if (btnCopy) {
  btnCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PHONE);
      btnCopy.textContent = "Copiado ✅";
      setTimeout(() => (btnCopy.textContent = "Copiar número"), 1200);
    } catch {
      alert("No se pudo copiar. Copia manual: " + PHONE);
    }
  });
}

// ===== Init =====
(async function init() {
  await Promise.all([loadProjects(), loadServices()]);

  enableHeroIntro();
  enableMobileTabs();

  // After render:
  enableReveal();
  enableCardGlow();
})();