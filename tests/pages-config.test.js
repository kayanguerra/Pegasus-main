// Confere se o .pages.yml (painel do Pages CMS) descreve exatamente os campos
// que existem em content/*.json. Se um nome divergir, o painel salvaria dados
// que o site não lê. Rodar: node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const configPath = path.join(root, ".pages.yml");

// Lê o .pages.yml no formato usado neste projeto (indentação de 2 espaços):
// itens de content em 2 espaços, campos de topo em 6, subcampos em 10, sub-subcampos em 14.
function parseConfig(text) {
  const entries = [];
  let entry = null;
  let field = null;
  let sub = null;
  for (const line of text.split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^  - name: (\S+)/))) { entry = { name: m[1], fields: {} }; entries.push(entry); field = null; sub = null; continue; }
    if (!entry) continue;
    if ((m = line.match(/^    path: (\S+)/))) { entry.path = m[1]; continue; }
    if ((m = line.match(/^      - name: (\S+)/))) { field = entry.fields[m[1]] = {}; sub = null; continue; }
    if (field && (m = line.match(/^          - name: (\S+)/))) { sub = field[m[1]] = {}; continue; }
    if (sub && (m = line.match(/^              - name: (\S+)/))) { sub[m[1]] = {}; continue; }
  }
  return entries;
}

function keysOf(value) {
  if (Array.isArray(value)) value = value[0];
  return value && typeof value === "object" ? Object.keys(value).sort() : [];
}

test(".pages.yml existe e tem media em assets/uploads", () => {
  assert.ok(fs.existsSync(configPath), ".pages.yml não encontrado");
  const text = fs.readFileSync(configPath, "utf8");
  assert.match(text, /^media:\n  input: assets\/uploads\n  output: \/assets\/uploads/m);
});

test("todo arquivo content/*.json está no painel com os mesmos campos", () => {
  const entries = parseConfig(fs.readFileSync(configPath, "utf8"));
  const files = fs.readdirSync(path.join(root, "content")).filter((f) => f.endsWith(".json"));
  assert.equal(entries.length, files.length, "quantidade de itens no painel ≠ arquivos em content/");

  for (const file of files) {
    const entry = entries.find((e) => e.path === `content/${file}`);
    assert.ok(entry, `content/${file} não aparece no .pages.yml`);
    const data = JSON.parse(fs.readFileSync(path.join(root, "content", file), "utf8"));

    assert.deepEqual(Object.keys(entry.fields).sort(), Object.keys(data).sort(), `campos de topo de ${file}`);
    for (const [name, subfields] of Object.entries(entry.fields)) {
      const dataKeys = keysOf(data[name]);
      if (!Object.keys(subfields).length) continue;
      if (Array.isArray(data[name]) && !data[name].length) continue; // lista vazia: nada para comparar
      assert.deepEqual(Object.keys(subfields).sort(), dataKeys, `subcampos de ${file} → ${name}`);
      for (const [subName, subsub] of Object.entries(subfields)) {
        if (!Object.keys(subsub).length) continue;
        const item = Array.isArray(data[name]) ? data[name][0] : data[name];
        assert.deepEqual(Object.keys(subsub).sort(), keysOf(item[subName]), `subcampos de ${file} → ${name} → ${subName}`);
      }
    }
  }
});
