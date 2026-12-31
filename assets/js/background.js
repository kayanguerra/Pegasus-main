// ===== Fundo animado: partículas de luz subindo =====
// Desenha em <canvas class="particles">. Menos partículas no celular, pausa com a aba
// em segundo plano e não roda para quem ativou "reduzir movimento" no aparelho.
(function () {
  const COLORS = ["#a600ff", "#ff28d7", "#61f4ff"];

  function start() {
    const canvas = document.querySelector("canvas.particles");
    if (!canvas || !canvas.getContext) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.style.display = "none";
      return;
    }

    const ctx = canvas.getContext("2d");
    const debug = /[?&]debug\b/.test(location.search);
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = null;

    function count() {
      return window.matchMedia("(min-width: 761px)").matches ? 60 : 25;
    }

    function makeParticle(anywhere) {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 10,
        r: 0.6 + Math.random() * 1.4,
        speed: 0.15 + Math.random() * 0.35,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.005 + Math.random() * 0.01,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 0.35 + Math.random() * 0.5,
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = count();
      while (particles.length < target) particles.push(makeParticle(true));
      particles.length = target;
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speed;
        p.sway += p.swaySpeed;
        const x = p.x + Math.sin(p.sway) * 12;
        if (p.y < -10) Object.assign(p, makeParticle(false));

        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (debug) window.__particlesFrames = (window.__particlesFrames || 0) + 1;
      frame = requestAnimationFrame(draw);
    }

    function play() {
      if (frame === null && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function pause() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

    resize();
    play();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
