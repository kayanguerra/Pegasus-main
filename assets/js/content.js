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

  return { TEAM_LABELS, escapeHtml, assetUrl, positionLabel, renderAthleteCard };
});
