# Pegasus VC — conteúdo editável (Pages CMS), elenco, títulos, patrocinadores e fundo

Data: 2026-12-31

## Intenção

O dono do Pegasus Volley Club aprovou o visual atual do site. Agora ele precisa:
- **atualizar o site sozinho**, por um painel (Pages CMS), sem tocar em código: nomes, posições, fotos, títulos, patrocinadores, jogos, MVP;
- deixar a home **mais organizada e confortável de ler**;
- dar mais impacto aos **cards de atletas** e ao **fundo**;
- ter uma **página de títulos separada por time** (Masculino / Feminino);
- ter uma **seção de patrocinadores**.

O site vai para o GitHub do dono (conta ainda sendo criada) e é publicado de lá.

## Objetivos

1. Todo conteúdo que muda com o tempo vira dado editável no Pages CMS.
2. O time **misto sai do site inteiro** (carrossel, elenco, filtros, textos, títulos).
3. Home com eixo central consistente.
4. Cards de atleta com o efeito "número gigante vazado + info subindo".
5. Fundo com aurora animada + partículas leves.
6. Títulos com abas Masculino | Feminino que trocam a página inteira; pódio removido.
7. Seção de patrocinadores com níveis (Master, Ouro, Apoio).

## Não-objetivos

- Não mudar a identidade visual: cores (roxo/rosa/ciano), fontes (Anton + Inter), efeitos existentes (GSAP, brilho, orbs) ficam.
- Não reescrever textos institucionais por conta própria nem inventar dados (nomes, placares, títulos). Os dados de exemplo atuais são mantidos como exemplo nos arquivos de conteúdo, marcados para o dono substituir.
- Não criar build step, Node no projeto, framework ou gerador de site.

## Anti-objetivos (falharia mesmo "funcionando")

- Desktop mudar de cara: o dono gostou do visual.
- Ficar pesado no celular (partículas travando, imagens grandes).
- Quem edita no painel conseguir quebrar o layout digitando errado (ex.: posição escrita de outro jeito, time inexistente) — usar listas de opção no CMS.
- Conteúdo some se o JSON falhar: precisa de mensagem amigável, não página vazia.

## Restrições

- HTML/CSS/JS puros, publicado em hospedagem estática (GitHub Pages).
- Mobile first (já convertido em 2026-12-31; manter os breakpoints 521/761/981/1081/1181).
- Respeitar `prefers-reduced-motion`.
- Pages CMS edita arquivos do repositório via `.pages.yml`; imagens enviadas pelo painel vão para uma pasta de mídia do repositório.

## Abordagens consideradas

| | Como | Prós | Contras |
|---|---|---|---|
| **A (escolhida)** | Conteúdo em `content/*.json`, JS lê e renderiza as seções | Continua HTML puro, sem build; Pages CMS edita JSON por formulário; sobe no GitHub Pages direto | Não abre mais com duplo clique (fetch não funciona em `file://`): testar com servidor local (Live Server). Conteúdo renderizado por JS (Google indexa, mas um pouco pior que HTML estático) |
| B | Gerador estático (Eleventy/Astro) + build no GitHub Actions | HTML final pronto, melhor SEO | Node, npm, build, reestrutura total; mais difícil para quem mantiver |
| C | Manter HTML, painel só troca imagens | Zero mudança estrutural | Não permite editar nomes/textos — descartada |

Escolhida pelo usuário: **A**.

## Design

### Conteúdo e painel

Pasta `content/` com um arquivo por assunto:

| Arquivo | Conteúdo |
|---|---|
| `content/atletas.json` | lista: nome, número, time (masculino/feminino), posição (lista fixa), altura, foto |
| `content/jogos.json` | lista: data/hora (texto curto), adversário, local, link opcional |
| `content/mvp.json` | nome, posição, time, foto, nota, estatísticas (lista rótulo/valor) |
| `content/patrocinadores.json` | lista: nome, logo, link, nível (master/ouro/apoio) |
| `content/titulos.json` | por time (masculino, feminino): estatísticas (títulos, vices, prêmios), título destaque (nome, ano, descrição, placar, adversário), galeria (ícone, rótulo, nome, descrição), premiações individuais (prêmio, atleta, descrição) |
| `content/site.json` | contatos: Instagram, WhatsApp, TikTok, link "quero patrocinar" |

`.pages.yml` na raiz:
- `media`: pasta `assets/uploads` (imagens novas vindas do painel).
- Um item de conteúdo do tipo arquivo (`type: file`, formato JSON) para cada arquivo acima, com campos tipados:
  - `select` para time (Masculino/Feminino), posição (Levantador(a), Ponteiro(a), Oposto(a), Central, Líbero) e nível do patrocinador;
  - `image` para fotos e logos;
  - `list` de objetos para listas.
- Rótulos e descrições dos campos em português.

Guia curto `COMO-EDITAR.md` para o dono: como entrar no Pages CMS, o que cada seção edita, tamanho recomendado de foto. Substitui `ELENCO-PLANILHA-SETUP.md` (planilha Google não será mais usada).

`main.js` ganha um carregador: busca os JSON, renderiza cada seção, e se falhar mostra "Não foi possível carregar o elenco agora" na seção, sem quebrar o resto. As animações (reveal, contadores, GSAP) passam a ser ligadas depois que o conteúdo é renderizado.

### Remoção do time misto

- Carrossel de equipes: só Masculino e Feminino (2 slides, 2 bolinhas).
- Elenco: só abas Masculino/Feminino; atletas mistos removidos dos dados.
- Textos e estatísticas que citam misto: remover a menção.
- Imagem `time-misto` deixa de ser usada (arquivo pode ficar na pasta).

### Home organizada

- Todos os cabeçalhos de seção centralizados (eyebrow, título, subtítulo), com largura de texto confortável.
- Hero: texto centralizado acima do escudo no celular; no desktop mantém as duas colunas (texto + escudo), que já é a assinatura visual.
- "Sobre": título centralizado em cima, texto e vídeo abaixo, centralizados.
- MVP: conteúdo centralizado no celular; no desktop mantém a linha foto / info / nota.
- Espaçamento entre seções uniforme.
- Ordem final: Hero → Sobre → Destaques → Equipes → Jogos → Elenco → MVP → **Patrocinadores** → Contato.

### Cards de atleta (efeito 1)

- Número da camisa enorme, vazado (contorno, Anton, mesmo estilo do `.number` existente), atrás do atleta, no canto do card.
- Degradê roxo na base da foto; nome, posição e altura sobre ele.
- Hover (desktop): zoom leve na foto, número vazado ganha brilho rosa, bloco de info sobe alguns pixels.
- Celular: tudo visível sem toque; sem zoom.
- Grade continua 2 / 3 / 4 colunas.

### Fundo (aurora + partículas)

- Aurora: as manchas radiais do fundo viram camadas que se movem devagar (CSS, `transform`/`opacity`, ciclo de 20–30 s). Camada fixa atrás de tudo.
- Partículas: `canvas` fixo atrás do conteúdo, pontos roxos/rosa/ciano subindo devagar com brilho suave. ~60 no desktop, ~25 no celular; pausa com a aba oculta; desligado com `prefers-reduced-motion` (fundo fica parado).
- Aplicado nas duas páginas.

### Página de títulos

- Hero mantém; texto de exemplo atual vira conteúdo editável (`titulos.json` ou `site.json`).
- Abas **Masculino | Feminino** logo abaixo do hero, mesmo visual das abas do elenco.
- Trocar a aba troca: estatísticas, título destaque, galeria, premiações individuais.
- Aba escolhida vai na URL (`titulos.html#feminino`) para poder compartilhar.
- **Pódio removido.**
- CTA final mantém.

### Patrocinadores

- Seção entre MVP e Contato.
- Master: card largo no topo com logo grande. Ouro: grade de logos médios. Apoio: grade de logos menores.
- Níveis sem patrocinador não aparecem.
- Logos em tons claros/dessaturados, ganham cor no hover; cada um abre o link em nova aba.
- Botão "Quero patrocinar o Pegasus" → link do `site.json` (WhatsApp).
- Celular: 2 por linha (Ouro/Apoio).

### Git e publicação

- A pasta vira repositório git local agora, com um commit por etapa.
- Quando o dono criar a conta e o repositório, conecta-se o remoto e sobe o histórico; depois liga-se o GitHub Pages e o Pages CMS (login com GitHub em pagescms.org, apontando para o repositório).
- `.gitignore`: o vídeo de 33 MB (`assets/video/`) não sobe (não é usado e o GitHub alerta acima de 50 MB). As imagens originais (.jpg/.png, ~4 MB no total) sobem, porque o `pegasus-logo.png` é usado como ícone e na prévia de compartilhamento.

## Decidido pelo usuário

- Abordagem A (JSON + JS, sem build).
- Efeito 1 nos cards; fundo aurora + partículas.
- Títulos em abas Masculino/Feminino; pódio removido.
- Misto removido do site inteiro.
- Patrocinadores com níveis.
- "Centralizar" = organizar a home para ficar mais confortável.
- Tudo editável pelo painel (nomes etc.).
- Atualizações devem poder subir para o GitHub.

## Chamadas minhas (podem ser corrigidas)

- Três níveis de patrocínio: Master, Ouro, Apoio.
- Patrocinadores logo antes do Contato.
- No desktop o hero e o MVP mantêm duas colunas (assinatura visual); o resto centraliza.
- Pasta de uploads `assets/uploads`.
- Dados de exemplo mantidos (marcados como exemplo) até o dono preencher.
- `.gitignore` do vídeo de 33 MB.

## Fica para quem construir

- Nomes exatos de classes e funções, estrutura interna do JS.
- Duração/curvas exatas das animações dentro do estilo existente.
- Texto da mensagem de erro de carregamento.

## Verificação

- Desktop: comparar prints com o estado atual nas larguras 1440/1100/900/800; diferenças só nas áreas alteradas por este design.
- Celular 390px: sem rolagem horizontal; partículas fluidas; abas funcionando.
- Validar `.pages.yml` contra a documentação do Pages CMS.
- JSON inválido/ausente: a seção mostra mensagem, o resto da página funciona.
