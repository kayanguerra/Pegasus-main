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
