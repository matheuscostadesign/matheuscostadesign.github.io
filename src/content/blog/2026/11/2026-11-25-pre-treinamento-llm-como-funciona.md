---
title: "Pré-treinamento de LLMs: como funciona a etapa de pretraining"
description: "Entenda como funciona o pré-treinamento de LLMs, a maior etapa de criação do modelo, prevendo o próximo token para aprender linguagem, fatos e raciocínio."
slug: pre-treinamento-llm-como-funciona
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/llm-pretraining.webp
imageCaption: "Ilustração conceitual da etapa de pré-treinamento de LLMs, transformando grandes volumes de texto em conhecimento linguístico"
comments: true
---

O pré-treinamento (pretraining) é a primeira e maior etapa na construção de um LLM, na qual o modelo lê uma quantidade colossal de texto e aprende a prever a próxima palavra repetidas vezes. Ao fazer isso bilhões de vezes, ele aprende linguagem, fatos e padrões de raciocínio.

Neste artigo, vamos aprender como funciona o pré-treinamento. Também veremos qual jogo simples o modelo joga durante essa etapa, de onde vem o texto de treinamento e como ele é limpo, como o modelo aprende com seus erros, por que ele precisa de tantos dados e poder computacional, o que obtemos ao final do pré-treinamento e como ele se diferencia das etapas que vêm depois.

Vamos abordar os seguintes tópicos:

- O que é pré-treinamento?
- Por que se chama "pré"-treinamento?
- O jogo simples: prever a próxima palavra
- Por que não são necessários rótulos humanos
- Etapa 1: Coletando o texto
- Etapa 2: Limpando o texto
- Etapa 3: Dividindo o texto em tokens
- Etapa 4: O loop de treinamento
- Um pequeno exemplo de aprendizado com um erro
- Por que o pré-treinamento precisa de tantos dados e computação?
- O que obtemos após o pré-treinamento?
- O que vem depois do pré-treinamento?
- Pré-treinamento vs Fine-tuning

## O que é pré-treinamento?

Dentro de um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model), existem bilhões de números chamados **pesos (weights)**. Esses pesos armazenam tudo o que o modelo sabe. Bem no início, esses números são aleatórios, então o modelo não sabe nada. Ele escreve apenas coisas sem sentido.

Portanto, a pergunta é: como um modelo cheio de números aleatórios se transforma em um modelo capaz de escrever redações, responder perguntas e programar?

A resposta é: treinamento. E a primeira e maior parte desse treinamento é chamada de pré-treinamento.

**O pré-treinamento é a etapa em que um modelo lê uma quantidade massiva de texto geral e aprende a prever a próxima palavra. Isso dá ao modelo uma compreensão ampla da linguagem e do mundo.**

O pré-treinamento é como a educação escolar do modelo. Antes de uma pessoa se tornar médica ou advogada, ela primeiro vai à escola e aprende leitura, escrita, matemática, ciências e conhecimentos gerais. O pré-treinamento é essa escolaridade geral para o modelo.

## Por que se chama "pré"-treinamento?

"Pré" significa "antes". Portanto, o pré-treinamento é o treinamento que acontece antes de todo o resto.

Depois do pré-treinamento, o modelo passa por mais etapas de treinamento para se tornar um assistente útil. Essas etapas posteriores são menores e mais focadas. O pré-treinamento vem primeiro e constrói a base sobre a qual todo o restante se apoia.

```text
    Modelo aleatório
    (não sabe nada)
           ↓
  [ Pré-treinamento ]
           ↓
      Modelo base
   (conhece linguagem)
           ↓
[ Treinamento posterior ]
           ↓
      Assistente
   (como o ChatGPT)
```

O modelo que obtemos logo após o pré-treinamento é chamado de **modelo base (base model)**. Veremos o modelo base em detalhes mais adiante neste artigo.

## O jogo simples: prever a próxima palavra

Agora, vamos entender o que o modelo realmente faz durante o pré-treinamento.

O modelo joga um único jogo muito simples repetidas vezes: **adivinhar a próxima palavra.**

Digamos que o modelo veja esta frase:

```text
O gato sentou sobre o ___
```

O modelo precisa [adivinhar o que vem a seguir](/blog/modelos-autorregressivos-ia). Um bom palpite é "tapete". Um palpite ruim é "banana".

Para acertar a próxima palavra repetidamente, em todos os tipos de texto, o modelo é forçado a aprender muitas coisas:

- Para completar "A capital da França é ___", o modelo precisa aprender fatos.
- Para completar "Ela estava com muita fome, então ela ___", o modelo precisa aprender causa e efeito.
- Para completar "2 + 3 = ___", o modelo precisa aprender um pouco de matemática.
- Para completar uma linha de código Python, o modelo precisa aprender programação.
- Para completar uma frase em hindi, o modelo precisa aprender hindi.

Assim, ao jogar esse único jogo em uma escala gigantesca, o modelo acaba aprendendo gramática, fatos, padrões de raciocínio, programação e muito mais.

**Nota:** Na prática, o modelo prevê o próximo **[token](/blog/tokenizacao-em-llms)**, e não a próxima palavra. Um token é um pequeno pedaço de texto, como uma palavra inteira ou parte de uma palavra. Veremos os tokens daqui a pouco. Por enquanto, podemos pensar em um token como uma palavra, apenas para facilitar o entendimento.

## Por que não são necessários rótulos humanos

No estilo tradicional de Machine Learning, humanos fornecem ao modelo as respostas corretas. Por exemplo, para ensinar um modelo a identificar gatos em fotos, humanos precisam rotular milhares de fotos como "gato" ou "não gato". Isso é lento e caro.

Mas o pré-treinamento não precisa de nenhum humano rotulando nada. A resposta correta já está dentro do próprio texto.

Vamos pegar a frase: "O gato sentou sobre o tapete."

A partir dessa única frase, podemos criar várias perguntas de treino automaticamente, como abaixo:

```text
Entrada                       Próxima palavra correta
"O"                      ---> "gato"
"O gato"                 ---> "sentou"
"O gato sentou"          ---> "sobre"
"O gato sentou sobre"    ---> "o"
"O gato sentou sobre o"  ---> "tapete"
```

Aqui podemos ver que cada palavra na frase se torna a resposta correta para as palavras anteriores a ela. Ninguém precisou escrever essas respostas. O próprio texto as fornece.

Podemos escrever o código para gerar essas perguntas de treino da seguinte forma:

```text
tokens = ["O", "gato", "sentou", "sobre", "o", "tapete"]

for i in range(1, len(tokens)):
    context = tokens[:i]
    target = tokens[i]
    print(context, "->", target)
```

Aqui, temos uma lista de tokens. Em cada iteração do loop, `context` armazena todos os tokens antes da posição `i`, e `target` armazena o token na posição `i`, que é o próximo token correto. Isso imprimirá o seguinte:

```text
['O'] -> gato
['O', 'gato'] -> sentou
['O', 'gato', 'sentou'] -> sobre
['O', 'gato', 'sentou', 'sobre'] -> o
['O', 'gato', 'sentou', 'sobre', 'o'] -> tapete
```

Apenas cinco linhas de código, e uma única frase nos deu cinco perguntas de treino com as respostas corretas.

Repare que o contexto é sempre o texto real, nunca o próprio palpite do modelo. Existe um artigo sobre [Teacher Forcing em Modelos de Sequência](https://outcomeschool.com/blog/teacher-forcing) que explica por que treinar com as palavras anteriores corretas faz diferença.

Essa forma de aprendizado, em que os próprios dados criam suas respostas, é chamada de **[aprendizado autossupervisionado (self-supervised learning)](https://outcomeschool.com/blog/self-supervised-learning)**.

Isso significa que qualquer texto pode ser usado para treinamento sem que ninguém precise rotulá-lo. É por isso que conseguimos treinar em trilhões de tokens.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Etapa 1: Coletando o texto

Agora, vamos ver o processo de pré-treinamento passo a passo.

Primeiro, precisamos de uma quantidade gigantesca de texto. Esse texto vem de diversas fontes:

- Páginas web coletadas da internet pública. Uma coleção pública muito popular é o **Common Crawl**, que salva cópias de páginas da web há muitos anos.
- Livros.
- Wikipédia e outras enciclopédias.
- Código-fonte de sites públicos de repositórios de código.
- Artigos científicos.
- Textos em diversos idiomas.

O volume é descomunal. LLMs modernos são treinados em trilhões de tokens. Por exemplo, a Meta divulgou que seus modelos Llama 3 foram pré-treinados em mais de 15 trilhões de tokens.

Para ter uma ideia do tamanho disso, se uma pessoa lesse um livro por dia, não terminaria sequer uma fração minúscula desse texto durante toda a sua vida.

## Etapa 2: Limpando o texto

Porém, a internet contém muito texto de baixa qualidade. Se treinarmos o modelo com texto de baixa qualidade, ele aprenderá padrões de baixa qualidade.

Por isso, antes do treinamento, o texto passa por uma limpeza. As etapas comuns de limpeza incluem:

- **Remoção de duplicatas:** A mesma página frequentemente aparece várias vezes. Textos repetidos fazem o modelo memorizar em vez de aprender, então mantemos apenas uma cópia.
- **Remoção de texto de baixa qualidade:** Spam, páginas quebradas, listas aleatórias de palavras-chave e páginas com muito pouco conteúdo real são filtrados.
- **Remoção de conteúdo prejudicial:** Textos tóxicos e inseguros são filtrados ao máximo possível.
- **Remoção de informações privadas:** Dados como números de telefone e endereços de e-mail são removidos ou mascarados.
- **Balanceamento da mistura:** A equipe decide quanto dos dados finais virá de páginas da web, livros, código, matemática e outros idiomas.

**Muito importante:** A qualidade dos dados importa tanto quanto a quantidade. Uma quantidade menor de texto limpo e de alta qualidade frequentemente ensina o modelo melhor do que um volume maior de texto desorganizado. A limpeza também ajuda a barrar páginas maliciosas publicadas propositalmente por invasores — temos um artigo detalhado sobre [envenenamento de dados (data poisoning) em IA](/blog/data-poisoning-envenenamento-de-dados-ia) que cobre esse tema de ponta a ponta.

## Etapa 3: Dividindo o texto em tokens

O modelo não entende letras ou palavras diretamente. Ele entende apenas números. Então, o texto é dividido em tokens, e cada token recebe um número de identificação (ID).

```text
"Pré-treinamento é poderoso"
              ↓
["Pré", "-treinamento", " é", " poderoso"]
              ↓
[ 4721,      8812,      318,     3665 ]
```

Aqui, para fins de exemplo, os números de ID são fictícios. Cada modelo possui sua própria lista fixa de tokens chamada **vocabulário**, e cada token do vocabulário tem seu próprio ID.

Palavras comuns geralmente se tornam um único token. Palavras raras ou longas são divididas em pedaços menores. Dessa forma, o modelo consegue lidar com qualquer palavra, mesmo uma palavra que nunca viu antes. Temos um artigo detalhado sobre [Byte Pair Encoding (BPE)](/blog/byte-pair-encoding-bpe-llms) que explica passo a passo como essa divisão funciona.

## Etapa 4: O loop de treinamento

O modelo é uma grande **[rede neural](/blog/redes-neurais-o-que-sao-como-funcionam)**, composta por muitas camadas de operações matemáticas simples que aprendem padrões a partir de exemplos. Ele aprende por meio de um loop que se repete milhões de vezes.

**Passo A:** Pegamos um trecho de texto dos nossos dados limpos, por exemplo, "O gato sentou sobre o".

**Passo B:** O modelo dá um palpite. Ele não escolhe apenas uma palavra. Ele atribui uma **probabilidade** para cada token do seu vocabulário. Todas essas probabilidades juntas somam 1. Digamos que, em certo momento do treinamento, os palpites fiquem assim:

```text
Próximo token   Probabilidade
"tapete"        0.10
"chão"          0.08
"banana"        0.05
...             ...
```

**Passo C:** Verificamos o quão errado foi o palpite. A próxima palavra correta no texto real é "tapete". Então, olhamos qual probabilidade o modelo atribuiu a "tapete". Se ele deu uma probabilidade alta, foi bem. Se deu uma probabilidade baixa, foi mal.

Essa pontuação de "o quão errado" é chamada de **[loss (perda)](https://outcomeschool.com/blog/math-behind-cross-entropy-loss)**. Uma loss menor significa um palpite melhor.

**Passo D:** Ajustamos os pesos. O modelo altera levemente seus bilhões de pesos para que, na próxima vez, atribua uma probabilidade um pouco maior a "tapete" nesse tipo de frase. O método que descobre quais pesos alterar e em quanto alterá-los é chamado de **[backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation)**. O método que efetivamente aplica essas pequenas mudanças é chamado de **[gradiente descendente (gradient descent)](/blog/gradiente-descendente-como-funciona)**.

A ideia é simples: **encontre o erro e dê um pequeno empurrão em cada peso na direção que reduz esse erro.**

**Passo E:** Repetimos os passos A até D com o próximo trecho de texto, e o próximo, e o próximo, ao longo de trilhões de tokens.

```text
      Pegar texto
           ↓
Adivinhar próximo token
           ↓
     Medir a loss
           ↓
    Ajustar pesos
           ↓
Repetir com o próximo texto
```

Na prática, o modelo não aprende uma frase por vez. Ele aprende a partir de um grande grupo de trechos de texto simultaneamente, chamado de **[batch](/blog/epoch-batch-size-iteracao-machine-learning)**. Isso torna o treinamento muito mais rápido em chips poderosos.

## Um pequeno exemplo de aprendizado com um erro

A melhor maneira de entender isso é acompanhando um exemplo. Vamos observar uma única frase ao longo de algumas rodadas de treinamento. Os números são fictícios apenas para fins didáticos.

Frase: "O gato sentou sobre o ___". Resposta correta: "tapete".

```text
Rodada 1:   P("tapete") = 0.01  ---> muito errado, loss alta   ---> ajuste grande
Rodada 2:   P("tapete") = 0.05  ---> ainda errado              ---> ajuste moderado
Rodada 3:   P("tapete") = 0.20  ---> melhorando                ---> ajuste menor
...
Rodada N:   P("tapete") = 0.60  ---> bom palpite, loss baixa   ---> ajuste minúsculo
```

Aqui podemos notar que a probabilidade da palavra correta sobe gradualmente e a loss cai gradualmente.

Mas o modelo não está apenas memorizando essa única frase. Os mesmos pesos são compartilhados entre todas as frases. Portanto, enquanto aprende que gatos sentam sobre tapetes, o modelo também aprende que cachorros sentam sobre tapetes, que "sobre o" costuma ser seguido por um lugar ou objeto, e muitos outros padrões semelhantes. Cada atualização ajuda com milhões de outras frases também.

Ele também nunca chega a 1.0 para "tapete", e isso está correto. Um gato também pode sentar sobre o chão, o sofá ou a cama. Um bom modelo aprende uma distribuição sensata de probabilidades, e não uma única resposta fixa.

Para aprender Loss Functions, Backpropagation e Gradient Descent em profundidade, e construir um Large Language Model (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que o pré-treinamento precisa de tantos dados e computação?

Agora, a próxima grande pergunta é: por que o pré-treinamento exige recursos tão gigantescos?

**Motivo 1: A linguagem é imensa.** Para conhecer fatos sobre o mundo inteiro, vários idiomas, programação e matemática, o modelo precisa ver uma quantidade muito grande de textos variados.

**Motivo 2: O modelo é imenso.** Um modelo com bilhões de pesos precisa de muitos exemplos para ajustar bem todos esses números.

**Motivo 3: Cada token custa computação.** Para cada token, o modelo executa uma quantidade enorme de cálculos matemáticos, tanto para dar o palpite quanto para ajustar os pesos.

Por isso, o pré-treinamento roda em milhares de **[GPUs](/blog/como-gpu-funciona-deep-learning)**, que são chips especiais capazes de executar esse tipo de matemática muito rápido. Essas GPUs [trabalham em conjunto](https://outcomeschool.com/blog/distributed-training) por semanas ou meses. Isso custa uma quantia enorme de dinheiro e eletricidade. É por isso que apenas algumas grandes empresas e laboratórios fazem o pré-treinamento de grandes modelos do zero.

Existe um artigo detalhado sobre [as leis de escala de Chinchilla (Chinchilla scaling laws)](https://outcomeschool.com/blog/chinchilla-scaling-laws) que explica como dividir um orçamento fixo de treinamento entre o tamanho do modelo e a quantidade de dados de treinamento.

## O que obtemos após o pré-treinamento?

Ao final do pré-treinamento, obtemos um **modelo base (base model)**.

Um modelo base tem muito conhecimento, mas ainda não é um bom assistente. Ele é um completador de texto. Ele simplesmente continua qualquer texto que fornecemos a ele.

Digamos que enviemos esta entrada para um modelo base:

```text
Qual é a capital da França?
```

Um modelo base pode responder com algo como:

```text
Qual é a capital da Alemanha? Qual é a capital da Itália?
```

Por quê? Porque na internet uma pergunta como essa frequentemente aparece dentro de uma lista de perguntas de quiz. O modelo está apenas continuando o texto da maneira mais provável. Ele não está tentando nos ajudar.

Logo, o modelo base possui o conhecimento, mas não o comportamento de um assistente prestativo.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## O que vem depois do pré-treinamento?

Para transformar o modelo base em um assistente prestativo, aplicamos mais etapas de treinamento. Elas são muito menores do que o pré-treinamento.

- **[Instruction tuning](/blog/instruction-tuning-em-llms):** Treinamos o modelo com exemplos de instruções e boas respostas, para que ele aprenda a seguir o que pedimos.
- **Aprendizado por preferências humanas:** Humanos comparam as respostas do modelo e escolhem as melhores. O modelo aprende a fornecer respostas que as pessoas preferem. Um método popular para isso é chamado de **[RLHF](/blog/rlhf-aprendizado-reforco-feedback-humano)** (Reinforcement Learning from Human Feedback — Aprendizado por Reforço a partir de Feedback Humano).

```text
                       Pré-treinamento
        (aprende conhecimento, trilhões de tokens)
                              ↓
                     Instruction tuning
 (aprende a seguir instruções, volume de dados muito menor)
                              ↓
                Treinamento de preferências
 (aprende a ser útil e seguro, volume de dados muito menor)
```

Aqui podemos ver que o pré-treinamento constrói o conhecimento, e as etapas posteriores moldam como o modelo se comporta.

Se você quiser se aprofundar em Fine-tuning, Parameter-Efficient Fine-Tuning (PEFT) e RLHF, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Pré-treinamento vs Fine-tuning

**[Fine-tuning](/blog/como-funciona-fine-tuning-llms)** significa pegar um modelo já treinado e treiná-lo um pouco mais em um conjunto de dados menor e focado. O instruction tuning é um tipo de fine-tuning.

A tabela abaixo resume as diferenças entre pré-treinamento e fine-tuning para facilitar o entendimento:

| Aspecto | Pré-treinamento (Pretraining) | Fine-tuning |
| --- | --- | --- |
| Ponto de partida | Pesos aleatórios | Um modelo já treinado |
| Dados | Trilhões de tokens de texto geral | Milhares a milhões de exemplos focados |
| Rótulos | Não necessários; o próprio texto é a resposta | Geralmente exemplos preparados |
| Objetivo | Aprender linguagem e conhecimento de mundo | Aprender um comportamento ou habilidade específica |
| Custo | Gigantesco, semanas ou meses em milhares de GPUs | Muito menor, horas a dias |
| Quem realiza | Poucos grandes laboratórios | Muitas empresas e desenvolvedores |

Na prática, quase ninguém precisa fazer o pré-treinamento de um modelo do zero. Pegamos um modelo já pré-treinado e aplicamos fine-tuning, ou simplesmente o utilizamos com bons prompts.

Com isso, temos uma visão completa de como funciona o pré-treinamento.

## Perguntas Frequentes

### Um modelo base pode ser usado como chatbot?

Não muito bem. Um modelo base tem muito conhecimento, mas é um completador de texto, não um assistente prestativo. Ele continua qualquer texto que recebe da maneira mais provável. Assim, se fizermos uma pergunta, ele pode responder com mais perguntas, porque perguntas desse tipo costumam aparecer dentro de listas de quiz na internet.

### Com quantos dados um LLM é pré-treinado?

LLMs modernos são pré-treinados em trilhões de tokens. Por exemplo, a Meta divulgou que seus modelos Llama 3 foram pré-treinados em mais de 15 trilhões de tokens. Esse texto vem de páginas da web, livros, Wikipédia, código, artigos científicos e textos em vários idiomas.

### O modelo apenas memoriza o texto durante o pré-treinamento?

Não. Os mesmos pesos são compartilhados entre todas as frases, então cada atualização ajuda em milhões de outras frases também. O modelo aprende padrões gerais, não uma única resposta fixa. É também por isso que páginas duplicadas são removidas antes do treinamento, já que textos repetidos fazem o modelo memorizar em vez de aprender.

### Mais dados são sempre melhores para o pré-treinamento?

Nem sempre. A qualidade dos dados importa tanto quanto a quantidade. Uma quantidade menor de texto limpo e de alta qualidade frequentemente ensina o modelo melhor do que uma quantidade maior de texto desorganizado. É por isso que o texto é limpo antes do treinamento, removendo duplicatas, páginas de baixa qualidade, conteúdo prejudicial e informações privadas.

### Precisamos fazer o pré-treinamento do nosso próprio LLM?

Não. Quase ninguém precisa pré-treinar um modelo do zero. O pré-treinamento roda em milhares de GPUs durante semanas ou meses, então apenas algumas grandes empresas e laboratórios fazem isso. Nós pegamos um modelo já pré-treinado e fazemos fine-tuning, ou simplesmente o usamos com bons prompts.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-pretraining).
