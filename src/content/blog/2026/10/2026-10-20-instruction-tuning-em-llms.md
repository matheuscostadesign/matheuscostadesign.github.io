---
title: "Instruction Tuning: como modelos aprendem a seguir instruções humanas"
description: "Instruction tuning ensina modelos de linguagem pré-treinados a seguir instruções humanas, respondendo de forma útil em vez de apenas continuar textos."
slug: instruction-tuning-em-llms
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/instruction-tuning.webp
imageCaption: "Representação do processo de instruction tuning, transformando um modelo base em um assistente capaz de seguir instruções."
comments: true
---

Instruction tuning é a etapa de treinamento que ensina um modelo de linguagem pré-treinado a seguir instruções. Nós o treinamos em muitos exemplos de uma instrução pareada com uma boa resposta, para que ele aprenda a responder de forma útil em vez de apenas continuar o texto.

Neste artigo, vamos aprender como o instruction tuning funciona. Também veremos qual problema um modelo base apresenta, como é um dataset de instruções e de onde ele vem, como os exemplos são formatados com um chat template, como o treinamento real acontece passo a passo, por que o modelo aprende apenas a partir da parte da resposta e como tudo isso se encaixa nas demais etapas de treinamento de um LLM.

Vamos abordar os seguintes tópicos:

- O que é um modelo base?
- O problema com um modelo base
- O que é Instruction Tuning?
- Como é um dataset de instruções?
- De onde vêm os exemplos?
- Passo 1: Formatação com um chat template
- Passo 2: Treinamento nos exemplos
- Passo 3: Aprender apenas a partir da resposta
- Um passo a passo completo com um exemplo
- Por que o instruction tuning funciona tão bem?
- Qualidade importa mais do que quantidade
- Modelo base vs Modelo com instruction tuning
- Onde o instruction tuning se encaixa no pipeline completo
- Limitações do instruction tuning

## O que é um modelo base?

Antes de mergulhar no instruction tuning, precisamos saber o que é um modelo base.

Um **[LLM](/blog/como-funciona-llm-large-language-model)** (Large Language Model) é construído em etapas. A primeira e maior etapa é chamada de **[pré-treinamento](/blog/pre-treinamento-llm-como-funciona)** (pretraining).

Durante o pré-treinamento, o modelo lê uma quantidade gigantesca de texto da internet, livros e código. Ele joga um único jogo simples repetidamente: **prever o próximo token**. Um [token](/blog/tokenizacao-em-llms) é um pequeno pedaço de texto, como uma palavra ou parte de uma palavra.

**Um modelo base é o modelo que obtemos ao final do pré-treinamento. Ele sabe muita coisa sobre linguagem e sobre o mundo, mas só é bom em continuar textos.**

## O problema com um modelo base

Digamos que forneçamos a um modelo base a seguinte entrada:

```text
Escreva um poema curto sobre a chuva.
```

Nós esperamos um poema. Mas um modelo base pode responder com algo assim:

```text
Escreva um poema curto sobre o sol.
Escreva um poema curto sobre o mar.
Escreva um poema curto sobre o vento.
```

Por que isso acontece? Porque na internet, uma frase como "Escreva um poema curto sobre a chuva." frequentemente aparece dentro de uma lista de exercícios de escrita. O modelo base apenas continua o texto da maneira que parece mais provável. Ele não entende que estamos pedindo para ele fazer algo.

Da mesma forma, se perguntarmos "Qual é a capital do Japão?", ele pode responder com "Qual é a capital da China?". O conhecimento está lá. O modelo sabe que a capital do Japão é Tóquio. Mas ele não sabe que deve responder à pergunta.

Portanto, o problema é: **o modelo base tem conhecimento, mas não sabe se comportar como um assistente útil.**

É aqui que o instruction tuning entra em cena para resolver o problema.

## O que é Instruction Tuning?

**Instruction tuning é o processo de treinar um modelo base em muitos exemplos de instruções e suas respostas ideais, para que ele aprenda a seguir instruções.**

Aqui, **tuning** significa treinar um modelo já treinado um pouco mais, para ajustar seu comportamento. Isso também é chamado de **[fine-tuning](/blog/como-funciona-fine-tuning-llms)**.

Instruction tuning também é comumente chamado de **Supervised Fine-Tuning**, ou **SFT** na forma abreviada. "Supervisionado" significa que mostramos ao modelo a resposta correta para cada exemplo, exatamente como no [aprendizado supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado).

Vamos usar uma analogia. Suponha que um recém-formado entre em uma empresa. Ele já sabe muita coisa por causa de anos de estudo. Mas, no primeiro dia, não sabe como a empresa quer que os e-mails sejam escritos nem como os clientes devem ser atendidos. Então, o gerente mostra centenas de exemplos: "Quando um cliente pergunta isso, respondemos assim." Depois de ver exemplos suficientes, o recém-formado entende o padrão e passa a lidar com novas solicitações por conta própria.

O modelo base é o recém-formado. O instruction tuning é o treinamento prático no trabalho.

Para aprender Fundamentos de LLMs e Fine-tuning, e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como é um dataset de instruções?

Os dados usados no instruction tuning formam uma coleção de exemplos. Cada exemplo tem uma instrução e a resposta ideal. Alguns exemplos também têm uma entrada adicional.

Podemos escrever um exemplo conforme abaixo:

```text
{
  "instruction": "Resuma o texto a seguir em uma frase.",
  "input": "A reunião foi transferida de segunda para quarta-feira porque o gerente estava viajando. Todos os membros da equipe devem atualizar suas agendas.",
  "output": "A reunião foi movida para quarta-feira devido à viagem do gerente, portanto todos devem atualizar suas agendas."
}
```

Aqui, temos três partes:

- `instruction`: o que o usuário pede para o modelo fazer.
- `input`: o conteúdo extra sobre o qual trabalhar. Pode estar vazio.
- `output`: a resposta ideal que queremos que o modelo aprenda a gerar.

Um bom dataset de instruções cobre muitos tipos diferentes de tarefas, como abaixo:

```text
Tipo de tarefa      Exemplo de instrução
Pergunta e resposta "Por que o céu é azul?"
Resumo              "Resuma este artigo em 3 pontos."
Tradução            "Traduza esta frase para hindi."
Escrita             "Escreva um e-mail educado solicitando folga."
Programação         "Escreva uma função em Python para inverter uma lista."
Classificação       "Esta avaliação é positiva ou negativa?"
Raciocínio          "Se um trem parte às 15h e leva 2 horas, quando ele chega?"
Conversação         Diálogos em múltiplos turnos entre usuário e assistente
```

A variedade é muito importante. Veremos o porquê mais adiante neste artigo.

## De onde vêm os exemplos?

Agora, a pergunta é: quem cria esses exemplos? Existem três fontes comuns.

**Fonte 1: Escritos por humanos**

Pessoas são contratadas para escrever instruções e respostas de alta qualidade. Isso oferece a melhor qualidade, mas é lento e caro.

**Fonte 2: Convertidos de datasets existentes**

Pesquisadores já possuem muitos datasets para tarefas como tradução, resposta a perguntas e detecção de sentimento. Podemos convertê-los para o formato de instrução envolvendo-os em templates. Por exemplo, um par de tradução pode se tornar: "Traduza a frase a seguir para o francês: ...". O trabalho **FLAN**, do Google, usou essa ideia e converteu um grande número de tarefas existentes em instruções.

**Fonte 3: Gerados por outro LLM**

Pede-se a um LLM forte que gere instruções e respostas. Isso é rápido e barato. Por exemplo, o projeto **Alpaca**, de Stanford, criou 52.000 exemplos de instruções usando um modelo da OpenAI e depois os utilizou para aplicar instruction tuning em um modelo Llama. O risco aqui é que erros do modelo gerador podem acabar sendo copiados para o nosso dataset.

Na prática, muitas equipes combinam todas as três fontes e depois filtram cuidadosamente os exemplos para garantir qualidade.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

## Passo 1: Formatação com um chat template

Agora, vamos ver como o instruction tuning realmente funciona, passo a passo.

Primeiro, cada exemplo é transformado em um único bloco de texto em um formato fixo. Esse formato é chamado de **chat template**. Ele usa marcadores especiais para mostrar onde começa a mensagem do usuário e onde começa a resposta do assistente.

Para facilitar o entendimento, um chat template simples se parece com o exemplo abaixo:

```text
<|user|>
Resuma o texto a seguir em uma frase.
A reunião foi transferida de segunda para quarta-feira porque o gerente estava viajando. Todos os membros da equipe devem atualizar suas agendas.
<|assistant|>
A reunião foi movida para quarta-feira devido à viagem do gerente, portanto todos devem atualizar suas agendas.<|end|>
```

Aqui, podemos ver que:

- `<|user|>` marca o início da mensagem do usuário.
- `<|assistant|>` marca o início da resposta do modelo.
- `<|end|>` marca o fim da resposta, para que o modelo aprenda [quando parar de falar](/blog/stop-tokens-em-llms).

Cada família de modelos tem o seu próprio template exato, mas a ideia é a mesma em todos os lugares. Esses marcadores são uma parte muito importante do aprendizado. Eles ensinam ao modelo a diferença entre "isto é o que alguém perguntou" e "aqui é onde eu devo responder".

**Observação:** Devemos usar o mesmo chat template quando formos utilizar o modelo depois. Se treinarmos com um template e usarmos outro na inferência, o modelo fica confuso.

## Passo 2: Treinamento nos exemplos

Agora, os exemplos formatados são usados para o treinamento.

O instruction tuning usa o mesmo método de aprendizado do pré-treinamento: **prever o próximo token**. Apenas os dados são diferentes.

O loop de treinamento funciona conforme abaixo:

```text
       Exemplo formatado
               ↓
  Modelo prevê próximos tokens
               ↓
 Comparar com a resposta correta
               ↓
         Medir a loss
               ↓
        Ajustar pesos
               ↓
  Repetir com o próximo exemplo
```

Aqui, temos as seguintes etapas:

- Fornecemos um exemplo formatado ao modelo.
- O modelo prevê o próximo token em cada posição.
- Comparamos cada previsão com o token real da resposta ideal.
- Medimos o quão erradas foram as previsões. Esse número é chamado de **[loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss)**.
- Ajustamos ligeiramente os números internos do modelo, chamados de **pesos**, para reduzir a loss.
- Repetimos esse processo para todos os exemplos, geralmente percorrendo o dataset inteiro apenas algumas vezes.

Comparado ao pré-treinamento, o instruction tuning é muito pequeno:

- O pré-treinamento usa trilhões de tokens. O instruction tuning usa de milhares a alguns milhões de exemplos.
- O pré-treinamento leva semanas ou meses em milhares de chips. O instruction tuning costuma levar de horas a dias.

Também fazemos apenas pequenas alterações nos pesos durante o instruction tuning. Isso ocorre porque queremos preservar todo o conhecimento do pré-treinamento e alterar apenas o comportamento.

## Passo 3: Aprender apenas a partir da resposta

Agora, a pergunta é: o modelo também deveria aprender a prever a instrução do usuário?

A resposta é não. Não queremos que o modelo aprenda a escrever perguntas. Queremos que ele aprenda a escrever respostas.

Por isso, durante o instruction tuning, calculamos a loss apenas na parte da resposta. A parte da instrução ainda é fornecida ao modelo como entrada, para que ele possa lê-la, mas o modelo não é avaliado sobre ela. Isso é chamado de **loss masking** (mascaramento de perda).

```text
Parte                                         Avaliada?
<|user|> Resuma o texto a seguir ...          Não (somente leitura)
<|assistant|>                                 Não (somente leitura)
A reunião foi movida ... <|end|>              Sim (a loss é calculada aqui)
```

Vamos ver um código simples para essa ideia:

```text
prompt_tokens = tokenizer(prompt_text)["input_ids"]
answer_tokens = tokenizer(answer_text)["input_ids"]

tokens = prompt_tokens + answer_tokens

labels = [-100] * len(prompt_tokens) + answer_tokens
```

Aqui, usamos o tokenizer para transformar o texto do prompt e o texto da resposta em IDs de tokens. Em seguida, juntamos os tokens do prompt e os tokens da resposta em uma única sequência. Para os `labels` — que são as respostas corretas usadas na avaliação — colocamos `-100` no lugar de cada token do prompt. Em bibliotecas populares de treinamento de modelos como PyTorch e Hugging Face Transformers, um rótulo `-100` significa "ignore esta posição ao calcular a loss". Assim, o modelo é avaliado apenas nos tokens da resposta.

Dessa forma, o modelo aprende que, ao ver uma instrução, deve produzir uma boa resposta.

**Observação:** Algumas equipes treinam no texto inteiro, incluindo a instrução. Porém, mascarar a parte da instrução é a escolha mais comum.

## Um passo a passo completo com um exemplo

A melhor maneira de aprender isso é acompanhando um exemplo. Vamos seguir um exemplo completo pelo instruction tuning.

**Passo 1:** Pegamos o exemplo.

```text
Instrução: Qual é a capital do Japão?
Resposta:  A capital do Japão é Tóquio.
```

**Passo 2:** Nós o formatamos com o chat template.

```text
<|user|> Qual é a capital do Japão? <|assistant|> A capital do Japão é Tóquio.<|end|>
```

**Passo 3:** O modelo lê tudo até `<|assistant|>`. Agora ele precisa prever o primeiro token da resposta.

Antes do treinamento, o modelo base atribui alta probabilidade a algo como "Qual", porque quer continuar gerando mais perguntas. O token correto é "A". Portanto, a loss é alta e os pesos são ajustados.

**Passo 4:** O modelo continua prevendo cada token da resposta: "capital", "do", "Japão", "é", "Tóquio", "." e, por fim, `<|end|>`. Cada token que o modelo não prevê bem aumenta a loss, e os pesos são ajustados.

**Passo 5:** Isso se repete ao longo de milhares de exemplos diferentes.

Após o treinamento, quando o modelo vê `<|assistant|>`, ele aprendeu que deve começar a responder e que precisa parar no momento certo.

```text
Antes:  Qual é a capital do Japão? --->  Qual é a capital da China? ...
Depois: Qual é a capital do Japão? --->  A capital do Japão é Tóquio.
```

## Por que o instruction tuning funciona tão bem?

Agora, a próxima grande pergunta é: treinamos em um número limitado de exemplos, então como o modelo consegue lidar com instruções que ele nunca viu?

A resposta é: o modelo não memoriza os exemplos. Ele aprende o padrão geral de "alguém pede, eu ajudo".

O paper **FLAN**, do Google, em 2021, demonstrou isso. Eles aplicaram instruction tuning a um modelo em vários grupos de tarefas e depois o testaram em tipos de tarefas completamente novos que ele nunca havia visto durante o ajuste. O modelo com instruction tuning teve desempenho muito melhor nessas tarefas inéditas do que o mesmo modelo sem instruction tuning. Eles também descobriram que, quanto mais tipos de tarefas incluíam, melhor o modelo ficava em tarefas novas.

Portanto, o instruction tuning não ensina novos conhecimentos ao modelo. O conhecimento já veio do pré-treinamento. O instruction tuning desbloqueia esse conhecimento e ensina o modelo a usá-lo para nos ajudar.

Existe outro resultado famoso. No trabalho **[InstructGPT](https://outcomeschool.com/blog/decoding-instructgpt)**, da OpenAI, as pessoas preferiram as respostas de um modelo de 1,3 bilhão de parâmetros treinado para seguir instruções às respostas do GPT-3 original de 175 bilhões de parâmetros. Esse modelo era mais de 100 vezes menor. **Observação:** O InstructGPT usou instruction tuning seguido de mais uma etapa de treinamento com base em preferências humanas, que veremos em breve. Ainda assim, isso mostrou o quanto o treinamento certo importa, e não apenas o tamanho do modelo.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Qualidade importa mais do que quantidade

Mais um ponto importante a notar. Para o instruction tuning, um pequeno conjunto de exemplos excelentes pode superar um grande conjunto de exemplos ruins.

Um paper de pesquisa chamado **LIMA** demonstrou isso. Os autores fizeram fine-tuning de um grande modelo Llama usando apenas 1.000 exemplos cuidadosamente selecionados e de alta qualidade, e obtiveram resultados fortes.

A ideia deles é chamada de **Hipótese do Alinhamento Superficial** (Superficial Alignment Hypothesis). Ela afirma que quase todo o conhecimento vem do pré-treinamento, e o instruction tuning ensina principalmente o estilo e o formato da resposta. Se isso for verdade, não precisamos de milhões de exemplos para ensinar estilo. Precisamos de bons exemplos.

Portanto, a lição é clara:

- Respostas limpas, corretas e bem escritas são mais importantes do que um número gigantesco de exemplos.
- Uma ampla variedade de tarefas é mais importante do que muitas cópias da mesma tarefa.
- Respostas erradas nos dados ensinam comportamentos errados ao modelo.

## Modelo base vs Modelo com instruction tuning

Vamos organizar em uma tabela as diferenças entre um modelo base e um modelo com instruction tuning para facilitar o entendimento.

| Critério | Modelo Base | Modelo com Instruction Tuning |
| --- | --- | --- |
| Treinamento | Apenas pré-treinamento | Pré-treinamento + instruction tuning |
| Comportamento | Continua o texto | Segue a instrução |
| Responder perguntas | Muitas vezes continua com mais perguntas | Entrega uma resposta direta |
| Sabe quando parar | Não de forma confiável | Sim, para no marcador de fim |
| Melhor para | Treinamentos adicionais, pesquisa, completação de texto | Chat, assistentes, aplicativos |
| Facilidade de uso | Exige prompts cuidadosos | Funciona com pedidos diretos |

Muitos lançamentos de modelos abertos vêm nas duas versões. A versão com instruction tuning normalmente traz "Instruct" ou "Chat" no nome. Se queremos construir um aplicativo, usamos a versão com instruction tuning. Se queremos fazer nosso próprio treinamento partindo de uma base limpa, usamos a versão base.

## Onde o instruction tuning se encaixa no pipeline completo

Agora, vamos ver a jornada completa de um modelo assistente moderno.

```text
          [ Pré-treinamento ]
       Lê trilhões de tokens
       Resultado: modelo base
                  ↓
       [ Instruction Tuning ]
     Aprende a seguir instruções
      Resultado: modelo instruct
                  ↓
     [ Treinamento de Preferência ]
  Aprende quais respostas pessoas preferem
 Resultado: assistente útil e mais seguro
```

Após o instruction tuning, muitos modelos passam por mais uma etapa chamada **treinamento de preferência** (preference training). Nessa etapa, o modelo aprende a partir de comparações, como "a resposta A é melhor do que a resposta B". Métodos populares para isso são **[RLHF](/blog/rlhf-aprendizado-reforco-feedback-humano)** (Reinforcement Learning from Human Feedback) e **[DPO](/blog/direct-preference-optimization-dpo)** (Direct Preference Optimization).

Por que precisamos dessa etapa extra? Porque o instruction tuning mostra ao modelo apenas uma boa resposta para cada exemplo. Ele não mostra ao modelo como é uma resposta ruim. O treinamento de preferência ensina o modelo a escolher a melhor resposta entre muitas opções possíveis — por exemplo, a mais útil, mais honesta ou mais segura.

Se você quiser se aprofundar em Fine-tuning, RLHF (Reinforcement Learning from Human Feedback) e Direct Preference Optimization (DPO), temos um programa completo — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School para dominá-los de ponta a ponta.

## Limitações do instruction tuning

O instruction tuning possui alguns limites que precisamos conhecer.

- **Não adiciona muito conhecimento novo:** Se o modelo base não sabe algo, o instruction tuning não ensinará isso de forma confiável. Ele muda principalmente o comportamento.
- **Copia a qualidade dos dados:** Se as respostas de treinamento tiverem erros, o modelo aprende esses erros.
- **Pode ensinar o modelo a soar confiante quando está errado:** Se os exemplos sempre fornecem respostas confiantes, o modelo aprende a responder com confiança mesmo quando não sabe, o que pode levar a [respostas inventadas](/blog/por-que-llms-alucinam-explicacao-tokens).
- **Vê apenas respostas boas:** Ele não aprende o que evitar. É por isso que o treinamento de preferência vem depois dele.
- **Pode fazer o modelo esquecer:** Se treinarmos demais ou de forma muito intensa em um conjunto estreito de tarefas, o modelo pode perder parte de suas habilidades anteriores. Isso é chamado de **[esquecimento catastrófico](/blog/continual-learning-esquecimento-catastrofico)** (catastrophic forgetting).

Agora, já devemos ter entendido como o instruction tuning funciona.

## Perguntas Frequentes

### Instruction tuning é o mesmo que supervised fine-tuning?

Sim. Instruction tuning também é comumente chamado de Supervised Fine-Tuning, ou SFT. "Supervisionado" significa que mostramos ao modelo a resposta correta para cada exemplo. É um tipo de fine-tuning em que treinamos um modelo já treinado um pouco mais para ajustar seu comportamento.

### O instruction tuning ensina novos conhecimentos ao modelo?

Não. O instruction tuning não adiciona muito conhecimento novo. O conhecimento já vem do pré-treinamento, e o instruction tuning altera principalmente o comportamento. Ele desbloqueia esse conhecimento e ensina o modelo a usá-lo para nos ajudar. Se o modelo base não sabe algo, o instruction tuning não ensinará isso de forma confiável.

### De quantos exemplos precisamos para fazer instruction tuning?

Não precisamos de tantos quanto poderíamos imaginar. O instruction tuning usa de milhares a alguns milhões de exemplos, o que é muito pequeno em comparação ao pré-treinamento. O paper LIMA fez fine-tuning de um grande modelo Llama com apenas 1.000 exemplos cuidadosamente escolhidos e de alta qualidade e obteve ótimos resultados. Respostas limpas e uma ampla variedade de tarefas importam mais do que um número gigantesco de exemplos.

### O que acontece se usarmos um chat template diferente após o treinamento?

O modelo fica confuso. Devemos usar o mesmo chat template ao utilizar o modelo posteriormente, porque os marcadores no template são uma parte muito importante do aprendizado. Eles ensinam ao modelo a diferença entre "isto é o que alguém perguntou" e "aqui é onde eu devo responder". Cada família de modelos possui o seu próprio template exato.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/instruction-tuning).
