---
title: "Tokenização em LLMs: como modelos de linguagem dividem textos"
description: "Tokenização em LLMs é o processo de dividir textos em pequenos pedaços chamados tokens e converter cada um em números que o modelo consegue processar."
slug: tokenizacao-em-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/tokenization-in-llms.webp
imageCaption: "Ilustração do processo de tokenização convertendo palavras e subpalavras em IDs numéricos para LLMs."
comments: true
---

A tokenização em LLMs é o processo de dividir um texto em pequenos pedaços chamados **tokens** e, em seguida, converter cada token em um número com o qual o modelo consegue trabalhar.

Neste artigo, vamos aprender sobre a tokenização em LLMs — a primeiríssima etapa em que um modelo quebra o nosso texto em pequenas partes antes de conseguir compreender qualquer coisa. Também veremos por que precisamos dela, o que é um token, as diferentes abordagens para dividir textos em tokens, como o Byte Pair Encoding constrói um vocabulário passo a passo, como os tokens viram números e voltam a ser texto, além de onde essa técnica funciona bem e onde ela falha.

Vamos abordar os seguintes tópicos:

- O que é Tokenização?
- Por que precisamos da Tokenização?
- O que é um Token?
- Abordagem 1: Tokenização em nível de caractere
- Abordagem 2: Tokenização em nível de palavra
- Abordagem 3: Tokenização em nível de subpalavra
- Como funciona o Byte Pair Encoding (BPE)?
- Vocabulário e IDs de Tokens (Token IDs)
- Decodificação: dos Tokens de volta para o Texto
- Tokenização na prática com código
- Tokens Especiais
- Como a Tokenização afeta os LLMs na prática
- Onde ela funciona bem e onde falha

## O que é Tokenização?

**Tokenização é o processo de dividir um trecho de texto em pequenos pedaços chamados tokens e, em seguida, converter cada token em um número.**

Digamos que digitamos a frase `"I love learning"` ("Eu amo aprender") em um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model).

Nós enxergamos a frase como três palavras. Mas o modelo não a vê da mesma maneira que nós. O modelo não entende letras nem palavras. Ele só entende números.

Portanto, antes que qualquer outra coisa aconteça, a frase é dividida em pequenos pedaços, como abaixo:

```text
"I" | " love" | " learning"
```

Depois, cada pedaço é convertido em um número, da seguinte forma:

```text
40 | 3021 | 6975
```

Esses números são o que o modelo realmente recebe. O texto nunca chega ao modelo — apenas os números chegam.

**Nota:** Esses números são usados aqui para facilitar o entendimento. Os números exatos dependem de qual tokenizador utilizamos.

O programa que executa esse trabalho é chamado de **tokenizador** (*tokenizer*). Cada LLM possui o seu próprio tokenizador.

## Por que precisamos da Tokenização?

Um LLM é um modelo de aprendizado de máquina (*machine learning*). Em sua essência, ele realiza muita matemática: multiplica números, soma números e compara números. A matemática opera sobre números, não sobre letras.

Temos, portanto, um problema: nós temos texto, e o modelo precisa de números.

Precisamos de algo que converta texto em números. É aí que o tokenizador entra em cena.

Mas o tokenizador tem mais uma função. O modelo precisa ter uma lista fixa de pedaços que ele conhece. Quando o modelo gera uma resposta, ele [escolhe um pedaço de cada vez](/blog/modelos-autorregressivos-ia) a partir dessa lista fixa. Se a lista for grande demais, o modelo fica lento e pesado. Se a lista for pequena demais, cada frase vira uma cadeia muito longa de pedacinhos minúsculos.

Assim, a verdadeira questão é: qual é o tamanho ideal de cada pedaço?

Veremos três abordagens, uma a uma, para entender por que a terceira é a escolhida nos LLMs modernos.

## O que é um Token?

**Um token é a menor unidade de texto com a qual o modelo trabalha.**

Um token pode ser uma palavra inteira, parte de uma palavra, um único caractere, um sinal de pontuação ou uma palavra acompanhada do espaço que vem antes dela.

Vejamos alguns exemplos em inglês (idioma base da maioria dos tokenizadores):

- `"cat"` é um único token.
- `"unbelievable"` se divide em três tokens: `"un"`, `"believ"`, `"able"`.
- `"!"` é um único token.
- `" love"` (com o espaço antes da palavra) é um único token.

Aqui podemos notar que o espaço fica grudado na palavra. É assim que a maioria dos tokenizadores modernos funciona: o espaço passa a fazer parte do token que vem logo depois dele. Dessa forma, o modelo sabe exatamente onde uma nova palavra começa.

Uma regra prática simples para o inglês: um token equivale a aproximadamente 4 caracteres, ou cerca de três quartos de uma palavra. Assim, 100 tokens correspondem a cerca de 75 palavras.

Agora, vamos conhecer as diferentes formas de dividir um texto em tokens.

## Abordagem 1: Tokenização em nível de caractere

A ideia mais simples é transformar cada caractere em um token.

Vamos pegar a palavra `"learning"`. Os tokens serão como abaixo:

```text
"l" | "e" | "a" | "r" | "n" | "i" | "n" | "g"
```

Aqui, temos 8 tokens para uma única palavra.

**Vantagem:** A lista de pedaços conhecidos é muito pequena. Para o inglês, são apenas as letras, os dígitos e alguns sinais de pontuação. Além disso, o modelo nunca encontrará uma palavra que não conhece, pois toda palavra é formada por caracteres.

**Desvantagem:** Toda frase fica muito longa. Um parágrafo curto de 100 palavras se transforma em cerca de 500 tokens, e o modelo precisa processar cada um deles. Além disso, cada caractere carrega pouquíssimo significado isoladamente. A letra `"l"` sozinha não nos diz nada. O modelo precisa trabalhar muito duro para aprender que `"l"`, `"e"`, `"a"`, `"r"`, `"n"` juntos significam *learn* (aprender).

O problema dessa abordagem é que as sequências ficam longas demais e cada token carrega pouquíssimo significado. Vejamos como a próxima abordagem tenta resolver isso.

## Abordagem 2: Tokenização em nível de palavra

A próxima ideia é transformar cada palavra inteira em um token. Simplesmente dividimos o texto nos espaços.

Vamos pegar a frase `"I love learning"`. Os tokens serão como abaixo:

```text
"I" | "love" | "learning"
```

Aqui, temos 3 tokens para três palavras.

**Vantagem:** Cada token carrega significado completo e as sequências ficam curtas.

**Desvantagem:** A lista de palavras conhecidas se torna gigantesca. Só o inglês possui centenas de milhares de palavras. Some a isso nomes de pessoas, nomes de lugares, outros idiomas, código de programação e palavras novas que surgem todos os dias. A lista nunca termina.

E o que acontece quando o modelo encontra uma palavra que não está na lista?

Digamos que a lista não contenha a palavra `"tokenization"`. O tokenizador não tem escolha: ele substitui a palavra por um token especial chamado *unknown* (desconhecido), geralmente escrito como `<UNK>`. O modelo vê `<UNK>` e não faz ideia do que dissemos.

Mais um detalhe importante: as palavras `"learn"`, `"learning"`, `"learned"` e `"learner"` são todas tokens separados nessa abordagem. O modelo não sabe que elas têm relação entre si e precisa aprender cada uma do zero.

O problema dessa abordagem é a lista imensa de palavras e o problema das palavras desconhecidas. Vejamos como a próxima abordagem resolve essa questão.

## Abordagem 3: Tokenização em nível de subpalavra

Agora seguimos pelo caminho do meio.

A ideia é simples: palavras comuns permanecem como um único token. Palavras raras são quebradas em pedaços menores que sejam comuns.

Vejamos com um exemplo:

- `"the"` é muito comum, então permanece como um único token: `"the"`
- `"learning"` é comum, então permanece como um único token: `"learning"`
- `"tokenization"` é rara, então se divide em dois: `"token"`, `"ization"`
- `"unbelievable"` é rara, então se divide em três: `"un"`, `"believ"`, `"able"`

Aqui podemos notar que os pedaços têm significado próprio. `"token"` é um pedaço real. `"ization"` é um pedaço real. Isso significa que o modelo pode aprender que `"ization"` geralmente indica o ato ou processo de fazer algo, reutilizando esse aprendizado em `"organization"`, `"civilization"` e muitas outras palavras. Com isso, o modelo aprende mais rápido.

**Vantagem:** A lista de pedaços conhecidos é gerenciável, geralmente entre 50.000 e 200.000 itens. Não existe o problema da palavra desconhecida, pois qualquer palavra rara pode ser decomposta até chegarmos a pedaços conhecidos — no pior caso, caracteres individuais. Além disso, palavras relacionadas compartilham pedaços, de modo que o modelo não precisa aprender cada variação do zero.

**Desvantagem:** Às vezes, uma palavra é dividida em um ponto que não parece natural para nós humanos.

Essa é a abordagem usada por praticamente todos os LLMs modernos.

Veja na tabela abaixo as diferenças entre as três abordagens para facilitar a comparação:

| Característica | Nível de caractere | Nível de palavra | Nível de subpalavra |
| --- | --- | --- | --- |
| Tamanho da lista conhecida | Muito pequeno | Muito grande | Médio |
| Tokens por frase | Muitíssimos | Poucos | Poucos |
| Problema de palavra desconhecida | Nunca | Frequente | Nunca |
| Significado por token | Muito baixo | Completo | Bom |
| Usado em LLMs modernos | Não | Não | Sim |

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalha hoje; com dedicação, você pode migrar para estes cargos:

- AI Engineer
- Forward Deployed Engineer
- AI Agent Engineer
- Harness Engineer
- Voice AI Engineer
- AI Architect
- LLM Engineer
- LLM Inference Engineer
- Gen AI Engineer
- MLOps Engineer
- ML Engineer
- Deep Learning Engineer

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Agora, a pergunta é: como o tokenizador decide quais pedaços são comuns e quais são raros? Quem monta essa lista?

É aqui que o [Byte Pair Encoding](/blog/byte-pair-encoding-bpe-llms) entra em ação.

## Como funciona o Byte Pair Encoding (BPE)?

**Byte Pair Encoding, ou BPE, é um algoritmo que constrói a lista de tokens começando por caracteres individuais e mesclando repetidamente o par de pedaços que aparece junto com maior frequência.**

Em palavras simples, o BPE analisa um volume imenso de texto, encontra dois pedaços que aparecem lado a lado com mais frequência, cola os dois em um único pedaço novo e repete o processo.

A melhor maneira de aprender isso é acompanhando um exemplo prático.

Digamos que o nosso texto de treinamento tenha apenas três palavras, aparecendo com as seguintes contagens:

- `"hug"` aparece 10 vezes
- `"pug"` aparece 5 vezes
- `"hugs"` aparece 5 vezes

**Passo 0:** Dividir cada palavra em caracteres.

```text
h u g      (10 vezes)
p u g      (5 vezes)
h u g s    (5 vezes)
```

Nossa lista inicial de tokens: `h`, `u`, `g`, `p`, `s`. São 5 tokens.

**Passo 1:** Contar todos os pares. Um par significa dois pedaços que estão lado a lado dentro de uma palavra.

- `"h"` + `"u"` aparece 10 + 5 = 15 vezes
- `"u"` + `"g"` aparece 10 + 5 + 5 = 20 vezes
- `"p"` + `"u"` aparece 5 vezes
- `"g"` + `"s"` aparece 5 vezes

O par mais frequente é `"u"` + `"g"`, com 20 ocorrências. Então nós os mesclamos em um novo token `ug`.

Nossa lista de tokens passa a ser: `h`, `u`, `g`, `p`, `s`, `ug`. Agora são 6 tokens.

Nossas palavras agora ficam assim:

```text
h ug       (10 vezes)
p ug       (5 vezes)
h ug s     (5 vezes)
```

**Passo 2:** Contar os pares novamente.

- `"h"` + `"ug"` aparece 10 + 5 = 15 vezes
- `"p"` + `"ug"` aparece 5 vezes
- `"ug"` + `"s"` aparece 5 vezes

O par mais frequente é `"h"` + `"ug"`, com 15 ocorrências. Então nós os mesclamos em um novo token `hug`.

Nossa lista de tokens passa a ser: `h`, `u`, `g`, `p`, `s`, `ug`, `hug`. Agora são 7 tokens.

Nossas palavras agora ficam assim:

```text
hug        (10 vezes)
p ug       (5 vezes)
hug s      (5 vezes)
```

**Passo 3:** Contar os pares novamente.

- `"p"` + `"ug"` aparece 5 vezes
- `"hug"` + `"s"` aparece 5 vezes

Ambos empatam. Nesse caso, o tokenizador segue uma regra fixa de desempate para escolher um deles. Vamos mesclar `"p"` + `"ug"` em `pug`.

Nossa lista de tokens passa a ser: `h`, `u`, `g`, `p`, `s`, `ug`, `hug`, `pug`. São 8 tokens.

Continuamos fazendo isso até que a nossa lista atinja o tamanho desejado. Em tokenizadores reais, esse tamanho é definido previamente — por exemplo, 100.000 tokens.

Aqui fizemos três mesclagens (*merges*). Cada mesclagem é salva como uma regra, na ordem exata:

```text
Regra 1: u + g  -> ug
Regra 2: h + ug -> hug
Regra 3: p + ug -> pug
```

Agora, quando um novo trecho de texto chega, o tokenizador não conta mais nada. Ele simplesmente divide o texto em caracteres e aplica essas regras na mesma ordem.

Digamos que o texto novo seja `"pugs"`. O tokenizador trabalha da seguinte forma:

- Início: `p`, `u`, `g`, `s`
- Aplica a Regra 1: `p`, `ug`, `s`
- Aplica a Regra 2: nada para mesclar, pois `"h"` + `"ug"` não está presente aqui
- Aplica a Regra 3: `pug`, `s`
- Tokens finais: `pug`, `s`

Repare que a palavra `"pugs"` nunca apareceu no nosso texto de treinamento. Mesmo assim, obtivemos tokens cheios de significado.

**Nota:** Em muitos tokenizadores modernos, como os usados pelos modelos GPT, a lista inicial não é composta pelas letras do alfabeto, mas sim por todos os 256 valores possíveis de bytes. Todo caractere em qualquer idioma, todo emoji e todo símbolo é armazenado em bytes. Assim, o tokenizador jamais encontra algo desconhecido. Essa variante é chamada de **byte-level BPE** (BPE em nível de byte).

Mais um ponto importante: o tokenizador é treinado separadamente, antes de o LLM ser treinado. Assim que a lista de tokens fica pronta, ela é congelada. O LLM é então treinado usando essa lista congelada e nunca altera o tokenizador.

Agora, vamos voltar ao nosso tema.

## Vocabulário e IDs de Tokens (Token IDs)

**O vocabulário é a lista completa de todos os tokens que o tokenizador conhece.**

Cada token no vocabulário recebe um número único. Esse número é chamado de **Token ID** (ID do token).

Pense nele como um dicionário em que cada verbete tem um número de série. O tokenizador consulta o pedaço de texto, encontra o número de série correspondente e entrega esse número ao modelo.

Para o nosso pequeno exemplo anterior, o vocabulário fica assim:

| Token | Token ID |
| --- | --- |
| h | 0 |
| u | 1 |
| g | 2 |
| p | 3 |
| s | 4 |
| ug | 5 |
| hug | 6 |
| pug | 7 |

Assim, o texto `"pugs"` vira os tokens `pug`, `s` e, em seguida, os Token IDs `7`, `4`.

Esta é a jornada completa:

```text
Texto   -> Tokens        -> Token IDs
"pugs"  -> ["pug", "s"]  -> [7, 4]
```

Aqui, `[7, 4]` é o que efetivamente entra no LLM.

Mas por que o tamanho do vocabulário importa? Quando o LLM gera uma resposta, a cada passo ele [escolhe um token desse vocabulário](/blog/top-k-e-top-p-sampling-llms). Portanto, um vocabulário de 100.000 tokens significa que o modelo escolhe entre 100.000 opções a cada passo. Um vocabulário maior resulta em menos tokens por frase, porém deixa o modelo mais pesado. Um vocabulário menor deixa o modelo mais leve, mas gera sequências mais longas. Modelos reais escolhem um tamanho intermediário com base no seu caso de uso.

**Nota:** Dentro do modelo, cada Token ID é usado para consultar uma longa lista de números chamada [embedding](/blog/o-que-sao-embeddings). É ali que a compreensão real começa — assunto para outro artigo. Por enquanto, basta saber que a tokenização é a etapa que vem imediatamente antes disso.

Se você quiser se aprofundar em Tokenização, Fundamentos de LLMs e Funcionamento Interno de LLMs, construindo um Large Language Model do zero, confira o nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Decodificação: dos Tokens de volta para o Texto

Agora vamos ver como o texto sai do modelo.

O LLM não produz texto diretamente. Ele produz Token IDs, um de cada vez.

Digamos que o modelo produza `6`, `4`. O tokenizador consulta o vocabulário no sentido inverso:

- `6` é `hug`
- `4` é `s`

Em seguida, ele junta as partes: `"hugs"`.

Essa etapa reversa é chamada de **decodificação** (*decoding*). É exatamente o oposto do que fizemos antes.

```text
Token IDs -> Tokens        -> Texto
[6, 4]    -> ["hug", "s"]  -> "hugs"
```

É por isso que, quando [assistimos a um LLM digitando sua resposta na tela](/blog/token-streaming-em-llms), às vezes vemos metade de uma palavra aparecer primeiro e o restante logo depois. Isso é uma fronteira de token: o modelo produziu um token, o tokenizador o decodificou e ele foi exibido para nós.

**Mantenha-se atualizado:** Inscreva-se em nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Tokenização na prática com código

Vamos ver todo esse fluxo funcionando em código. Usaremos a biblioteca `tiktoken`, da OpenAI, que contém os tokenizadores utilizados pelos modelos da OpenAI.

```python
import tiktoken

encoding = tiktoken.get_encoding("cl100k_base")

token_ids = encoding.encode("I love learning")
print(token_ids)

text = encoding.decode(token_ids)
print(text)
```

Esse código imprimirá o seguinte resultado:

```text
[40, 3021, 6975]
I love learning
```

Aqui usamos `cl100k_base`, que é o nome de um tokenizador com cerca de 100.000 tokens em seu vocabulário. A função `encode` converte nosso texto em Token IDs. A função `decode` converte os Token IDs de volta em texto, devolvendo exatamente a mesma frase original.

Agora, vamos inspecionar qual pedaço de texto cada Token ID representa:

```python
for token_id in token_ids:
    print(token_id, "->", "[" + encoding.decode([token_id]) + "]")
```

A saída será:

```text
40 -> [I]
3021 -> [ love]
6975 -> [ learning]
```

Podemos observar claramente que o espaço está anexado à palavra, exatamente como discutimos antes: `" love"` é um único token e `" learning"` é outro token.

**Nota:** Os Token IDs exatos dependem do tokenizador escolhido. Um modelo diferente com outro tokenizador gerará números diferentes para a mesma frase.

## Tokens Especiais

Junto com os tokens extraídos do texto normal, o vocabulário conta com alguns **tokens especiais**. Eles não são palavras, mas sim sinais de controle.

Veja alguns dos mais importantes:

- **Fim de texto (*End of text*):** informa ao modelo que o texto terminou. Geralmente é escrito como `<|endoftext|>` ou `<eos>`. Quando o modelo produz esse token, ele [para de gerar texto](/blog/stop-tokens-em-llms).
- **Início de texto (*Beginning of text*):** marca onde o texto começa. Geralmente é escrito como `<bos>`.
- **Preenchimento (*Padding*):** um token de preenchimento usado para deixar várias entradas com o mesmo comprimento quando o modelo as processa em lote simultaneamente.
- **Marcadores de chat (*Chat markers*):** tokens que indicam onde a mensagem do usuário começa e termina, e onde a resposta do assistente se inicia. É assim que um modelo de chat sabe quem disse o quê.

Vale notar que um token especial nunca é produzido pela quebra de um texto comum. Ele é inserido intencionalmente pelo tokenizador ou pelo sistema que envolve o modelo.

## Como a Tokenização afeta os LLMs na prática

A tokenização acontece antes do modelo, e o modelo nunca consegue enxergar o que há dentro de um token. Esse único fato explica muitos comportamentos curiosos dos LLMs.

**Contagem de letras:** Digamos que perguntamos quantas vezes a letra `"r"` aparece na palavra `"strawberry"`. O tokenizador divide a palavra em algo como `"str"`, `"aw"`, `"berry"`. O modelo enxerga apenas três Token IDs; ele nunca vê as letras individuais. Por isso, precisa adivinhar de memória quantos `"r"` existem dentro daqueles pedaços — motivo pelo qual os LLMs às vezes erram perguntas desse tipo.

**Matemática com números:** O número `"12345"` pode ser dividido em pedaços como `"123"` e `"45"`. O modelo não vê cinco algarismos individuais, e sim dois tokens. Fazer somas sobre agrupamentos assim é muito mais difícil do que somar dígito por dígito.

**Custos e limites:** Todo LLM tem um limite de quantos tokens consegue ler de uma só vez. Isso é chamado de **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**. Além disso, a cobrança de uso de um LLM também é feita por token. Portanto, a quantidade de tokens define tanto o que cabe na memória quanto o custo da requisição.

**Outros idiomas:** A maioria dos tokenizadores é treinada em textos majoritariamente em inglês, garantindo tokens bem compactos para palavras inglesas. Já uma frase em hindi, tâmil ou japonês (e, em menor grau, outros idiomas além do inglês) é quebrada em muito mais pedaços pequenos. A mesma frase pode consumir várias vezes mais tokens nesses idiomas, o que encarece o uso e preenche a janela de contexto mais rapidamente.

**Código-fonte:** Espaços e indentação também são tokens. Quatro espaços de indentação podem virar um único token ou quatro tokens separados, dependendo do tokenizador. Isso influencia diretamente o quão bem um modelo lê e escreve código.

## Onde ela funciona bem e onde falha

Resumindo onde a tokenização por subpalavras funciona muito bem:

- Lida com qualquer entrada sem sofrer com o problema de palavras desconhecidas.
- Mantém as sequências curtas para textos comuns.
- Compartilha pedaços significativos entre palavras relacionadas, fazendo o modelo aprender mais rápido.
- Funciona para texto, código e diversos idiomas usando um único vocabulário.

E onde ela falha:

- Tarefas que exigem enxergar letras individuais, como contar letras ou inverter uma palavra.
- Cálculos matemáticos em números longos, pois os dígitos acabam agrupados de maneiras pouco naturais.
- Idiomas menos presentes nos textos de treinamento, que geram mais tokens — resultando em maior custo e menos espaço livre na janela de contexto.
- Qualquer palavra quebrada em um ponto estranho pode confundir o modelo, já que os pedaços resultantes não carregam o significado esperado.

Com isso, compreendemos o que é a tokenização em LLMs, como o BPE constrói o vocabulário, como o texto vira Token IDs e volta a ser texto, além dos cenários em que essa abordagem brilha e onde apresenta limitações.

## Perguntas Frequentes

### Todos os LLMs usam o mesmo tokenizador?

Não. Cada LLM possui o seu próprio tokenizador. Um modelo diferente com outro tokenizador gerará Token IDs diferentes para a mesma frase. Portanto, os números exatos obtidos sempre dependem de qual tokenizador estamos utilizando.

### O LLM altera seu tokenizador durante o treinamento?

Não. O tokenizador é treinado separadamente, antes do treinamento do LLM. Assim que a lista de tokens fica pronta, ela é congelada, e o LLM é treinado sobre essa lista fixa. O LLM nunca modifica o tokenizador.

### Quantas palavras equivalem a 100 tokens?

Em inglês, 100 tokens equivalem a cerca de 75 palavras. Uma regra prática simples é considerar que um token tem aproximadamente 4 caracteres, ou cerca de três quartos de uma palavra.

### Por que os LLMs têm dificuldade para contar letras em uma palavra?

Porque o modelo nunca enxerga as letras individuais. Uma palavra como `"strawberry"` é dividida em pedaços como `"str"`, `"aw"` e `"berry"`, e o modelo recebe apenas os seus Token IDs. Assim, ele precisa deduzir de memória quantas vezes determinada letra aparece dentro daqueles pedaços.

### Por que textos em hindi ou japonês usam mais tokens do que em inglês?

A maioria dos tokenizadores é treinada em corpora compostos majoritariamente por textos em inglês, de modo que palavras em inglês ganham tokens compactos. Uma frase em hindi, tâmil ou japonês acaba dividida em muitos pedaços menores, o que aumenta o custo e ocupa a janela de contexto mais rápido.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/tokenization-in-llms).
