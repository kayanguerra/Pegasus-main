# Como editar o site do Pegasus

Tudo que muda com frequência (atletas, jogos, MVP, patrocinadores, títulos e
links de contato) é editado por um painel, sem mexer em código.

## Entrar no painel

1. Acesse **https://app.pagescms.org** e clique em entrar com o GitHub.
2. Use a conta GitHub do Pegasus (a mesma onde está o repositório do site).
3. Na primeira vez, autorize o Pages CMS a acessar o repositório.
4. Escolha o repositório do site. O menu da esquerda mostra as áreas abaixo.

## O que cada área edita

| No painel | O que muda no site |
|---|---|
| **Atletas (elenco)** | Cards da seção "Conheça quem veste a camisa". Time e posição são escolhidos numa lista, não precisa digitar. |
| **Próximos jogos** | Lista de jogos. Se o "Link" ficar vazio, o botão "Confirmar presença" leva ao contato. |
| **MVP da rodada** | Destaque da rodada, com foto, nota e estatísticas. |
| **Patrocinadores** | Seção de patrocinadores. **Master** aparece grande em destaque; **Ouro** e **Apoio** aparecem em grade. Sem nenhum patrocinador, a seção mostra só o convite "Quero patrocinar". |
| **Títulos** | Página de títulos, separada em **Time masculino** e **Time feminino**: números, título destaque, conquistas e premiações individuais. |
| **Contatos e links** | Botões de Instagram, WhatsApp, TikTok e "Quero patrocinar". |

Depois de clicar em **Salvar**, o site atualiza sozinho em cerca de 1 a 2 minutos.

## Fotos e logos

- Use o campo de imagem para enviar a foto: ela vai para a pasta `assets/uploads`.
- **Atletas:** foto vertical, de preferência 800×1000, até 2 MB.
- **MVP:** foto quadrada, de preferência 600×600.
- **Patrocinadores:** logo em PNG com fundo transparente, até 1 MB. No site os logos
  aparecem em tom claro e ganham cor quando a pessoa passa o mouse.
- Fotos de celular costumam ser grandes; se o painel recusar, diminua antes
  (por exemplo em https://squoosh.app, salvando em WebP).

## Dicas

- Para mudar a ordem dos atletas, jogos ou patrocinadores, arraste os itens na lista.
- Para tirar alguém, use o botão de remover do item e salve.
- Os títulos do time feminino que terminam com "(exemplo)" são textos de exemplo:
  troque pelos títulos reais.

## Testar no computador (para quem mexe no código)

Os dados são carregados de `content/*.json`, então o site **não abre com dois
cliques** no `index.html`. Use um servidor local:

- `node tests/serve.mjs` e abra http://localhost:5500/ , ou
- a extensão **Live Server** do VS Code.

Testes automáticos: `node --test tests/*.test.js`
