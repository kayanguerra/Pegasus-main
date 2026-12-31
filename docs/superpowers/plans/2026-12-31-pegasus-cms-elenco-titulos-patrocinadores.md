# Pegasus VC — Conteúdo editável, elenco, títulos, patrocinadores e fundo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move all changing content into `content/*.json` editable by Pages CMS, remove the mixed team, restyle athlete cards, add sponsors, split the titles page by team, organize the home and add an aurora + particles background — without changing the approved desktop look elsewhere.

**Architecture:** Pure render helpers in `assets/js/content.js` (UMD: global `PegasusContent` in the browser, `module.exports` in Node for tests) turn JSON into HTML strings. `assets/js/main.js` fetches the JSON, injects the HTML, then wires existing behaviour (filters, carousel, reveal, GSAP). `assets/js/background.js` owns the particles canvas. No build step.

**Tech Stack:** HTML, CSS, vanilla JS, GSAP 3.13 (CDN, already used), Pages CMS (`.pages.yml`), Node 24 built-in `node:test` for unit tests (dev only, no dependencies), Playwright from the session scratchpad for visual checks.

**Spec:** `docs/superpowers/specs/2026-12-31-pegasus-cms-elenco-titulos-patrocinadores-design.md`

## Global Constraints

- Plain HTML/CSS/JS; no npm dependencies, no build; must work on GitHub Pages under a subpath (`user.github.io/repo/`).
- Mobile first; breakpoints `min-width` 521 / 761 / 981 / 1081 / 1181px.
- Keep identity: colors `--purple #a600ff`, `--pink #ff28d7`, `--cyan #61f4ff`, fonts Anton + Inter, existing GSAP/glow/orbs.
- Respect `prefers-reduced-motion: reduce` (no particles, no aurora motion).
- Teams are only `masculino` and `feminino` everywhere. No "misto".
- Positions (stored values): `levantador`, `ponteiro`, `oposto`, `central`, `libero`.
- Sponsor levels: `master`, `ouro`, `apoio`.
- Uploads folder: `assets/uploads`.
- Do not invent real data; keep existing example data, flagged as example where it is fictional.
- All user-facing copy in Portuguese (pt-BR).
- Commit after each task (repo created in Task 1).

## Review Focus

1. Image paths from Pages CMS start with `/` (`/assets/uploads/x.webp`); on a subpath host that breaks. `assetUrl()` must strip one leading `/` and leave `http(s)://` untouched. (Task 1 test)
2. Text typed in the panel with `<`, `>`, `&`, `"` or `'` must render as text, never HTML. (Task 1 test, used by every renderer)
3. Optional fields missing (no photo, no link, no height, empty stats) must not print `undefined` or a broken `<img>`. (Tasks 2, 3, 4, 5 tests)
4. Empty lists (no sponsors, no games, a team with zero titles) show a friendly empty state instead of a blank or broken section. (Tasks 3, 4, 5 tests)
5. JSON fetch fails (opened via `file://`, 404, invalid JSON): the affected section shows a message, the rest of the page keeps working. (Task 2 implementation, Task 9 check)

---

### Task 1: Repo, test harness and core helpers

**Files:**
- Create: `.gitignore`, `tests/serve.mjs`, `assets/js/content.js`, `tests/content.test.js`

**Interfaces:**
- Produces (in `PegasusContent` / `module.exports`):
  - `escapeHtml(value: any): string` — `null`/`undefined` → `""`; escapes `& < > " '`.
  - `assetUrl(path: string): string` — `""` for empty; keeps `http://`, `https://`, `data:`; strips leading `/`s.
  - `positionLabel(posicao: string, time: string): string` — feminino: Levantadora, Ponteira, Oposta, Central, Líbero; masculino: Levantador, Ponteiro, Oposto, Central, Líbero; unknown → `escapeHtml(posicao)`.
  - `TEAM_LABELS = { masculino: "Masculino", feminino: "Feminino" }`
- `tests/serve.mjs`: `node tests/serve.mjs [port=5500]` serves the project root statically (Node `http` + `fs`, correct MIME for html/css/js/json/webp/png/jpg/svg), for Playwright checks and for the user to test locally.

- [ ] **Step 1:** `git init`, `.gitignore` with `assets/video/`, `node_modules/`, `*.log`. First commit of the current site as-is (`chore: estado inicial do site`).
- [ ] **Step 2: Write failing tests** in `tests/content.test.js` (`node:test` + `node:assert/strict`, `require("../assets/js/content.js")`):
  - `escapeHtml('<b>"A&B"</b> \'x\'')` → `'&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt; &#39;x&#39;'`; `escapeHtml(undefined)` → `''`; `escapeHtml(7)` → `'7'`.
  - `assetUrl('/assets/uploads/a.webp')` → `'assets/uploads/a.webp'`; `assetUrl('assets/img/x.webp')` unchanged; `assetUrl('https://x.com/a.png')` unchanged; `assetUrl('')` → `''`.
  - `positionLabel('levantador','feminino')` → `'Levantadora'`; `('oposto','masculino')` → `'Oposto'`; `('libero','feminino')` → `'Líbero'`.
- [ ] **Step 3:** Run `node --test tests/` → FAIL (module not found).
- [ ] **Step 4:** Implement `assets/js/content.js` as UMD: `(function (root, factory) { const api = factory(); if (typeof module === "object" && module.exports) module.exports = api; else root.PegasusContent = api; })(typeof self !== "undefined" ? self : this, function () { ... })`.
- [ ] **Step 5:** Run `node --test tests/` → PASS. Write `tests/serve.mjs`; `node tests/serve.mjs` then open `http://localhost:5500/` → home loads.
- [ ] **Step 6:** Commit `feat: helpers de conteúdo e servidor local de teste`.

### Task 2: Elenco from JSON, new athlete cards, mixed team removed

**Files:**
- Create: `content/atletas.json`
- Modify: `assets/js/content.js`, `tests/content.test.js`, `assets/js/main.js` (loader + `setupElenco`), `index.html` (elenco grid emptied; carousel misto slide + 3rd dot removed; script tag for `content.js` before `main.js`), `assets/css/style.css` (player card block)

**Interfaces:**
- Consumes: Task 1 helpers.
- Produces:
  - JSON shape: `{ "atletas": [ { "nome": str, "numero": number, "time": "masculino"|"feminino", "posicao": str, "altura": str, "foto": str } ] }`
  - `renderAthleteCard(a): string` → `<article class="player-card" data-team data-position>` containing `.player-photo` (img only if `foto`), `.player-bignum` (outlined number), `.player-number` (`#N`), `.player-info` with `h3`, `.player-position` (from `positionLabel`), `.player-height` (only if `altura`).
  - `loadContent(name: string): Promise<object>` in `main.js` — `fetch("content/" + name + ".json", { cache: "no-cache" })`, rejects on `!res.ok`.
  - `showContentError(container: Element, message: string): void` in `main.js` — renders `<p class="content-error">`.
  - `onContentReady(root: Element): void` in `main.js` — observes new `.reveal` / `[data-counter]` under `root` (refactor current observers into this).

- [ ] **Step 1:** Create `content/atletas.json` from the 11 current masculino + feminino cards in `index.html` (drop the 5 misto). Keep names "Nome do Atleta"/"Nome da Atleta" (example), photos `assets/img/atletas/atacanteNN.webp`.
- [ ] **Step 2: Failing tests:** card for `{nome:"Ana <b>", numero:4, time:"feminino", posicao:"ponteiro", altura:"1,78 m", foto:"/assets/uploads/ana.webp"}` contains `data-team="feminino"`, `data-position="ponteiro"`, `Ana &lt;b&gt;`, `Ponteira`, `src="assets/uploads/ana.webp"`, `>4<` inside `.player-bignum`; card without `foto` and `altura` contains no `<img` and no `player-height` and no `undefined`.
- [ ] **Step 3:** `node --test tests/` → FAIL.
- [ ] **Step 4:** Implement `renderAthleteCard`. Image attrs: `loading="lazy" decoding="async" alt="Foto de {nome}" onerror="this.remove()"`.
- [ ] **Step 5:** `node --test tests/` → PASS.
- [ ] **Step 6:** `main.js`: `initElenco()` = `loadContent("atletas")` → inject cards into `#elenco-grid` → existing `setupElenco()` (TEAM_LABELS without misto) → `onContentReady(grid)`; on error `showContentError(grid, "Não foi possível carregar o elenco agora.")`. Remove carousel misto slide and its dot in `index.html`; remove the big HTML comment about editing athletes (replace by one line pointing to the panel/`COMO-EDITAR.md`).
- [ ] **Step 7:** CSS for effect 1 (spec "Cards de atleta"): `.player-bignum` absolutely positioned bottom-right of `.player-photo`, Anton, `font-size: clamp(5rem, 18vw, 8rem)`, `color: transparent; -webkit-text-stroke: 1px rgba(255,255,255,.55)`, `z-index:1`, photo `z-index:0`; `.player-photo::after` purple gradient `linear-gradient(0deg, rgba(80,16,122,.85), transparent 55%)`; on `@media (hover:hover)` `.player-card:hover` → img `transform: scale(1.06)`, `.player-bignum` stroke `var(--pink)` + `text-shadow: 0 0 24px rgba(255,40,215,.6)`, `.player-info` `translateY(-4px)`. Transitions on `transform`, `opacity`, `-webkit-text-stroke-color` only.
- [ ] **Step 8:** Verify with `node tests/serve.mjs` + Playwright (390px and 1440px): 6 masculino cards, tabs "Masculino (6)" "Feminino (5)", no "Misto" text anywhere (`document.body.innerText` has no `Misto`), carousel has 2 slides / 2 dots, no horizontal overflow.
- [ ] **Step 9:** Commit `feat: elenco vindo de content/atletas.json, novo card e remoção do misto`.

### Task 3: Jogos and MVP from JSON

**Files:**
- Create: `content/jogos.json`, `content/mvp.json`
- Modify: `assets/js/content.js`, `tests/content.test.js`, `assets/js/main.js`, `index.html` (`.match-list` and `.mvp-card` inner markup become empty containers with ids `match-list`, `mvp-card`)

**Interfaces:**
- JSON: `{ "jogos": [ { "quando": str, "adversario": str, "local": str, "link": str? } ] }`; `{ "nome", "posicao", "time", "foto"?, "nota": number, "estatisticas": [ { "rotulo": str, "valor": str|number } ] }` (`posicao` stored value, `time` team value).
- Produces: `renderMatches(jogos: array): string`, `renderMvp(mvp: object): string`.

- [ ] **Step 1:** Create both JSON files from current HTML content (3 games, current MVP example).
- [ ] **Step 2: Failing tests:** `renderMatches([])` contains `Nenhum jogo marcado no momento`; a game renders `Pegasus VC <span>vs</span> {adversario}` and `Confirmar presença` linking to `link` or `#contato` when no link; `renderMvp` without `foto` renders the placeholder icon span and no `<img`; MVP role line `Ponteiro • Time Masculino`; empty `estatisticas` renders no `<ul`.
- [ ] **Step 3:** `node --test tests/` → FAIL. **Step 4:** implement, markup identical to current classes (`match-card`, `match-date`, `mvp-photo`, `mvp-info`, `mvp-stats`, `mvp-score`). **Step 5:** PASS.
- [ ] **Step 6:** Wire in `main.js` with `loadContent` + `showContentError`. Playwright: games and MVP look as before at 1440px (screenshot compare against the Task 2 baseline).
- [ ] **Step 7:** Commit `feat: jogos e MVP vindos de content/`.

### Task 4: Sponsors section and contact links

**Files:**
- Create: `content/patrocinadores.json`, `content/site.json`
- Modify: `assets/js/content.js`, `tests/content.test.js`, `assets/js/main.js`, `index.html` (new `<section class="section sponsors" id="patrocinadores">` between MVP and contact; nav gets link "Patrocinadores"), `assets/css/style.css`

**Interfaces:**
- JSON: `{ "patrocinadores": [ { "nome", "logo", "link"?, "nivel": "master"|"ouro"|"apoio" } ] }` (ship with `[]` — no real sponsors known); `{ "instagram", "whatsapp", "tiktok", "patrocinar_link" }` (current placeholder URLs).
- Produces: `groupSponsors(list): { master: [], ouro: [], apoio: [] }` (unknown level → `apoio`); `renderSponsors(list): string`.
- Contact buttons get `data-site-link="instagram|whatsapp|tiktok"`, sponsor CTA `data-site-link="patrocinar_link"`; `applySiteLinks(site)` in `main.js` sets their `href`.

- [ ] **Step 1: Failing tests:** `groupSponsors([{nivel:"ouro"},{nivel:"x"}])` → ouro 1, apoio 1; `renderSponsors([])` contains `Seja o primeiro patrocinador do Pegasus`; master renders inside `.sponsor-master`; a sponsor without `link` renders a `<div class="sponsor-logo">` not `<a>`; with link → `<a ... target="_blank" rel="noopener">`; level with no sponsors renders no wrapper for it.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS.
- [ ] **Step 5:** Section HTML: centered heading (eyebrow "Parceiros", h2 "Patrocinadores", short p), `#sponsors-list`, CTA button "Quero patrocinar o Pegasus". CSS: master card full width, logo max-height 96px; ouro grid 2 cols → 3 at 761 → 4 at 981, logo max-height 64px; apoio 2 → 4 → 6 cols, max-height 44px; logos `filter: grayscale(1) brightness(1.6); opacity:.75`, hover (hover-capable) `filter:none; opacity:1`. Cards reuse the glass style (`border: 1px solid var(--line)`, the 145deg white gradient).
- [ ] **Step 6:** Playwright at 390 and 1440 with a temporary 1 master + 3 ouro + 4 apoio list (inline `page.route` override of `content/patrocinadores.json`): layout correct, no overflow. Real file stays `[]`.
- [ ] **Step 7:** Commit `feat: seção de patrocinadores e links de contato editáveis`.

### Task 5: Titles page by team

**Files:**
- Create: `content/titulos.json`
- Modify: `assets/js/content.js`, `tests/content.test.js`, `assets/js/main.js`, `titulos.html`, `assets/css/style.css` (remove podium rules)

**Interfaces:**
- JSON: `{ "intro": str, "masculino": Team, "feminino": Team }`, `Team = { "estatisticas": { "titulos": n, "vices": n, "premios": n }, "destaque": { "rotulo", "competicao", "ano", "descricao", "placar", "adversario" }, "conquistas": [ { "icone", "rotulo", "nome", "descricao" } ], "premiacoes": [ { "premio", "atleta", "descricao" } ] }`.
- Produces: `renderTitleStats(team)`, `renderTitleHighlight(team)`, `renderTrophies(team)`, `renderHonors(team)` (each returns the inner HTML of the existing containers); `initTitles()` in `main.js`.

- [ ] **Step 1:** Create `content/titulos.json`: masculino = current examples minus "Torneio Misto Primavera"; feminino = example set (same structure, descriptions ending "(exemplo)"); `intro` = current hero paragraph rewritten neutrally without "Agora a página já está preenchida…" — e.g. "Campeonatos, premiações e campanhas do Pegasus Volley Club, separados por time."
- [ ] **Step 2: Failing tests:** `renderTrophies({conquistas:[]})` contains `Nenhuma conquista cadastrada ainda`; stats render `data-counter="8"` etc.; highlight without `placar` renders no `.final-score`; honors escape text.
- [ ] **Step 3:** FAIL. **Step 4:** implement using current classes (`title-stats`, `champion-highlight`, `final-score`, `trophy-card`, `honor-card`). **Step 5:** PASS.
- [ ] **Step 6:** `titulos.html`: add `<div class="team-tabs titles-tabs" role="tablist">` with buttons Masculino / Feminino right after the hero; containers `#title-stats`, `#title-highlight`, `#trophy-grid`, `#honors-grid`; delete the podium section. `initTitles()`: team from `location.hash` (`#feminino`) else `masculino`; tab click → render that team, `history.replaceState` hash, `aria-selected`, then `onContentReady` + `ScrollTrigger.refresh()` if GSAP present.
- [ ] **Step 7:** Playwright: switching tabs changes the highlight title; `titulos.html#feminino` opens on Feminino; no "Pódio"/"Top conquistas"; 390px no overflow.
- [ ] **Step 8:** Commit `feat: títulos separados por time e sem pódio`.

### Task 6: Organized home (centered axis)

**Files:** Modify `assets/css/style.css`, `index.html` (only class additions)

- [ ] **Step 1:** Apply spec "Home organizada": every `.section-heading` centered (add `center` where missing — "Sobre"); `.about` content centered (`.two-columns` single column at all widths with heading on top, text max-width 760px centered, video below); hero text centered below 981px (desktop keeps two columns); MVP centered below 761px; uniform section padding (82 / 110 as today).
- [ ] **Step 2:** Playwright screenshots 390 / 900 / 1440: headings centered, no overflow; desktop hero, nav, carousel, games, elenco unchanged versus the Task 5 screenshots except the "Sobre" block.
- [ ] **Step 3:** Commit `style: home com eixo central`.

### Task 7: Aurora + particles background

**Files:**
- Create: `assets/js/background.js`
- Modify: `assets/css/style.css`, `index.html`, `titulos.html` (add `<div class="aurora" aria-hidden="true"><span></span><span></span><span></span></div>`, `<canvas class="particles" aria-hidden="true"></canvas>`, script tag)

**Interfaces:** `background.js` self-initialises on `DOMContentLoaded`; no globals.

- [ ] **Step 1:** CSS aurora: `.aurora` `position:fixed; inset:0; z-index:-1; pointer-events:none; overflow:hidden`; three blurred radial blobs (purple `rgba(166,0,255,.32)`, blue `rgba(42,168,255,.22)`, pink `rgba(255,40,215,.18)`) animating `transform` over 24s / 30s / 36s `ease-in-out infinite alternate`. Body keeps its gradient as fallback; main content needs `position:relative; z-index:0` so it sits above.
- [ ] **Step 2:** `background.js`: canvas fixed full-viewport, `z-index:-1`; particle count `matchMedia("(min-width: 761px)")` ? 60 : 25; colors `#a600ff`, `#ff28d7`, `#61f4ff`; radius 0.6–2px; drift upward 0.15–0.5 px/frame with slight sine sway; wrap at top; `shadowBlur` 8; DPR capped at 2; resize debounced 150ms; pause on `visibilitychange`; skip entirely when `prefers-reduced-motion: reduce` (canvas `display:none`).
- [ ] **Step 3:** Verify: Playwright 390px — no overflow, `requestAnimationFrame` loop stops when `document.hidden` (instrument with a frame counter on `window.__particlesFrames` only when `?debug` is in the URL); with `reducedMotion: 'reduce'` context the canvas is hidden. Visual screenshot 1440 + 390.
- [ ] **Step 4:** Commit `feat: fundo com aurora e partículas`.

### Task 8: Pages CMS config and owner guide

**Files:**
- Create: `.pages.yml`, `COMO-EDITAR.md`, `assets/uploads/.gitkeep`
- Delete: `ELENCO-PLANILHA-SETUP.md`

- [ ] **Step 1:** `.pages.yml`:
  - `media: { input: assets/uploads, output: /assets/uploads }` (leading slash per docs; `assetUrl()` makes it subpath-safe).
  - `content:` one `type: file` per JSON (`path: content/<name>.json`, `format: json`), labels in Portuguese: Atletas, Jogos, MVP da rodada, Patrocinadores, Títulos, Contatos e links.
  - Lists as `type: object` + `list: true` with nested `fields`; selects with `{ value, label }` pairs: time (masculino/Masculino, feminino/Feminino), posição (levantador/Levantador(a), ponteiro/Ponteiro(a), oposto/Oposto(a), central/Central, libero/Líbero), nível (master/Master, ouro/Ouro, apoio/Apoio); images `type: image` with `options: { extensions: [jpg, jpeg, png, webp], maxsize: 2MB }`; `numero`, `nota`, stats as `number`; `descricao` fields `text`; `required: true` on nome, time, posicao (atletas), nome + logo + nivel (patrocinadores); `description` help text on foto ("Foto vertical, de preferência 800×1000") and logo ("PNG com fundo transparente").
  - Every JSON's field set must match the shapes in Tasks 2–5 exactly (top-level keys `atletas`, `jogos`, `patrocinadores`; mvp/site/titulos object roots).
- [ ] **Step 2:** Validate: parse `.pages.yml` with a tiny Node check (YAML is not built into Node — instead keep the file simple and verify key names by a Node script that reads each `content/*.json` and asserts its top-level keys equal the `name`s listed for that file in `.pages.yml`, extracted with a regex). Expected: all files OK.
- [ ] **Step 3:** `COMO-EDITAR.md` (pt-BR, short): entrar em pagescms.org com a conta GitHub do dono, abrir o repositório, o que cada item do menu edita, como trocar foto, como marcar patrocinador master, que as mudanças aparecem no site em ~1 minuto após salvar (GitHub Pages), e como testar localmente (`node tests/serve.mjs` ou Live Server).
- [ ] **Step 4:** Commit `feat: configuração do Pages CMS e guia de edição`.

### Task 9: Final verification

- [ ] **Step 1:** `node --test tests/` → all PASS.
- [ ] **Step 2:** Playwright, both pages, 390 / 800 / 1100 / 1440: no horizontal overflow, no console errors, all images load (`naturalWidth > 0` for visible ones), no "Misto" text, no "undefined" in `document.body.innerText`.
- [ ] **Step 3:** Failure check: route `content/atletas.json` to 404 → elenco shows "Não foi possível carregar o elenco agora." and the carousel, games and sponsors still render; route `content/titulos.json` to invalid JSON → titles page shows the error in the tabs area and the hero still renders.
- [ ] **Step 4:** Desktop look check vs the 2026-12-31 baseline at 1440: only the intended areas differ (athlete cards, "Sobre" block, sponsors section, background).
- [ ] **Step 5:** Commit any fixes `fix: ajustes da verificação final`.
