// ===== Conteúdo do site =====
// Funções que transformam os arquivos content/*.json (editados pelo Pages CMS)
// em HTML. Não mexem na página diretamente: só devolvem texto HTML, quem coloca
// na página é o main.js. Funciona no navegador (window.PegasusContent) e no
// Node (para os testes em tests/content.test.js).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PegasusContent = api;
})(typeof self !== "undefined" ? self : this, function () {
  const TEAM_LABELS = { masculino: "Masculino", feminino: "Feminino" };

  const POSITION_LABELS = {
    masculino: { levantador: "Levantador", ponteiro: "Ponteiro", oposto: "Oposto", central: "Central", libero: "Líbero" },
    feminino: { levantador: "Levantadora", ponteiro: "Ponteira", oposto: "Oposta", central: "Central", libero: "Líbero" },
  };

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  // Tudo que vem do painel passa por aqui antes de virar HTML.
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
  }

  // O Pages CMS salva imagens como "/assets/uploads/foto.webp". Num site em
  // subpasta (usuario.github.io/repo/) a barra inicial quebraria o caminho.
  function assetUrl(path) {
    if (!path) return "";
    const value = String(path).trim();
    if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
    return value.replace(/^\/+/, "");
  }

  // Links digitados no painel: só endereços web, e-mail, telefone ou âncora.
  // Sem protocolo ("instagram.com/x") vira https. Qualquer outra coisa (ex.: javascript:) é descartada.
  function safeUrl(url) {
    if (!url) return "";
    const value = String(url).trim();
    if (!value) return "";
    if (value.startsWith("#")) return value;
    if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return "";
    return "https://" + value.replace(/^\/+/, "");
  }

  function positionLabel(posicao, time) {
    const labels = POSITION_LABELS[time] || POSITION_LABELS.masculino;
    return labels[posicao] || escapeHtml(posicao);
  }

  // ----- Elenco -----
  function renderAthleteCard(atleta) {
    const a = atleta || {};
    const nome = escapeHtml(a.nome);
    const numero = escapeHtml(a.numero);
    const foto = assetUrl(a.foto);
    const img = foto
      ? `<img src="${escapeHtml(foto)}" alt="Foto de ${nome}" loading="lazy" decoding="async" onerror="this.remove()">`
      : "";
    const numeroTag = numero ? `<span class="player-number">#${numero}</span>` : "";
    const altura = a.altura ? `<p class="player-height">📏 ${escapeHtml(a.altura)}</p>` : "";

    return `<article class="player-card" data-team="${escapeHtml(a.time)}" data-position="${escapeHtml(a.posicao)}">
  <div class="player-photo">
    ${img}
    <span class="player-bignum" aria-hidden="true">${numero}</span>
    ${numeroTag}
  </div>
  <div class="player-info">
    <h3>${nome}</h3>
    <span class="player-position">${positionLabel(a.posicao, a.time)}</span>
    ${altura}
  </div>
</article>`;
  }

  // ----- Próximos jogos -----
  function renderMatches(jogos) {
    const lista = Array.isArray(jogos) ? jogos : [];
    if (!lista.length) return `<p class="content-empty">Nenhum jogo marcado no momento.</p>`;

    return lista
      .map((jogo) => {
        const j = jogo || {};
        const url = safeUrl(j.link);
        const link = url ? escapeHtml(url) : "#contato";
        const externo = url && !url.startsWith("#") ? ` target="_blank" rel="noopener"` : "";
        return `<article class="match-card">
  <span class="match-date">${escapeHtml(j.quando)}</span>
  <div>
    <h3>Pegasus VC <span>vs</span> ${escapeHtml(j.adversario)}</h3>
    <p>${escapeHtml(j.local)}</p>
  </div>
  <a href="${link}"${externo}>Confirmar presença</a>
</article>`;
      })
      .join("");
  }

  // ----- MVP da rodada -----
  function renderMvp(mvp) {
    const m = mvp || {};
    const foto = assetUrl(m.foto);
    const photo = foto
      ? `<img src="${escapeHtml(foto)}" alt="Foto de ${escapeHtml(m.nome)}" loading="lazy" decoding="async" onerror="this.remove()">`
      : `<span class="mvp-icon" aria-hidden="true">👤</span>`;
    const time = TEAM_LABELS[m.time] ? ` • Time ${TEAM_LABELS[m.time]}` : "";
    const stats = Array.isArray(m.estatisticas) && m.estatisticas.length
      ? `<ul class="mvp-stats">${m.estatisticas
          .map((s) => `<li><strong>${escapeHtml(s && s.valor)}</strong><span>${escapeHtml(s && s.rotulo)}</span></li>`)
          .join("")}</ul>`
      : "";
    const nota = m.nota !== undefined && m.nota !== null && m.nota !== ""
      ? `<div class="mvp-score"><strong>${escapeHtml(m.nota)}</strong><span>Nota da partida</span></div>`
      : "";

    return `<div class="mvp-photo">${photo}</div>
<div class="mvp-info">
  <span class="eyebrow">Destaque da rodada</span>
  <h2>${escapeHtml(m.nome)}</h2>
  <p class="mvp-role">${m.posicao ? positionLabel(m.posicao, m.time) : ""}${time}</p>
  ${stats}
</div>
${nota}`;
  }

  // ----- Patrocinadores -----
  const SPONSOR_LEVELS = ["master", "ouro", "apoio"];

  function groupSponsors(list) {
    const groups = { master: [], ouro: [], apoio: [] };
    (Array.isArray(list) ? list : []).forEach((sponsor) => {
      if (!sponsor) return;
      const level = SPONSOR_LEVELS.includes(sponsor.nivel) ? sponsor.nivel : "apoio";
      groups[level].push(sponsor);
    });
    return groups;
  }

  function renderSponsorLogo(sponsor) {
    const nome = escapeHtml(sponsor.nome);
    const logo = assetUrl(sponsor.logo);
    const inner = logo
      ? `<img src="${escapeHtml(logo)}" alt="${nome}" loading="lazy" decoding="async">`
      : `<span class="sponsor-name">${nome}</span>`;
    const link = safeUrl(sponsor.link);
    if (link) {
      return `<a class="sponsor-logo" href="${escapeHtml(link)}" target="_blank" rel="noopener" title="${nome}">${inner}</a>`;
    }
    return `<div class="sponsor-logo" title="${nome}">${inner}</div>`;
  }

  function renderSponsors(list) {
    const groups = groupSponsors(list);
    const total = groups.master.length + groups.ouro.length + groups.apoio.length;
    if (!total) return `<p class="content-empty sponsors-empty">Seja o primeiro patrocinador do Pegasus.</p>`;

    return SPONSOR_LEVELS.filter((level) => groups[level].length)
      .map((level) => `<div class="sponsor-tier sponsor-${level}">${groups[level].map(renderSponsorLogo).join("")}</div>`)
      .join("");
  }

  // ----- Títulos (um bloco por time: masculino / feminino) -----
  function toCount(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
  }

  function renderTitleStats(team) {
    const s = (team && team.estatisticas) || {};
    const item = (value, label) => `<article><strong data-counter="${toCount(value)}">0</strong><span>${label}</span></article>`;
    return item(s.titulos, "Títulos conquistados") + item(s.vices, "Vice-campeonatos") + item(s.premios, "Premiações individuais");
  }

  function renderTitleHighlight(team) {
    const d = team && team.destaque;
    if (!d || !d.competicao) return `<p class="content-empty">Nenhum título destaque cadastrado ainda.</p>`;

    const score = d.placar
      ? `<div class="final-score">
      <div><span>Final</span><strong>Pegasus VC</strong></div>
      <div class="score-number">${escapeHtml(d.placar)}</div>
      <div><span>Adversário</span><strong>${escapeHtml(d.adversario)}</strong></div>
    </div>`
      : "";

    return `<div class="champion-copy">
    <span class="eyebrow">${escapeHtml(d.rotulo || "Título destaque")}</span>
    <h2>${escapeHtml(d.competicao)}</h2>
    ${d.descricao ? `<p>${escapeHtml(d.descricao)}</p>` : ""}
    ${score}
  </div>
  <div class="champion-trophy">
    <div class="trophy-glow">🏆</div>
    <span>Campeão geral</span>
    <strong>${escapeHtml(d.ano)}</strong>
  </div>`;
  }

  function renderTrophies(team) {
    const list = team && Array.isArray(team.conquistas) ? team.conquistas : [];
    if (!list.length) return `<p class="content-empty">Nenhuma conquista cadastrada ainda.</p>`;
    return list
      .map((c) => `<article class="trophy-card reveal">
  <div class="trophy-icon">${escapeHtml((c && c.icone) || "🏆")}</div>
  <span>${escapeHtml(c && c.rotulo)}</span>
  <h3>${escapeHtml(c && c.nome)}</h3>
  <p>${escapeHtml(c && c.descricao)}</p>
</article>`)
      .join("");
  }

  function renderHonors(team) {
    const list = team && Array.isArray(team.premiacoes) ? team.premiacoes : [];
    if (!list.length) return `<p class="content-empty">Nenhuma premiação individual cadastrada ainda.</p>`;
    return list
      .map((h) => `<article class="honor-card reveal">
  <span>${escapeHtml(h && h.premio)}</span>
  <h3>${escapeHtml(h && h.atleta)}</h3>
  <p>${escapeHtml(h && h.descricao)}</p>
</article>`)
      .join("");
  }

  return {
    TEAM_LABELS, escapeHtml, assetUrl, safeUrl, positionLabel,
    renderAthleteCard, renderMatches, renderMvp, groupSponsors, renderSponsors,
    renderTitleStats, renderTitleHighlight, renderTrophies, renderHonors,
  };
});
