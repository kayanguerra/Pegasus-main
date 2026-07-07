// ===== Contador de visitas GLOBAL (Firebase Realtime Database) =====
// Este contador soma visitas de TODOS os visitantes, em qualquer navegador/dispositivo,
// e atualiza em tempo real para quem estiver com o site aberto.
//
// PARA ATIVAR (passo obrigatório, só quem é dono do projeto pode fazer):
// 1. Acesse https://console.firebase.google.com , crie um projeto grátis (plano Spark,
//    sem cartão de crédito).
// 2. No menu lateral: Build > Realtime Database > Criar banco de dados (modo "bloqueado").
// 3. Na aba "Regras" do Realtime Database, cole o conteúdo do arquivo database.rules.json
//    (está junto com este site) e publique.
// 4. Em "Configurações do projeto > Geral > Seus apps", crie um "App da Web" e copie o
//    objeto de configuração (firebaseConfig).
// 5. Cole esse objeto no lugar de FIREBASE_CONFIG logo abaixo.
//
// Enquanto o passo acima não for feito, o site usa automaticamente um contador local
// (localStorage) só para não quebrar a página — ele NÃO é o contador global.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBuzE6BIjLuFoqd6LIBQQ6niGZsEYsohww",
  authDomain: "pegasus-teste-c30d5.firebaseapp.com",
  databaseURL: "https://pegasus-teste-c30d5-default-rtdb.firebaseio.com",
  projectId: "pegasus-teste-c30d5",
};

const FIREBASE_IS_CONFIGURED = FIREBASE_CONFIG.apiKey !== "COLE_AQUI";

function setupVisitorCounterLocalFallback(counterElements, scopeElements) {
  const STORAGE_KEY = "pegasusVisitCount";
  let total = 0;
  try {
    total = Number(localStorage.getItem(STORAGE_KEY)) || 0;
    total += 1;
    localStorage.setItem(STORAGE_KEY, String(total));
  } catch (error) {
    total = 1;
  }
  counterElements.forEach((element) => {
    element.textContent = total.toLocaleString("pt-BR");
  });
  scopeElements.forEach((element) => {
    element.textContent = "(neste navegador — configure o Firebase para tornar global)";
  });
}

function setupVisitorCounterFirebase(counterElements, scopeElements) {
  try {
    firebase.initializeApp(FIREBASE_CONFIG);
    const counterRef = firebase.database().ref("counters/siteVisits");

    // Evita contar de novo a cada rolagem/reload dentro da mesma aba/sessão.
    const alreadyCountedThisSession = sessionStorage.getItem("pegasusCountedSession");

    if (!alreadyCountedThisSession) {
      counterRef.transaction((current) => (current || 0) + 1);
      sessionStorage.setItem("pegasusCountedSession", "1");
    }

    // Mostra o valor em tempo real para todo mundo que estiver com o site aberto.
    counterRef.on("value", (snapshot) => {
      const total = snapshot.val() || 0;
      counterElements.forEach((element) => {
        element.textContent = Number(total).toLocaleString("pt-BR");
      });
    });

    scopeElements.forEach((element) => {
      element.textContent = "(contagem global, tempo real)";
    });
  } catch (error) {
    console.error("Falha ao conectar no Firebase, usando contador local:", error);
    setupVisitorCounterLocalFallback(counterElements, scopeElements);
  }
}

function setupVisitorCounter() {
  const counterElements = document.querySelectorAll("#visitor-count");
  const scopeElements = document.querySelectorAll("#visitor-scope");
  if (!counterElements.length) return;

  const firebaseSdkLoaded = typeof firebase !== "undefined";

  if (FIREBASE_IS_CONFIGURED && firebaseSdkLoaded) {
    setupVisitorCounterFirebase(counterElements, scopeElements);
  } else {
    setupVisitorCounterLocalFallback(counterElements, scopeElements);
  }
}

setupVisitorCounter();

const body = document.body;
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-links a");
const year = document.querySelector("#current-year");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const isOpen = body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
  }
);

revealElements.forEach((element) => revealObserver.observe(element));

const counters = document.querySelectorAll("[data-counter]");

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.counter);
      const duration = 1100;
      const start = performance.now();

      function updateCounter(currentTime) {
        const progress = Math.min((currentTime - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(target * eased);

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      }

      requestAnimationFrame(updateCounter);
      counterObserver.unobserve(element);
    });
  },
  {
    threshold: 0.6,
  }
);

counters.forEach((counter) => counterObserver.observe(counter));

window.addEventListener("scroll", () => {
  const scrollY = window.scrollY;
  document.documentElement.style.setProperty("--scroll", scrollY);
});


// ===== Adições: carrossel de equipes e efeitos GSAP =====
const cursorGlow = document.querySelector(".cursor-glow");

if (cursorGlow) {
  window.addEventListener("pointermove", (event) => {
    if (window.gsap) {
      gsap.to(cursorGlow, {
        x: event.clientX,
        y: event.clientY,
        duration: 0.45,
        ease: "power3.out",
      });
    } else {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }
  });
}

// ===== Fundo de partículas (estilo particles.js, sem dependência externa) =====
function setupParticlesBackground() {
  const canvas = document.getElementById("particles-bg");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const COLORS = ["rgba(166, 0, 255,", "rgba(255, 40, 215,", "rgba(97, 244, 255,"];
  const LINK_DISTANCE = 150;
  const MOUSE_DISTANCE = 180;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let mouse = { x: -9999, y: -9999 };
  let rafId = null;

  function particleCount() {
    const area = width * height;
    return Math.min(90, Math.max(28, Math.round(area / 16000)));
  }

  function createParticles() {
    const count = particleCount();
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.8 + 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      particle.x = Math.min(Math.max(particle.x, 0), width);
      particle.y = Math.min(Math.max(particle.y, 0), height);

      const dxMouse = particle.x - mouse.x;
      const dyMouse = particle.y - mouse.y;
      const mouseDistance = Math.hypot(dxMouse, dyMouse);
      if (mouseDistance < MOUSE_DISTANCE) {
        const force = (1 - mouseDistance / MOUSE_DISTANCE) * 0.6;
        particle.x += (dxMouse / (mouseDistance || 1)) * force;
        particle.y += (dyMouse / (mouseDistance || 1)) * force;
      }
    });

    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i];

      for (let j = i + 1; j < particles.length; j += 1) {
        const b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < LINK_DISTANCE) {
          ctx.strokeStyle = `${a.color} ${0.16 * (1 - dist / LINK_DISTANCE)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      const mouseDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (mouseDist < MOUSE_DISTANCE) {
        ctx.strokeStyle = `${a.color} ${0.28 * (1 - mouseDist / MOUSE_DISTANCE)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      ctx.fillStyle = `${a.color} 0.75)`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    step();
    rafId = requestAnimationFrame(loop);
  }

  resize();

  if (prefersReducedMotion) {
    step();
  } else {
    loop();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        loop();
      }
    });
  }

  window.addEventListener("pointermove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });

  window.addEventListener("pointerleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resize, 150);
  });
}

setupParticlesBackground();

function setupTeamCarousel() {
  const carousel = document.querySelector(".team-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = [...carousel.querySelectorAll(".team-slide")];
  const prev = carousel.querySelector(".carousel-btn.prev");
  const next = carousel.querySelector(".carousel-btn.next");
  const dots = [...carousel.querySelectorAll(".carousel-dots button")];

  let currentIndex = 0;
  let autoplay;

  function updateCarousel(index) {
    currentIndex = (index + slides.length) % slides.length;

    if (window.gsap) {
      gsap.to(track, {
        xPercent: -100 * currentIndex,
        duration: 0.85,
        ease: "power3.inOut",
      });

      gsap.fromTo(
        slides[currentIndex].querySelector(".team-slide-content"),
        { y: 34, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, delay: 0.28, ease: "power3.out" }
      );

      gsap.fromTo(
        slides[currentIndex].querySelector("img"),
        { scale: 1.08 },
        { scale: 1.03, duration: 1.1, ease: "power2.out" }
      );
    } else {
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === currentIndex));
    dots.forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === currentIndex));
  }

  function startAutoplay() {
    stopAutoplay();
    autoplay = setInterval(() => updateCarousel(currentIndex + 1), 5200);
  }

  function stopAutoplay() {
    clearInterval(autoplay);
  }

  prev?.addEventListener("click", () => {
    updateCarousel(currentIndex - 1);
    startAutoplay();
  });

  next?.addEventListener("click", () => {
    updateCarousel(currentIndex + 1);
    startAutoplay();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      updateCarousel(index);
      startAutoplay();
    });
  });

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);

  let touchStartX = 0;
  carousel.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      updateCarousel(diff > 0 ? currentIndex + 1 : currentIndex - 1);
      startAutoplay();
    }
  });

  updateCarousel(0);
  startAutoplay();
}

setupTeamCarousel();

// ===== Elenco filtrável (time + posição) =====
// Os atletas ficam direto no HTML (index.html, dentro de #elenco-grid).
// Este script só lê o que já está lá e monta os botões de filtro -- não precisa
// editar nada aqui quando adicionar, remover ou mudar um atleta.
const TEAM_LABELS = { masculino: "Masculino", feminino: "Feminino", misto: "Misto" };

// Ordem fixa das abas de posição -- sempre igual, não importa a ordem no HTML.
const POSITION_ORDER = ["levantador", "ponteiro", "oposto", "central", "libero"];

function setupElenco() {
  const teamTabsEl = document.getElementById("team-tabs");
  const positionTabsEl = document.getElementById("position-tabs");
  const statusEl = document.getElementById("elenco-status");
  const cards = Array.from(document.querySelectorAll("#elenco-grid .player-card"));

  if (!teamTabsEl || !positionTabsEl || !statusEl || !cards.length) return;

  let currentTeam = cards[0].dataset.team;
  let currentPosition = "todos";

  function cardsOfTeam(team) {
    return cards.filter((card) => card.dataset.team === team);
  }

  function renderTeamTabs() {
    const teams = [...new Set(cards.map((card) => card.dataset.team))];
    teamTabsEl.innerHTML = teams
      .map((team) => {
        const count = cardsOfTeam(team).length;
        const active = team === currentTeam ? "is-active" : "";
        const label = TEAM_LABELS[team] || team;
        return `<button type="button" class="tab-btn ${active}" data-team="${team}" role="tab" aria-selected="${team === currentTeam}">${label} (${count})</button>`;
      })
      .join("");
  }

  function renderPositionTabs() {
    const teamCards = cardsOfTeam(currentTeam);
    const positionsPresent = POSITION_ORDER.filter((position) =>
      teamCards.some((card) => card.dataset.position === position)
    );

    let html = `<button type="button" class="tab-btn ${currentPosition === "todos" ? "is-active" : ""}" data-position="todos" role="tab" aria-selected="${currentPosition === "todos"}">Todos (${teamCards.length})</button>`;

    positionsPresent.forEach((position) => {
      const matching = teamCards.filter((card) => card.dataset.position === position);
      const labelEl = matching[0].querySelector(".player-position");
      const label = labelEl ? labelEl.textContent : position;
      const active = currentPosition === position ? "is-active" : "";
      html += `<button type="button" class="tab-btn ${active}" data-position="${position}" role="tab" aria-selected="${currentPosition === position}">${label} (${matching.length})</button>`;
    });

    positionTabsEl.innerHTML = html;
  }

  function applyFilter() {
    let visibleCount = 0;
    cards.forEach((card) => {
      const matchesTeam = card.dataset.team === currentTeam;
      const matchesPosition = currentPosition === "todos" || card.dataset.position === currentPosition;
      const show = matchesTeam && matchesPosition;
      card.style.display = show ? "" : "none";
      if (show) visibleCount += 1;
    });

    const teamLabel = TEAM_LABELS[currentTeam] || currentTeam;
    statusEl.innerHTML = `Mostrando <strong>${visibleCount}</strong> atleta${visibleCount === 1 ? "" : "s"} do time <strong>${teamLabel}</strong>`;
  }

  teamTabsEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-team]");
    if (!button) return;
    currentTeam = button.dataset.team;
    currentPosition = "todos";
    renderTeamTabs();
    renderPositionTabs();
    applyFilter();
  });

  positionTabsEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-position]");
    if (!button) return;
    currentPosition = button.dataset.position;
    renderPositionTabs();
    applyFilter();
  });

  renderTeamTabs();
  renderPositionTabs();
  applyFilter();
}

setupElenco();

function setupGsapEffects() {
  if (!window.gsap) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".site-header", {
    y: -30,
    opacity: 0,
    duration: 0.8,
    ease: "power3.out",
  });

  gsap.from(".hero-content .eyebrow, .hero-content h1, .hero-content p, .hero-actions, .hero-stats", {
    y: 38,
    opacity: 0,
    duration: 0.85,
    stagger: 0.12,
    ease: "power3.out",
  });

  gsap.to(".gsap-float-target", {
    y: -18,
    rotate: 1.5,
    duration: 2.2,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.utils.toArray(".feature-card, .match-card, .bento-card, .season-card, .honor-card, .podium-item, .campaign-board").forEach((card) => {
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: "top 86%",
      },
      y: 42,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
    });
  });

  gsap.utils.toArray(".team-slide-content h3").forEach((title) => {
    gsap.from(title, {
      scrollTrigger: {
        trigger: title,
        start: "top 82%",
      },
      letterSpacing: "0.18em",
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
    });
  });

  gsap.utils.toArray(".timeline-item").forEach((item, index) => {
    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: "top 86%",
      },
      x: index % 2 === 0 ? -40 : 40,
      opacity: 0,
      duration: 0.75,
      ease: "power3.out",
    });
  });

  const titlesHeroImage = document.querySelector(".titles-hero-image");
  if (titlesHeroImage) {
    gsap.to(titlesHeroImage, {
      scrollTrigger: {
        trigger: ".titles-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
      rotateY: -8,
      y: 60,
      ease: "none",
    });
  }
}

setupGsapEffects();
