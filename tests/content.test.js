// Testes das funções que transformam os arquivos de content/*.json em HTML.
// Rodar: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../assets/js/content.js");

test("escapeHtml escapa caracteres especiais", () => {
  assert.equal(C.escapeHtml('<b>"A&B"</b> \'x\''), "&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt; &#39;x&#39;");
});

test("escapeHtml trata vazio e números", () => {
  assert.equal(C.escapeHtml(undefined), "");
  assert.equal(C.escapeHtml(null), "");
  assert.equal(C.escapeHtml(7), "7");
});

test("assetUrl remove a barra inicial (site em subpasta do GitHub Pages)", () => {
  assert.equal(C.assetUrl("/assets/uploads/a.webp"), "assets/uploads/a.webp");
  assert.equal(C.assetUrl("assets/img/x.webp"), "assets/img/x.webp");
  assert.equal(C.assetUrl("https://x.com/a.png"), "https://x.com/a.png");
  assert.equal(C.assetUrl(""), "");
  assert.equal(C.assetUrl(undefined), "");
});

test("positionLabel usa o gênero do time", () => {
  assert.equal(C.positionLabel("levantador", "feminino"), "Levantadora");
  assert.equal(C.positionLabel("oposto", "masculino"), "Oposto");
  assert.equal(C.positionLabel("libero", "feminino"), "Líbero");
  assert.equal(C.positionLabel("ponteiro", "feminino"), "Ponteira");
});

// ----- Etapa 2: cards de atleta -----
const ANA = { nome: "Ana <b>", numero: 4, time: "feminino", posicao: "ponteiro", altura: "1,78 m", foto: "/assets/uploads/ana.webp" };

test("renderAthleteCard monta o card com filtros, texto escapado e foto", () => {
  const html = C.renderAthleteCard(ANA);
  assert.match(html, /data-team="feminino"/);
  assert.match(html, /data-position="ponteiro"/);
  assert.match(html, /Ana &lt;b&gt;/);
  assert.match(html, /Ponteira/);
  assert.match(html, /src="assets\/uploads\/ana\.webp"/);
  assert.match(html, /class="player-bignum"[^>]*>4</);
  assert.match(html, /1,78 m/);
});

test("renderAthleteCard sem foto e sem altura não quebra", () => {
  const html = C.renderAthleteCard({ nome: "Bia", numero: 9, time: "feminino", posicao: "levantador" });
  assert.doesNotMatch(html, /<img/);
  assert.doesNotMatch(html, /player-height/);
  assert.doesNotMatch(html, /undefined/);
});

// ----- Etapa 3: jogos e MVP -----
test("renderMatches sem jogos mostra aviso", () => {
  assert.match(C.renderMatches([]), /Nenhum jogo marcado no momento/);
  assert.match(C.renderMatches(undefined), /Nenhum jogo marcado no momento/);
});

test("renderMatches monta o jogo e usa #contato quando não há link", () => {
  const html = C.renderMatches([{ quando: "Sáb • 18:00", adversario: "Thunder & Six", local: "Ginásio" }]);
  assert.match(html, /class="match-card"/);
  assert.match(html, /Pegasus VC <span>vs<\/span> Thunder &amp; Six/);
  assert.match(html, /href="#contato"[^>]*>Confirmar presença/);
});

test("renderMatches usa o link do jogo quando existe", () => {
  const html = C.renderMatches([{ quando: "Dom", adversario: "X", local: "Y", link: "https://maps.app/x" }]);
  assert.match(html, /href="https:\/\/maps\.app\/x"/);
});

test("renderMvp sem foto usa o ícone e monta a função", () => {
  const html = C.renderMvp({ nome: "Fulano", posicao: "ponteiro", time: "masculino", nota: 9.8, estatisticas: [{ rotulo: "Pontos", valor: 18 }] });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /class="mvp-icon"/);
  assert.match(html, /Ponteiro • Time Masculino/);
  assert.match(html, /<strong>18<\/strong><span>Pontos<\/span>/);
  assert.match(html, /<strong>9\.8<\/strong>/);
});

test("renderMvp sem estatísticas não cria a lista", () => {
  const html = C.renderMvp({ nome: "Fulano", posicao: "libero", time: "feminino", nota: 9 });
  assert.doesNotMatch(html, /<ul/);
  assert.match(html, /Líbero • Time Feminino/);
  assert.doesNotMatch(html, /undefined/);
});
