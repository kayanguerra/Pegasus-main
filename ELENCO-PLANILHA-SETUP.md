# Como conectar o Elenco a uma planilha do Google

## 1. Criar a planilha

Crie uma planilha nova no Google Sheets com **exatamente** estas colunas na primeira
linha (pode copiar e colar esta linha direto na célula A1):

```
Time	Número	Nome	Posição	Altura	Foto
```

Cada linha depois dessa é um atleta. Exemplo:

| Time      | Número | Nome         | Posição     | Altura  | Foto |
|-----------|--------|--------------|-------------|---------|------|
| Masculino | 7      | João Silva   | Ponteiro    | 1,92 m  |      |
| Feminino  | 4      | Maria Souza  | Ponteira    | 1,78 m  |      |
| Misto     | 5      | Carlos Dias  | Levantador  | 1,80 m  |      |

## 2. IMPORTANTE: travar as colunas Time e Posição com dropdown

Isso é o passo que **realmente evita erro de digitação** — sem ele, a planilha
tem exatamente o mesmo problema de antes, só que num lugar diferente.

1. Selecione a coluna **Time** (da linha 2 pra baixo).
2. Menu **Dados > Validação de dados**.
3. Critério: **"Lista de itens"**, cole: `Masculino, Feminino, Misto`.
4. Marque **"Rejeitar entrada"** (não deixar digitar nada fora da lista).
5. Repita o processo pra coluna **Posição**, com a lista:
   `Levantador, Levantadora, Ponteiro, Ponteira, Oposto, Oposta, Central, Líbero`

Depois disso, a pessoa só consegue *escolher* de um menu — não tem como digitar
errado.

## 3. Publicar a planilha na web

1. Menu **Arquivo > Compartilhar > Publicar na web**.
2. Em "Link", escolha a aba certa (se tiver mais de uma).
3. No formato, escolha **"Valores separados por tabulação (.tsv)"** — não use CSV,
   porque as alturas usam vírgula decimal ("1,92 m") e isso quebraria um CSV normal.
4. Clique em **Publicar**, confirme.
5. Copie o link gerado.

## 4. Colar o link no código

1. Abra `assets/js/main.js`.
2. Encontre a linha `const SHEET_TSV_URL = "COLE_AQUI";` perto do topo.
3. Troque `"COLE_AQUI"` pelo link que você copiou no passo 3.
4. Salve e publique o site.

## 5. Como preencher a coluna Foto (duas formas possíveis)

A coluna **Foto** aceita dois tipos de valor, e pode misturar os dois na mesma planilha:

**Opção A — link completo (começa com `http`)**
Cole a URL direta de uma imagem hospedada em algum serviço (ex: Firebase Storage,
que vocês já têm configurado para o contador de visitas). Essa opção permite que
outra pessoa troque a foto sem precisar mexer em nenhum arquivo do site.

⚠️ **Não use link de compartilhamento do Google Drive.** Desde o início de 2024 o
Google mudou a política de cookies de terceiros e parou de permitir que imagens do
Drive sejam exibidas diretamente em sites externos — isso não é mais confiável,
mesmo com o "truque" antigo de converter o link.

**Opção B — só o nome do arquivo (ex: `joao-silva.jpg`)**
Nesse caso, alguém com acesso ao código/hospedagem do site precisa colocar o
arquivo de imagem dentro da pasta `assets/img/atletas/`, com esse nome exato
(maiúsculas/minúsculas importam). Essa opção não depende de nenhum serviço
externo, mas exige que essa pessoa esteja disponível toda vez que uma foto mudar.

Se o link ou o nome do arquivo estiver errado, o site mostra o ícone padrão no
lugar (não quebra a página) e registra um aviso no console do navegador.

## O que esperar (sem enganação)

- **Demora pra atualizar**: o Google guarda a versão publicada em cache por alguns
  minutos. Se editar a planilha e não ver a mudança na hora, espere um pouco antes
  de achar que quebrou.
- **Foto ainda é manual**: a coluna Foto espera um link direto de imagem (algo
  terminando em `.jpg`, `.png` etc., hospedado em algum lugar acessível
  publicamente). Colar o link de compartilhamento do Google Drive **não funciona**
  do jeito que o Drive gera por padrão — precisa de um link "de visualização direta".
  Enquanto não tiverem fotos, deixem essa coluna vazia: o site mostra um ícone no
  lugar automaticamente.
- **Time ou Posição fora da lista**: se alguém digitar (ou colar) algo que não bate
  com as opções — mesmo com o dropdown, é possível colar texto por cima dele — o
  atleta com posição inválida aparece na aba "Outros" em vez de sumir, e um aviso
  fica registrado no console do navegador (F12 > Console). Uma linha com **time**
  inválido é ignorada inteira, porque não existe aba pra colocá-la.
- **Se o link da planilha quebrar ou a internet cair**: o site cai automaticamente
  para os dados de exemplo (mesmos "Nome do Atleta" de antes), só para a seção não
  ficar vazia. Isso significa que um erro de configuração pode passar despercebido
  se ninguém checar — vale abrir o site de vez em quando e conferir se os nomes
  reais estão aparecendo, não os de exemplo.
