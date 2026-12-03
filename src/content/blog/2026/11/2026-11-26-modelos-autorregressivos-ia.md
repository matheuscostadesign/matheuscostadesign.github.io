---
title: "Modelos Autorregressivos: o que são e como geram texto em IA"
description: "Um modelo autorregressivo gera uma parte por vez, como um token, prevendo o próximo passo com base em tudo o que já gerou até agora. O GPT funciona assim."
slug: modelos-autorregressivos-ia
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/autoregressive-models.webp
imageCaption: "Ilustração conceitual do loop de geração sequencial token por token em modelos autorregressivos de inteligência artificial"
comments: true
---

Um Modelo Autorregressivo é um modelo que gera uma parte por vez, como uma palavra, prevendo a próxima parte a partir de tudo o que já gerou até o momento. É exatamente assim que modelos no estilo GPT escrevem texto.

Neste artigo, vamos aprender sobre Modelos Autorregressivos, a família de modelos que geram uma parte de cada vez ao prever o próximo passo com base no passado.

Vamos abordar os seguintes tópicos:

- O que é um Modelo Autorregressivo?
- A Regra da Cadeia da Probabilidade
- O Loop de Geração
- Exemplo Numérico Passo a Passo
- Por que Modelos Estilo GPT são Autorregressivos
- Por que Modelos Autorregressivos Precisam de Causal Masking
- A Conexão com o KV Cache
- Geração Autorregressiva vs Não Autorregressiva
- Modelos Autorregressivos Populares que Devemos Conhecer
- Prós e Contras dos Modelos Autorregressivos
- Resumo Rápido

## O que é um Modelo Autorregressivo?

Antes de avançarmos, vamos entender rapidamente o que é um [**token**](/blog/tokenizacao-em-llms). Um token é um pequeno pedaço de texto que o modelo lê e escreve — pode ser uma palavra inteira, parte de uma palavra ou até mesmo um único caractere. Por exemplo, a frase `"I love AI"` pode ser dividida nos três tokens `"I"`, `"love"` e `"AI"`. Usaremos a palavra "token" ao longo de todo este artigo.

Agora, vamos decodificar o próprio nome.

**Autorregressivo = Auto (próprio) + Regressivo (prever a partir de valores passados)**

- **Auto** significa *próprio* (a si mesmo). O modelo usa suas próprias saídas anteriores como a próxima entrada.
- **Regressivo** significa *prever um valor a partir de valores passados*. Em palavras simples, olhamos para o histórico e prevemos o próximo número. Um exemplo simples: prever a temperatura de amanhã com base nas temperaturas dos últimos `7` dias.

Portanto, juntando os dois conceitos:

**Modelo Autorregressivo = Um modelo que prevê o próximo token a partir de todos os tokens anteriores, um passo de cada vez.**

Isso significa que o modelo olha para o passado e, a partir dele, prevê o próximo passo. Em seguida, ele adiciona esse novo passo ao passado e prevê o próximo novamente. Esse loop continua até que o modelo termine.

Digamos que temos a frase:

```text
"I love AI"
```

Um modelo de linguagem autorregressivo irá:

1. Ver `"I"` e prever `"love"`.
2. Ver `"I love"` e prever `"AI"`.
3. Ver `"I love AI"` e prever o próximo token (geralmente um [marcador de fim de frase](/blog/stop-tokens-em-llms)).

Aqui podemos enxergar o padrão. A cada etapa, o modelo usa todo o histórico acumulado até o momento para adivinhar o próximo token. Esse é o coração da ideia.

É exatamente assim [que o ChatGPT escreve uma frase](/blog/como-funciona-llm-large-language-model), que o WaveNet gera amostras de áudio e que o PixelCNN pinta uma imagem pixel por pixel.

Agora, a pergunta é: como escrevemos essa ideia em uma forma matemática precisa? A resposta é: a regra da cadeia da probabilidade.

## A Regra da Cadeia da Probabilidade

A ideia autorregressiva possui uma formulação matemática limpa. Usamos a regra da cadeia da probabilidade (*chain rule of probability*).

A regra da cadeia da probabilidade diz que a probabilidade conjunta (a probabilidade de todos os tokens ocorrerem juntos como uma sequência) de uma sequência completa pode ser escrita como um produto de probabilidades condicionais, conforme abaixo:

```text
P(x_1, x_2, ..., x_n) = P(x_1) * P(x_2 | x_1) * P(x_3 | x_1, x_2) * ... * P(x_n | x_1, x_2, ..., x_{n-1})
```

Aqui:

- `x_1, x_2, ..., x_n` são os tokens na sequência.
- `P(x_1, x_2, ..., x_n)` é a probabilidade conjunta da sequência inteira.
- `P(x_i | x_1, ..., x_{i-1})` é a probabilidade condicional (probabilidade sob uma condição) do `i`-ésimo token, dados todos os tokens anteriores.
- `*` significa multiplicação.
- `|` significa *dado que*. Portanto, `P(B | A)` lê-se como "a probabilidade de B dado A".

A ideia é simples. Para encontrar a probabilidade de uma frase inteira, multiplicamos a probabilidade de cada palavra condicionada a todas as palavras que vieram antes dela.

Vamos colocar isso em perspectiva com um pequeno exemplo. Suponha que nossa frase seja `"I love AI"`. Então:

```text
P("I love AI") = P("I") * P("love" | "I") * P("AI" | "I", "love")
```

Aqui podemos ver que cada termo do lado direito faz a mesma pergunta: dado tudo o que vi até agora, qual é a probabilidade da próxima palavra?

Essa é exatamente a pergunta que um modelo autorregressivo é treinado para responder.

Agora, vamos ver como esse loop funciona na prática.

## O Loop de Geração

A geração autorregressiva é um loop. O mesmo passo se repete várias e várias vezes, com o passado crescendo em um token a cada iteração.

Vamos observar o loop em um diagrama simples:

```text
              +-------------------------+
              | Tokens passados até aqui|
              +-------------------------+
                           |
                           v
              +-------------------------+
              |         Modelo          |
              |     Autorregressivo     |
              +-------------------------+
                           |
                           v
              +-------------------------+
              |  Probabilidades para o  |
              |      próximo token      |
              +-------------------------+
                           |
                           v
              +-------------------------+
              |  Amostrar / escolher um |
              |      próximo token      |
              +-------------------------+
                           |
                           v
              +-------------------------+
              |   Anexar ao passado e   |
              |     repetir o loop      |
              +-------------------------+
```

Aqui podemos ver os quatro movimentos de uma etapa de geração:

1. Alimentar o modelo com os tokens passados.
2. O modelo nos devolve uma probabilidade para cada próximo token possível.
3. Escolhemos um token a partir dessas probabilidades (isso é chamado de [sampling / amostragem](/blog/top-k-e-top-p-sampling-llms)).
4. Anexamos esse token ao passado e voltamos ao passo 1.

O loop roda até atingirmos um marcador de fim de frase ou até alcançarmos um comprimento máximo que definimos.

Em pseudocódigo, o loop se parece com isto:

```text
past = [start_token]

while not done:
    probs = model(past)
    next_token = sample(probs)
    past = past + [next_token]
    if next_token == end_token:
        done = True

output = past
```

Aqui temos um loop enxuto. Cada passagem pelo loop produz exatamente um token. Assim, para gerar `100` tokens, o modelo executa `100` vezes.

Esse é o preço que pagamos por sermos autorregressivos. A saída tem alta qualidade, pois cada novo token é condicionado a todo o passado, mas a geração é lenta, porque não podemos paralelizar entre os tokens. Voltarei a esse trade-off mais adiante no artigo.

Essa geração de um token por vez também é o que torna o streaming de tokens possível — no exato momento em que cada token é produzido, uma aplicação pode enviá-lo ao usuário em vez de esperar pela resposta inteira. Temos um artigo sobre [como funciona o Token Streaming](/blog/token-streaming-em-llms) que explica isso passo a passo.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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

Agora, vamos rodar esse loop com números reais.

## Exemplo Numérico Passo a Passo

A melhor maneira de aprender isso é por meio de um exemplo. Digamos que nosso modelo tenha um vocabulário minúsculo de apenas `5` palavras:

```text
vocab = ["I", "love", "AI", "code", "<end>"]
```

Começamos a geração com o primeiro token `"I"` e executaremos o loop por algumas etapas.

Estou usando números redondos e simples aqui para facilitar o entendimento. Modelos reais trabalham com vocabulários de `50.000+` tokens, mas a lógica é exatamente a mesma.

**Passo 1: Prever o próximo token após `"I"`.**

Entregamos o passado `["I"]` ao modelo. O modelo retorna uma probabilidade para cada palavra do vocabulário, como abaixo:

```text
P(next | "I") =
  "I"     -> 0.05
  "love"  -> 0.60
  "AI"    -> 0.15
  "code"  -> 0.15
  "<end>" -> 0.05
```

Aqui podemos notar que todas as probabilidades somam `1.0` (`100%`). O modelo considera que `"love"` é a próxima palavra mais provável, com `P("love" | "I") = 0.60`.

Agora, amostramos um token dessa distribuição. A amostragem pode ser tão simples quanto escolher o token de maior probabilidade (chamado de *[greedy decoding](/blog/greedy-decoding-vs-beam-search)*), ou pode ser mais aleatória (chamada de *[amostragem com temperatura / temperature sampling](/blog/temperatura-em-llms-como-funciona)*). Neste exemplo, vamos usar a abordagem greedy e escolher a maior probabilidade. Escolhemos `"love"`. Nosso passado passa a ser `["I", "love"]`.

**Passo 2: Prever o próximo token após `"I love"`.**

Entregamos o passado `["I", "love"]` ao modelo. Agora o modelo usa tanto `"I"` quanto `"love"` para decidir:

```text
P(next | "I", "love") =
  "I"     -> 0.05
  "love"  -> 0.05
  "AI"    -> 0.70
  "code"  -> 0.15
  "<end>" -> 0.05
```

Aqui, a probabilidade de `"AI"` salta para `0.70`. Como o modelo agora já viu `"love"` também, e `"I love AI"` é uma frase comum, o modelo pende fortemente para `"AI"`.

Fazemos a amostragem e escolhemos `"AI"`. Nosso passado se torna `["I", "love", "AI"]`.

**Passo 3: Prever o próximo token após `"I love AI"`.**

Entregamos o passado `["I", "love", "AI"]` ao modelo:

```text
P(next | "I", "love", "AI") =
  "I"     -> 0.05
  "love"  -> 0.05
  "AI"    -> 0.05
  "code"  -> 0.05
  "<end>" -> 0.80
```

Aqui, o modelo entende que a frase está completa, e `<end>` recebe a maior probabilidade, de `0.80`.

Fazemos a amostragem e escolhemos `<end>`. O loop para.

**Passo 4: Calcular a probabilidade da frase completa.**

Usando a regra da cadeia da probabilidade:

```text
P("I love AI <end>")
= P("I") * P("love" | "I") * P("AI" | "I", "love") * P("<end>" | "I", "love", "AI")
```

Digamos que `P("I") = 0.20` (a probabilidade de começar com `"I"`). Então:

```text
P("I love AI <end>") = 0.20 * 0.60 * 0.70 * 0.80 = 0.0672
```

Aqui podemos ver que a probabilidade da frase inteira é apenas o produto da probabilidade de cada etapa. Isso é exatamente o que a regra da cadeia da probabilidade nos disse no início. O modelo nunca calcula a probabilidade conjunta completa de uma só vez. Ele a constrói gradualmente, um token de cada vez. Essa é a essência de um modelo autorregressivo.

Vamos conectar tudo isso à família de modelos sobre a qual ouvimos falar todos os dias.

## Por que Modelos Estilo GPT são Autorregressivos

O **GPT (Generative Pre-trained Transformer)** é autorregressivo por design. A primeira palavra, [*Generative* (Generativo)](/blog/o-que-e-ia-generativa), é a chave. Modelos de linguagem como Claude, Gemini e LLaMA são todos autorregressivos, e todos são Transformers [decoder-only](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers) (apenas decodificador).

Um modelo estilo GPT é [treinado em uma única tarefa simples](/blog/pre-treinamento-llm-como-funciona): dados os tokens passados, prever o próximo token.

É só isso. Apenas previsão do próximo token, repetidas vezes, sobre quantidades gigantescas de texto.

Portanto, quando fazemos uma pergunta ao ChatGPT, eis o que acontece em alto nível:

1. Nosso prompt é o `past` (passado) inicial.
2. O modelo prevê o próximo token.
3. O novo token é anexado ao passado.
4. O modelo prevê o próximo token novamente.
5. Isso se repete até que o modelo decida parar.

Esse é o mesmo loop autorregressivo que acabamos de ver. O GPT é autorregressivo por concepção. É por isso que modelos estilo GPT conseguem continuar escrevendo pelo tempo que deixarmos — eles sempre têm um *passado* para consultar e sempre sabem como prever mais um token a partir dele.

Se quisermos nos aprofundar em como o Transformer funciona por dentro dos modelos estilo GPT, podemos ler [Decodificando a Arquitetura Transformer](/blog/arquitetura-transformer-como-funciona).

Para aprender Fundamentos de LLMs, Funcionamento Interno de LLMs e como construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora surge uma dúvida natural. Se o modelo só olha para o passado, como garantimos que ele não espie acidentalmente o futuro durante o treinamento? É aqui que o *causal masking* (mascaramento causal) entra em cena.

## Por que Modelos Autorregressivos Precisam de Causal Masking

Durante o treinamento, um modelo autorregressivo vê a frase inteira de uma só vez, mas ainda precisa prever cada token usando apenas os tokens que vieram antes dele. O modelo jamais pode espiar os tokens futuros. Se fizer isso, o treinamento quebra — o modelo simplesmente copia a resposta em vez de aprender a prevê-la.

É aí que entra o **Causal Masking** (mascaramento causal) para salvar o dia. O causal masking é um truque simples dentro da camada de atenção que esconde os tokens futuros de cada posição.

Digamos que temos a frase `"I love AI"`. Durante o treinamento:

- Quando o modelo está prevendo o token na posição `1` (`"love"`), ele pode olhar apenas para a posição `0` (`"I"`).
- Quando o modelo está prevendo o token na posição `2` (`"AI"`), ele pode olhar para as posições `0` e `1` (`"I"`, `"love"`).
- E assim por diante.

Essa regra é aplicada dentro do mecanismo de atenção definindo as pontuações de atenção (*attention scores*) das posições futuras como um número extremamente pequeno (infinito negativo), de modo que, após o softmax, o peso de atenção delas se torne `0`. Aqui, [**softmax**](/blog/funcao-softmax-machine-learning) é uma função que transforma uma lista de pontuações brutas em probabilidades que somam `1.0`. Quando passamos infinito negativo para uma posição, essa posição recebe probabilidade `0`, o que significa que ela é completamente ignorada.

A máscara se parece com o esquema abaixo para uma frase de `3` tokens:

```text
            "I"     "love"   "AI"
"I"      [   1        0        0   ]
"love"   [   1        1        0   ]
"AI"     [   1        1        1   ]
```

Aqui, `1` significa "permitido olhar" e `0` significa "bloqueado". A primeira linha é para o token `"I"` — ele só pode olhar para si mesmo. A segunda linha é para `"love"` — ele pode olhar para `"I"` e para si mesmo. A terceira linha é para `"AI"` — ele pode olhar para todos os três. O triângulo superior está cheio de `0`s, motivo pelo qual isso é chamado de *máscara triangular*.

Ou seja, o modelo é forçado a se comportar de forma autorregressiva mesmo quando enxerga a frase inteira de uma vez durante o treinamento.

**Nota:** Durante o treinamento, o modelo vê a frase completa de uma só vez, e o causal masking impõe a regra autorregressiva. Durante a inferência (geração), o modelo produz um token de cada vez, então a regra é imposta naturalmente — não existe token futuro para espiar. O mesmo modelo, dois comportamentos ligeiramente diferentes.

Temos um artigo detalhado sobre [Causal Masking na Atenção](https://outcomeschool.com/blog/causal-masking-in-attention) que explica esse mecanismo em profundidade.

Agora, vamos ver outra consequência importante de ser autorregressivo.

## A Conexão com o KV Cache

A geração autorregressiva é lenta porque o modelo é executado uma vez por token. Para uma saída de `1.000` tokens, o modelo roda `1.000` vezes.

E aqui está a parte dolorosa. A cada etapa, o modelo olha para todo o passado. Se o passado tiver `999` tokens, a camada de atenção precisaria calcular Keys (Chaves) e Values (Valores) para todos os `999` tokens, além do novo token. Isso é trabalho repetido, porque já calculamos essas Keys e Values nas etapas anteriores.

É então que o [KV Cache](/blog/kv-cache-em-llms) entra em cena. A ideia é simples: armazenar as Keys e Values das etapas anteriores e reutilizá-las na próxima etapa. Calculamos a Key e o Value apenas para o token novo, sem recalcular todos os antigos novamente.

Essa memória armazenada é chamada de **KV Cache** — onde K significa Key e V significa Value. Temos um artigo detalhado sobre [KV Cache em LLMs](/blog/kv-cache-em-llms) que aprofunda esse tema.

Vamos colocar isso em perspectiva com números reais. Suponha que estamos gerando `1.000` tokens. Sem KV Cache, na etapa `t` recalculamos Keys e Values para todos os `t` tokens passados. Ao longo de todas as `1.000` etapas, isso soma aproximadamente `1 + 2 + 3 + ... + 1000 = 500.500` unidades de trabalho de Key/Value. Com KV Cache, a cada etapa calculamos a Key e o Value apenas para o novo token, de modo que o trabalho total de Key/Value cai para aproximadamente `1.000` unidades.

Isso significa que o KV Cache transforma cerca de `500.500` unidades de trabalho redundante de Key/Value em cerca de `1.000` unidades. Trata-se de um ganho de velocidade imenso, e ele existe justamente porque o modelo é autorregressivo.

Tenho certeza de que agora fica claro por que o KV Cache existe. Ele existe porque a geração autorregressiva tem um formato muito específico — o passado não muda entre as etapas, apenas um novo token é adicionado. Portanto, fazemos cache do passado.

Agora, vamos comparar a geração autorregressiva com o outro lado da moeda.

## Geração Autorregressiva vs Não Autorregressiva

A geração autorregressiva é sequencial. Produzimos um token, depois o próximo, depois o próximo. Cada token depende de todos os tokens anteriores.

A geração não autorregressiva é paralela. O modelo tenta produzir vários tokens ao mesmo tempo, de uma só vez, sem esperar pelos anteriores.

Vou organizar em tabela as diferenças entre geração Autorregressiva e Não Autorregressiva para facilitar sua compreensão e ajudar você a decidir qual usar de acordo com seu caso de uso.

| Aspecto | Autorregressiva | Não Autorregressiva |
| --- | --- | --- |
| Ordem de geração | Um token por vez, da esquerda para a direita | Muitos tokens de uma vez, em paralelo |
| Cada token depende de | Todos os tokens anteriores | Dependência limitada ou nula de outros tokens gerados |
| Velocidade | Lenta (uma execução do modelo por token) | Rápida (uma execução do modelo para vários tokens) |
| Qualidade | Geralmente superior, texto fluente | Geralmente inferior, pode produzir tokens repetidos ou fora de contexto |
| Treinamento | Simples — apenas previsão do próximo token | Objetivos mais complexos |
| Exemplos | GPT, WaveNet, PixelCNN | Alguns modelos de tradução, decodificadores paralelos |

Um [Variational Autoencoder (VAE)](https://outcomeschool.com/blog/variational-autoencoders) é um exemplo clássico de modelo generativo não autorregressivo — ele produz uma saída inteira de uma só vez fazendo amostragem de um espaço latente suave, em vez de gerar pedaço por pedaço. Uma [Generative Adversarial Network (GAN)](https://outcomeschool.com/blog/generative-adversarial-networks) é outro exemplo não autorregressivo — duas redes competem para produzir uma imagem inteira de uma vez, novamente sem gerar parte por parte.

Especificamente para texto, a principal abordagem não autorregressiva é o Diffusion Language Model (Modelo de Linguagem por Difusão), que preenche e refina a frase inteira em paralelo em vez de um token por vez. Temos um artigo sobre [como funcionam os Diffusion Language Models (DLMs)](https://outcomeschool.com/blog/how-do-diffusion-language-models-dlms-work) que cobre esse processo de ponta a ponta.

Agora, vamos ver onde os modelos autorregressivos são utilizados.

## Modelos Autorregressivos Populares que Devemos Conhecer

Os modelos autorregressivos não servem apenas para texto. A mesma ideia de gerar um passo por vez aplica-se a qualquer tipo de sequência. Vamos conhecer alguns exemplos populares.

**1. Modelos de linguagem (família GPT).** O exemplo mais famoso. O modelo gera texto um token por vez, condicionado ao prompt e a tudo o que foi gerado até o momento.

**2. PixelCNN (geração de imagens).** O modelo gera uma imagem um pixel de cada vez. Cada novo pixel é previsto a partir dos pixels acima e à esquerda dele. A imagem é a *sequência*.

**3. WaveNet (geração de áudio).** O modelo gera áudio bruto uma amostra (*sample*) de cada vez. Um áudio amostrado a `16.000` amostras por segundo significa que o modelo roda `16.000` vezes para produzir apenas `1` segundo de áudio. Lento, porém de altíssima qualidade.

**4. Modelos de geração de música.** Muitos modelos musicais geram notas uma de cada vez, condicionadas a todas as notas anteriores, exatamente como palavras em uma frase.

Aqui podemos perceber o padrão em comum. Não importa qual seja o dado — texto, pixels, amostras de áudio ou notas musicais —, se pudermos organizá-lo como uma sequência, podemos aplicar a ideia autorregressiva sobre ele.

Temos um programa completo sobre IA Generativa — Modelos Autorregressivos, Modelos de Difusão e Variational Autoencoders (VAEs) — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora, vamos analisar os trade-offs.

## Prós e Contras dos Modelos Autorregressivos

Vamos entender o que ganhamos e o que perdemos ao adotar a abordagem autorregressiva.

Do lado positivo, a saída é coerente e fluente, porque o modelo utiliza todo o passado em cada etapa. O objetivo de treinamento também é o mais simples possível — basta prever o próximo token. O comprimento também é flexível: o modelo pode continuar gerando pelo tempo que quisermos, e nós controlamos quando parar. Mais uma grande vantagem: um único modelo de linguagem autorregressivo consegue fazer tradução, sumarização, resposta a perguntas, geração de código e diversas outras tarefas. Um único modelo, múltiplos trabalhos.

Do lado difícil, a geração é lenta. Precisamos produzir os tokens um por um. Para gerar `100` tokens, o modelo roda `100` vezes. O tempo de espera também cresce proporcionalmente ao tamanho da saída: uma resposta de `1.000` tokens leva cerca de `10x` mais tempo para ser gerada do que uma resposta de `100` tokens. Além disso, existe o [problema de acúmulo de erros (*error compounding*)](https://outcomeschool.com/blog/teacher-forcing). Um token ruim logo no início pode prejudicar toda a saída, pois cada token posterior é condicionado a ele. Se o token `5` estiver errado, os tokens `6`, `7`, `8` e assim por diante serão todos condicionados a um passado incorreto. Também não conseguimos paralelizar a geração: o token `t+1` não pode ser calculado antes que o token `t` seja conhecido.

Para suavizar esses problemas, utilizamos técnicas como KV Cache, [Speculative Decoding](/blog/speculative-decoding-em-llms) e melhores estratégias de amostragem. Temos um artigo detalhado sobre o [Medusa](https://outcomeschool.com/blog/decoding-medusa), que explica como um modelo pode adivinhar vários de seus próximos tokens em uma única passagem, e outro sobre o [EAGLE](https://outcomeschool.com/blog/decoding-eagle), que torna esses palpites mais precisos ao rascunhar no nível de features. Ainda assim, o trade-off central — geração mais lenta em troca de maior qualidade — é intrínseco à própria ideia autorregressiva.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **Modelo Autorregressivo.** Um modelo que prevê o próximo token usando todos os tokens anteriores, um passo de cada vez.
- **Auto + Regressivo.** *Auto* significa próprio, *regressivo* significa prever a partir de valores passados. Assim, o modelo usa suas próprias saídas anteriores para prever a próxima.
- **Regra da cadeia da probabilidade.** `P(x_1, ..., x_n) = P(x_1) * P(x_2 | x_1) * ... * P(x_n | x_1, ..., x_{n-1})`. A matemática por trás da geração autorregressiva.
- **Loop de geração.** Alimentar com o passado, obter probabilidades, amostrar um token, anexar, repetir.
- **Modelos estilo GPT.** Treinados puramente na previsão do próximo token. São autorregressivos por design.
- **Causal masking.** Esconde os tokens futuros durante o treinamento para forçar o modelo a ser autorregressivo.
- **KV Cache.** Armazena em cache as Keys e Values dos tokens passados, de forma que cada nova etapa calcule Key e Value apenas para o novo token. Para `1.000` tokens, isso reduz cerca de `500.500` unidades de trabalho redundante para cerca de `1.000` unidades. Existe por causa do formato autorregressivo.
- **Autorregressivo vs Não Autorregressivo.** O autorregressivo é sequencial e de alta qualidade. O não autorregressivo é paralelo e mais rápido, mas a qualidade frequentemente sofre.
- **Casos de uso.** Texto (GPT), imagens (PixelCNN), áudio (WaveNet), música. Qualquer dado que possa ser visto como uma sequência.
- **Trade-off.** Alta qualidade e treinamento simples, ao custo de uma geração lenta e sequencial.

Agora compreendemos como funcionam os Modelos Autorregressivos.

## Perguntas Frequentes

### Quando um modelo autorregressivo para de gerar?

Um modelo autorregressivo para quando produz um marcador de fim de frase ou quando atinge um comprimento máximo definido por nós. Até lá, o loop continua rodando: ele recebe os tokens passados, escolhe um próximo token, anexa-o à sequência e repete o processo.

### Por que respostas mais longas de um LLM demoram mais para serem geradas?

O modelo executa uma vez por token, portanto o tempo de espera cresce conforme o tamanho da saída. Para gerar 100 tokens, o modelo roda 100 vezes. Uma resposta de 1.000 tokens leva aproximadamente 10x mais tempo do que uma resposta de 100 tokens, pois o token t+1 não pode ser calculado antes que o token t seja conhecido.

### O que é greedy decoding em modelos autorregressivos?

Greedy decoding significa escolher o token de maior probabilidade em todas as etapas. É a maneira mais simples de amostrar o próximo token a partir das probabilidades do modelo. A amostragem também pode ser mais aleatória, o que é chamado de amostragem com temperatura (*temperature sampling*).

### Um único token errado pode estragar o restante da saída?

Sim. Isso é chamado de problema de acúmulo de erros (*error compounding*). Cada token posterior é condicionado aos anteriores, de modo que um token ruim no início pode prejudicar toda a resposta. Se o token 5 estiver incorreto, os tokens 6, 7, 8 e assim por diante serão todos condicionados a um passado errado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/autoregressive-models).
