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

// O SDK do Firebase (~200 KB) só é baixado quando o FIREBASE_CONFIG estiver preenchido.
// Assim o celular não carrega um script que não seria usado.
const FIREBASE_SDK_VERSION = "12.15.0";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function setupVisitorCounter() {
  const counterElements = document.querySelectorAll("#visitor-count");
  const scopeElements = document.querySelectorAll("#visitor-scope");
  if (!counterElements.length) return;

  if (!FIREBASE_IS_CONFIGURED) {
    setupVisitorCounterLocalFallback(counterElements, scopeElements);
    return;
  }

  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
  Promise.all([loadScript(`${base}/firebase-app-compat.js`), loadScript(`${base}/firebase-database-compat.js`)])
    .then(() => setupVisitorCounterFirebase(counterElements, scopeElements))
    .catch(() => setupVisitorCounterLocalFallback(counterElements, scopeElements));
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

function closeMenu() {
  body.classList.remove("menu-open");
  menuToggle?.setAttribute("aria-expanded", "false");
}

navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && body.classList.contains("menu-open")) {
    closeMenu();
    menuToggle?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (body.classList.contains("menu-open") && !event.target.closest(".navbar")) {
    closeMenu();
  }
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Conteúdo vindo de content/*.json (editado pelo Pages CMS) =====
function loadContent(name) {
  return fetch(`content/${name}.json`, { cache: "no-cache" }).then((response) => {
    if (!response.ok) throw new Error(`content/${name}.json: HTTP ${response.status}`);
    return response.json();
  });
}

function showContentError(container, message) {
  if (!container) return;
  container.innerHTML = `<p class="content-error">${message}</p>`;
  console.error(message);
}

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

// Liga as animações de entrada e os contadores em tudo que existe dentro de "root".
// Chamado no carregamento e de novo sempre que uma seção é montada a partir do JSON.
function onContentReady(root) {
  const scope = root || document;
  scope.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => revealObserver.observe(element));
  scope.querySelectorAll("[data-counter]").forEach((counter) => counterObserver.observe(counter));
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}

onContentReady(document);



// ===== Adições: carrossel de equipes e efeitos GSAP =====
const cursorGlow = document.querySelector(".cursor-glow");

if (cursorGlow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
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

  let carouselVisible = true;

  function startAutoplay() {
    stopAutoplay();
    if (prefersReducedMotion || !carouselVisible || document.hidden) return;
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

  // Pausa quando o carrossel sai da tela ou a aba fica em segundo plano (economiza bateria no celular)
  new IntersectionObserver(([entry]) => {
    carouselVisible = entry.isIntersecting;
    carouselVisible ? startAutoplay() : stopAutoplay();
  }).observe(carousel);

  document.addEventListener("visibilitychange", () => {
    document.hidden ? stopAutoplay() : startAutoplay();
  });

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
  }, { passive: true });

  updateCarousel(0);
  startAutoplay();
}

setupTeamCarousel();

// ===== Elenco filtrável (time + posição) =====
// Os atletas vêm de content/atletas.json. initElenco() monta os cards e depois
// setupElenco() lê os cards da página e monta os botões de filtro.
const TEAM_LABELS = window.PegasusContent ? window.PegasusContent.TEAM_LABELS : { masculino: "Masculino", feminino: "Feminino" };

// Ordem fixa das abas de posição -- sempre igual, não importa a ordem no HTML.
const POSITION_ORDER = ["levantador", "ponteiro", "oposto", "central", "libero"];

// Escapa texto antes de montar HTML (os dados vêm do painel / JSON).
function esc(value) {
  return window.PegasusContent ? window.PegasusContent.escapeHtml(value) : String(value ?? "").replace(/[&<>"']/g, "");
}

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
        return `<button type="button" class="tab-btn ${active}" data-team="${esc(team)}" role="tab" aria-selected="${team === currentTeam}">${esc(label)} (${count})</button>`;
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
      html += `<button type="button" class="tab-btn ${active}" data-position="${esc(position)}" role="tab" aria-selected="${currentPosition === position}">${esc(label)} (${matching.length})</button>`;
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
    statusEl.innerHTML = `Mostrando <strong>${visibleCount}</strong> atleta${visibleCount === 1 ? "" : "s"} do time <strong>${esc(teamLabel)}</strong>`;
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

function initElenco() {
  const grid = document.getElementById("elenco-grid");
  if (!grid || !window.PegasusContent) return;

  loadContent("atletas")
    .then((data) => {
      const atletas = Array.isArray(data.atletas) ? data.atletas : [];
      if (!atletas.length) {
        grid.innerHTML = `<p class="content-empty">O elenco ainda não foi cadastrado.</p>`;
        return;
      }
      grid.innerHTML = atletas.map(window.PegasusContent.renderAthleteCard).join("");
      setupElenco();
      onContentReady(grid);
    })
    .catch(() => showContentError(grid, "Não foi possível carregar o elenco agora."));
}

initElenco();

// ===== Próximos jogos e MVP (content/jogos.json, content/mvp.json) =====
function initGamesAndMvp() {
  if (!window.PegasusContent) return;
  const matchList = document.getElementById("match-list");
  const mvpCard = document.getElementById("mvp-card");

  if (matchList) {
    loadContent("jogos")
      .then((data) => {
        matchList.innerHTML = window.PegasusContent.renderMatches(data.jogos);
      })
      .catch(() => showContentError(matchList, "Não foi possível carregar os próximos jogos agora."));
  }

  if (mvpCard) {
    loadContent("mvp")
      .then((data) => {
        mvpCard.innerHTML = window.PegasusContent.renderMvp(data);
      })
      .catch(() => showContentError(mvpCard, "Não foi possível carregar o MVP da rodada agora."));
  }
}

initGamesAndMvp();

// ===== Patrocinadores e links de contato (content/patrocinadores.json, content/site.json) =====
function initSponsors() {
  const list = document.getElementById("sponsors-list");
  if (!list || !window.PegasusContent) return;

  loadContent("patrocinadores")
    .then((data) => {
      list.innerHTML = window.PegasusContent.renderSponsors(data.patrocinadores);
    })
    .catch(() => showContentError(list, "Não foi possível carregar os patrocinadores agora."));
}

function applySiteLinks() {
  const links = document.querySelectorAll("[data-site-link]");
  if (!links.length || !window.PegasusContent) return;

  loadContent("site")
    .then((site) => {
      links.forEach((link) => {
        const url = window.PegasusContent.safeUrl(site[link.dataset.siteLink]);
        if (url) link.href = url;
      });
    })
    .catch(() => {
      // Sem site.json os botões continuam com os links escritos no HTML.
    });
}

initSponsors();
applySiteLinks();

// ===== Página de títulos: abas Masculino | Feminino (content/titulos.json) =====
function initTitles() {
  const tabs = document.getElementById("titles-tabs");
  if (!tabs || !window.PegasusContent) return;

  const C = window.PegasusContent;
  const targets = {
    stats: document.getElementById("title-stats"),
    highlight: document.getElementById("title-highlight"),
    trophies: document.getElementById("trophy-grid"),
    honors: document.getElementById("honors-grid"),
  };
  const intro = document.getElementById("titles-intro");
  const teams = ["masculino", "feminino"];

  function teamFromHash() {
    const hash = location.hash.replace("#", "");
    return teams.includes(hash) ? hash : "masculino";
  }

  loadContent("titulos")
    .then((data) => {
      if (intro && data.intro) intro.textContent = data.intro;

      function render(team, updateHash) {
        const teamData = data[team] || {};
        targets.stats.innerHTML = C.renderTitleStats(teamData);
        targets.highlight.innerHTML = C.renderTitleHighlight(teamData);
        targets.trophies.innerHTML = C.renderTrophies(teamData);
        targets.honors.innerHTML = C.renderHonors(teamData);

        tabs.querySelectorAll("[data-team]").forEach((button) => {
          const active = button.dataset.team === team;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-selected", String(active));
        });

        if (updateHash) history.replaceState(null, "", `#${team}`);
        Object.values(targets).forEach((target) => onContentReady(target));
      }

      tabs.addEventListener("click", (event) => {
        const button = event.target.closest("[data-team]");
        if (button) render(button.dataset.team, true);
      });

      window.addEventListener("hashchange", () => render(teamFromHash(), false));
      render(teamFromHash(), false);
    })
    .catch(() => showContentError(targets.stats, "Não foi possível carregar os títulos agora."));
}

initTitles();

function setupGsapEffects() {
  if (!window.gsap || prefersReducedMotion) return;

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

  // Elementos com a classe .reveal já aparecem pelo IntersectionObserver. Se o GSAP também
  // animasse eles, ele "animaria até opacity 0" e o card nunca apareceria (era o que acontecia
  // com os cards de destaque da home e com os troféus/honrarias da página de títulos).
  gsap.utils.toArray(".feature-card, .match-card, .trophy-card, .season-card, .honor-card, .campaign-board, .champion-highlight")
    .filter((card) => !card.classList.contains("reveal"))
    .forEach((card) => {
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
