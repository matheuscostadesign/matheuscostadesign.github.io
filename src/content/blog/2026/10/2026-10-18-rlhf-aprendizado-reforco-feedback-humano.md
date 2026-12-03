---
title: "RLHF: como funciona o aprendizado por reforço com feedback humano em LLMs"
description: "RLHF (Aprendizado por Reforço com Feedback Humano) ensina um LLM a gerar respostas preferidas por humanos ao converter preferências em um sinal de recompensa."
slug: rlhf-aprendizado-reforco-feedback-humano
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/reinforcement-learning-from-human-feedback-rlhf.webp
imageCaption: "Pipeline de RLHF com SFT, modelo de recompensa e otimização por PPO para alinhar LLMs às preferências humanas."
comments: true
---

RLHF (*Reinforcement Learning from Human Feedback*, ou Aprendizado por Reforço com Feedback Humano) é uma técnica de treinamento na qual ensinamos um Large Language Model a produzir as respostas que os humanos preferem. Coletamos preferências humanas e as transformamos em um sinal de recompensa que guia o treinamento posterior.

Neste artigo, vamos aprender sobre o Aprendizado por Reforço com Feedback Humano (RLHF), a técnica de treinamento que transforma um LLM pré-treinado bruto em um assistente útil, honesto e seguro ao ensiná-lo a partir de preferências humanas.

Vamos abordar os seguintes tópicos:

- O que é RLHF?
- Por que precisamos de RLHF
- A visão geral
- Etapa 1: Supervised Fine-Tuning (SFT)
- Etapa 2: Treinando o Modelo de Recompensa (Reward Model)
- Etapa 3: Fine-Tuning por RL com PPO
- A Penalidade KL
- Juntando tudo
- Reward Hacking
- Erros comuns
- Boas práticas
- Resumo rápido

## O que é RLHF?

**RLHF (Reinforcement Learning from Human Feedback) é uma técnica de treinamento em que ensinamos um Large Language Model (LLM) a produzir respostas que os humanos preferem, coletando preferências humanas e convertendo-as em um sinal de recompensa que orienta o treinamento adicional.**

Em palavras simples, deixamos o modelo gerar respostas, perguntamos aos humanos qual resposta é melhor e atualizamos o modelo para que suas respostas futuras se pareçam mais com as preferidas.

**RLHF = Reinforcement Learning + Human Feedback**

Vamos decodificar cada parte.

- **Reinforcement Learning (RL)** é uma forma de treinar um modelo em que ele aprende por tentativa e erro. O modelo executa uma ação, recebe uma recompensa e ajusta seu comportamento para obter mais recompensas ao longo do tempo. Temos um artigo detalhado sobre [Reinforcement Learning](/blog/aprendizado-por-reforco-reinforcement-learning) que se aprofunda nesse tema.
- **Human Feedback** significa que a recompensa não vem de uma métrica automática fixa. Ela vem de pessoas reais que comparam saídas do modelo e escolhem qual é a melhor.

Portanto, RLHF é aprendizado por reforço, mas o sinal de recompensa é moldado pelo que os humanos realmente desejam. Essa é toda a ideia.

Essa ideia começou com o artigo de 2017 [Deep RL from Human Preferences](https://outcomeschool.com/blog/decoding-deep-rl-from-human-preferences), que ensinou jogos e robôs dessa maneira, e a OpenAI mais tarde levou essa abordagem para modelos de linguagem no artigo InstructGPT, o trabalho que levou diretamente ao ChatGPT. Temos um artigo detalhado em [Decoding InstructGPT](https://outcomeschool.com/blog/decoding-instructgpt) que percorre esse paper passo a passo.

## Por que precisamos de RLHF

Um [LLM pré-treinado](/blog/pre-treinamento-llm-como-funciona) é treinado para prever o próximo **token** (um token é um pequeno pedaço de texto, ou seja, uma palavra ou parte de uma palavra) a partir de uma quantidade enorme de textos da internet. Após o pré-treinamento, o modelo sabe muito sobre linguagem e sobre o mundo. Mas ele não sabe como ser um bom assistente.

Se simplesmente perguntarmos a um modelo pré-treinado "Como faço para assar um bolo?", ele pode continuar com outra pergunta, ou com uma lista de títulos de receitas, ou com um texto aleatório que parece uma página da web. Isso não acontece porque o modelo está quebrado. Acontece porque o modelo foi treinado apenas para imitar textos da internet, não para ser útil.

Precisamos de uma forma de ensinar o modelo a:

- Ser útil, não aleatório.
- Seguir instruções.
- Ser honesto, não inventar coisas.
- Ser seguro, não produzir conteúdo prejudicial.
- Ser claro, não excessivamente prolixo.

Esses objetivos são muito difíceis de escrever como uma regra fixa ou uma função de perda fixa. Não existe uma fórmula matemática que diga "esta resposta é útil e aquela não é".

Mas os humanos conseguem facilmente olhar para duas respostas e dizer qual delas é melhor.

É aqui que o RLHF entra em ação. O RLHF é a ponte que pega julgamentos humanos simples como "A Resposta A é melhor que a Resposta B" e os transforma em um sinal de treinamento para o modelo.

Vamos usar uma analogia simples para facilitar o entendimento. Imagine um chef iniciante que leu todos os livros de receitas do mundo. O chef conhece muitas receitas, mas não sabe do que os clientes reais realmente gostam. Então, o restaurante dá ao chef a chance de preparar vários pratos, deixa os clientes provarem duas versões lado a lado e pede que escolham a preferida. Com o tempo, o chef aprende a cozinhar a comida que os clientes realmente adoram. O RLHF é exatamente isso, mas o chef é o LLM e os clientes são os avaliadores humanos.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com esforço, você pode migrar para estas funções:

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

## A visão geral

Antes de entrarmos nos detalhes, vamos entender o panorama geral.

O RLHF não é uma única etapa de treinamento. É um pipeline com três estágios.

**Em palavras simples:**

**RLHF = SFT + Modelo de Recompensa + Fine-Tuning por RL.**

Aqui está uma visão de alto nível do pipeline:

```text
+--------------------------+
|  LLM Base Pré-treinado   |
+------------+-------------+
             |
             v
+--------------------------+
|  Etapa 1: SFT            |   <- aprende a seguir instruções
+------------+-------------+
             |
             v
+--------------------------+
|  Etapa 2: Reward Model   |   <- aprende o que humanos preferem
+------------+-------------+
             |
             v
+--------------------------+
|  Etapa 3: RL Fine-Tune   |   <- melhora o LLM usando a recompensa
+------------+-------------+
             |
             v
+--------------------------+
|  LLM Alinhado (final)    |
+--------------------------+
```

Cada etapa tem uma função clara:

- **Etapa 1 (SFT)** ensina o modelo a se comportar como um assistente.
- **Etapa 2 (Reward Model)** ensina um modelo separado a pontuar respostas da mesma forma que um humano faria.
- **Etapa 3 (RL Fine-Tuning)** usa esse modelo de recompensa para conduzir o LLM a gerar respostas com pontuações mais altas.

Veremos mais adiante no artigo por que precisamos começar pelo SFT e não pular direto para o Modelo de Recompensa ou para o Fine-Tuning por RL.

Agora, vamos decodificar cada etapa.

## Etapa 1: Supervised Fine-Tuning (SFT)

A primeira etapa do RLHF é o **[Supervised Fine-Tuning](/blog/instruction-tuning-em-llms)**, frequentemente chamado de **SFT**.

**Supervised Fine-Tuning é a etapa em que pegamos o LLM base pré-treinado e fazemos [fine-tuning](/blog/como-funciona-fine-tuning-llms) nele usando um dataset cuidadosamente selecionado de pares prompt-resposta de alta qualidade escritos por humanos.**

O dataset costuma ser pequeno, mas de altíssima qualidade — cerca de `10.000` a `100.000` exemplos de prompt e resposta escritos com cuidado. Mostramos ao modelo vários exemplos de "esta é uma boa pergunta, e esta é uma boa resposta", e o treinamos para imitar esse estilo. Isso é [aprendizado supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado) clássico — temos entradas e temos saídas corretas, e o modelo aprende a mapear uma na outra.

O dataset se parece com isto:

```text
Prompt:    "Explique a fotossíntese para uma criança de 10 anos."
Resposta:  "A fotossíntese é a forma como as plantas produzem seu próprio
            alimento. Elas pegam luz solar, água e ar e transformam tudo
            isso em energia e oxigênio..."

Prompt:    "Escreva um e-mail educado pedindo uma extensão de prazo."
Resposta:  "Olá [Nome], espero que você esteja bem. Estou escrevendo
            para solicitar..."
```

Após o SFT, o modelo tem um comportamento inicial muito melhor. Ele conhece o formato de uma boa resposta. Ele tenta seguir instruções em vez de continuar o prompt aleatoriamente.

Mas o SFT sozinho não é suficiente. Por quê? Porque não conseguimos escrever exemplos suficientes para cobrir todas as perguntas possíveis e todas as nuances possíveis. Além disso, os humanos são muito melhores em comparar duas respostas do que em escrever a resposta perfeita do zero.

Já vi muitos iniciantes assumirem que o SFT é a etapa final. Não é. O SFT é apenas a fundação que faz as próximas duas etapas funcionarem.

Para aprender Fine-tuning, PEFT e LoRA em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

É aqui que entra a próxima etapa.

## Etapa 2: Treinando o Modelo de Recompensa (Reward Model)

É aqui que o **[Reward Model (Modelo de Recompensa)](https://outcomeschool.com/blog/reward-model)** entra em cena.

**Um Reward Model é um modelo separado que recebe um prompt e uma resposta e retorna um único número — uma pontuação que prevê o quanto um humano preferiria aquela resposta.**

Uma pontuação mais alta significa que o humano provavelmente a preferiria. Uma pontuação mais baixa significa que o humano provavelmente a rejeitaria.

**Como treinamos o Modelo de Recompensa?**

Coletamos **dados de preferência** de humanos. O processo é simples.

- Escolhemos um prompt.
- Usamos o modelo SFT para gerar duas ou mais respostas diferentes para o mesmo prompt.
- Mostramos essas respostas a um avaliador humano.
- O humano escolhe qual resposta é melhor.

O dataset se parece com isto:

```text
Prompt:     "Como manter o foco enquanto estudo?"

Resposta A: "Tente a técnica Pomodoro. Trabalhe por 25 minutos e
             depois faça uma pausa de 5 minutos..."

Resposta B: "Apenas foque mais. Pare de ter preguiça."

Preferência humana: A é melhor que B.
```

Coletamos milhares desses pares — tipicamente entre `30.000` e `100.000` pares de preferência em sistemas reais. Cada par nos dá um sinal claro: "A vence B para este prompt."

Agora, treinamos o Modelo de Recompensa. O Reward Model geralmente é inicializado a partir do mesmo modelo SFT, mas sua camada final é substituída por uma pequena cabeça (*head*) que produz um único número. Por exemplo, no par acima, um Reward Model treinado pode gerar `Score(A) = 2.4` e `Score(B) = -1.1`. Os números exatos não importam, apenas a diferença: A pontua mais alto que B.

O objetivo de treinamento é simples:

> Dado um par (A, B) em que A é preferida, o Modelo de Recompensa deve atribuir uma pontuação mais alta a A do que a B.

Veja como o treinamento funciona em um único par de preferência:

```text
Treinamento do Modelo de Recompensa (um par):

  +-----------------------+
  | Prompt + Resposta A   | --> [ Reward Model ] --> Score(A)
  +-----------------------+                              |
                                                         |
                                                         | deve ser
                                                         | maior que
                                                         |
  +-----------------------+                              |
  | Prompt + Resposta B   | --> [ Reward Model ] --> Score(B)
  +-----------------------+

  Perda (Loss): empurrar Score(A) acima de Score(B)
                (porque o humano escolheu A)
```

Repetimos isso para milhares de pares. Após o treinamento, o Modelo de Recompensa aprendeu uma noção rica e flexível de "como se parece uma boa resposta". Não é uma regra rígida. É uma função aprendida moldada por milhares de julgamentos humanos.

**Nota:** A função de perda exata usada aqui é chamada de **perda de preferência em pares de Bradley-Terry** (*Bradley-Terry pairwise preference loss*). Para nossos propósitos, a intuição de "empurrar Score(A) acima de Score(B)" é suficiente.

**Nota:** O Modelo de Recompensa não é o LLM final. Ele é um modelo auxiliar. Vamos usá-lo na próxima etapa para ensinar o LLM principal.

## Etapa 3: Fine-Tuning por RL com PPO

Esta é a etapa que coloca o **RL** no **RLHF**.

**No Fine-Tuning por RL, tratamos o LLM como uma política (*policy*) e usamos um algoritmo de aprendizado por reforço para atualizar seus pesos de modo que ele gere respostas com pontuações mais altas no Modelo de Recompensa.**

Uma **política** (*policy*), em aprendizado por reforço, é simplesmente a função que decide qual ação tomar em seguida dada a situação atual. Para o nosso LLM, a "situação" é o prompt somado aos tokens gerados até o momento, e a "ação" é qual token gerar a seguir. Portanto, o próprio LLM é a política.

O algoritmo mais comumente usado aqui é o **[PPO (Proximal Policy Optimization)](https://outcomeschool.com/blog/proximal-policy-optimization-ppo)**. É um algoritmo popular de aprendizado por reforço que atualiza a política em passos pequenos e controlados para que o treinamento permaneça estável. O PPO usa uma razão de recorte (*clip ratio*, geralmente em torno de `0.2`) que limita o quanto a nova política pode diferir da política anterior em uma única atualização.

Junto com a política, o PPO também treina um **Modelo de Valor** (*Value Model*), também chamado de **[Crítico (Critic)](https://outcomeschool.com/blog/actor-critic)**. O Modelo de Valor prevê quão boa se espera que uma resposta seja antes de vermos a recompensa real. O PPO usa a diferença entre a recompensa real vinda do Modelo de Recompensa e a previsão do Modelo de Valor para calcular a **vantagem** (*advantage*). A vantagem nos diz o quanto a resposta foi melhor ou pior em comparação com o que era esperado. É essa vantagem que o PPO usa dentro do objetivo recortado (*clipped objective*) para atualizar a política.

Portanto, no RLHF com PPO, temos **quatro modelos** trabalhando juntos:

- **Policy Model (Modelo de Política)** — o LLM que está sendo treinado
- **Value Model (Critic)** — prevê as recompensas esperadas, usado para calcular a vantagem
- **Reward Model (Modelo de Recompensa)** — pontua respostas com base em preferências humanas (da Etapa 2)
- **Reference Model (Modelo de Referência)** — uma cópia congelada do modelo SFT, usada para a penalidade KL

Essa é uma grande parte do motivo pelo qual o RLHF baseado em PPO é caro. Algoritmos mais recentes como o **[GRPO (Group Relative Policy Optimization)](https://outcomeschool.com/blog/group-relative-policy-optimization-grpo)**, usado no DeepSeek-R1, removem o Modelo de Valor completamente ao calcular a linha de base (*baseline*) a partir de um grupo de respostas amostradas, o que reduz a contagem para três modelos.

Vamos ver como o loop funciona.

- Amostramos um prompt de um dataset de treinamento.
- O LLM atual (a política) gera uma resposta.
- O Modelo de Recompensa pontua essa resposta.
- O PPO usa essa pontuação para atualizar os pesos do LLM de forma que respostas semelhantes a essa se tornem mais prováveis se a pontuação foi alta, e menos prováveis se a pontuação foi baixa.

```text
Loop de Fine-Tuning por RL:

   +-------------------------+
   |   Amostra um prompt     |
   +------------+------------+
                |
                v
   +-------------------------+
   |   LLM gera uma          |
   |   resposta              |
   +------------+------------+
                |
                v
   +-------------------------+
   |   Reward Model atribui  |
   |   uma pontuação         |
   +------------+------------+
                |
                v
   +-------------------------+
   |   PPO atualiza os       |
   |   pesos do LLM          |
   +------------+------------+
                |
                v
   +-------------------------+
   |   Repete para muitos    |
   |   prompts               |
   +-------------------------+
```

Depois de muitos passos assim, o LLM se torna muito melhor em produzir respostas que os humanos preferem. A melhoria não acontece porque escrevemos respostas melhores. Acontece porque o modelo descobriu, por meio de tentativa e recompensa, quais respostas obtêm pontuações mais altas.

Esse é o coração do RLHF.

Se você quiser se aprofundar em Aprendizado por Reforço, PPO e DPO, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## A Penalidade KL

Existe um detalhe importante que precisamos entender.

Se deixarmos o PPO empurrar o LLM puramente em direção a recompensas mais altas, o LLM pode se desviar muito do modelo SFT. Ele pode começar a gerar respostas estranhas, repetitivas ou fora do assunto que por acaso recebem uma pontuação alta no Modelo de Recompensa, mas que na verdade são ruins.

Esse é um problema real no RLHF e está intimamente ligado ao [**reward hacking**](https://outcomeschool.com/blog/reward-hacking), que abordaremos a seguir.

Para evitar esse desvio, adicionamos uma **penalidade KL** ao objetivo de treinamento. KL vem de [**divergência de Kullback-Leibler**](https://outcomeschool.com/blog/kl-divergence), que é uma maneira de medir o quão diferentes são duas distribuições de probabilidade. Quando duas distribuições são idênticas, a KL é `0`. Quando são muito diferentes, a KL é um número positivo grande.

**A penalidade KL é um termo que pune o LLM se sua distribuição de saída se afastar demais da distribuição de saída do modelo SFT original.**

Em palavras simples, dizemos ao modelo: "Sim, tente maximizar a recompensa. Mas não se afaste demais da forma como o modelo SFT falava."

O objetivo completo de RL se parece aproximadamente com isto:

```text
Objetivo = Reward(resposta) - beta * KL(LLM, modelo_SFT)
```

Aqui:

- **Reward(resposta)** é a pontuação do Modelo de Recompensa. Queremos que ela seja alta.
- **KL(LLM, modelo_SFT)** mede o quanto o LLM atual difere do modelo SFT. Queremos que ela seja pequena.
- **beta** é um ajuste que controla o quão forte é a penalidade. Na prática, `beta` é pequeno, frequentemente entre `0.01` e `0.2`.

Um pequeno exemplo numérico. Suponha que o Modelo de Recompensa atribua a uma resposta a pontuação `3.0`, e a divergência KL entre o LLM atual e o modelo SFT nessa resposta seja `4.0`, com `beta = 0.1`. O valor final do objetivo é `3.0 - 0.1 * 4.0 = 2.6`. Se o modelo se desviar ainda mais e a KL saltar para `20.0`, o objetivo cai para `3.0 - 0.1 * 20.0 = 1.0`. Portanto, desviar-se demais custa recompensa, mesmo quando a pontuação bruta de Reward é alta.

**Nota:** Em implementações reais, a penalidade KL geralmente é aplicada por token durante a geração e incorporada ao sinal de recompensa a cada passo, em vez de ser calculada uma única vez sobre a resposta inteira. A fórmula acima é a abstração de alto nível.

Sem a penalidade KL, o modelo pode colapsar em textos sem sentido que enganam o Modelo de Recompensa. Com a penalidade KL, o modelo permanece ancorado em uma linguagem coerente enquanto ainda aprende a obter pontuações mais altas.

## Juntando tudo

Agora, vamos juntar tudo para ver como o RLHF funciona de ponta a ponta.

```text
+-----------------------------------+
|      LLM Base Pré-treinado        |
+-----------------+-----------------+
                  |
                  | (treina em exemplos prompt-resposta
                  |  de alta qualidade)
                  v
+-----------------------------------+
|            Modelo SFT             |
|   (sabe como seguir instruções)   |
+-----------------+-----------------+
                  |
                  | (gera pares de respostas,
                  |  humanos escolhem a melhor)
                  v
+-----------------------------------+
|       Dataset de Preferências     |
|    (A é melhor que B, etc.)       |
+-----------------+-----------------+
                  |
                  v
+-----------------------------------+
|          Reward Model             |
|   (prevê a preferência humana)    |
+-----------------+-----------------+
                  |
                  v
+-----------------------------------+
|     Loop de Fine-Tuning por RL    |
|                                   |
|  prompt -> LLM -> resposta        |
|        -> Reward Model -> score   |
|        -> penalidade KL vs SFT    |
|        -> PPO atualiza o LLM      |
+-----------------+-----------------+
                  |
                  v
+-----------------------------------+
|       LLM Final Alinhado          |
+-----------------------------------+
```

Três datasets, três modelos, um LLM final alinhado. Esse é o pipeline completo de RLHF.

Temos um artigo detalhado sobre [Direct Preference Optimization (DPO)](/blog/direct-preference-optimization-dpo) que explica uma alternativa mais simples que dispensa completamente o modelo de recompensa e o PPO.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Reward Hacking

Antes de prosseguirmos, precisamos falar sobre um problema muito real no RLHF: o **reward hacking**.

**Reward hacking acontece quando o LLM descobre um truque que ganha uma pontuação alta do Modelo de Recompensa, mas a resposta na verdade não é boa para o humano.**

O Modelo de Recompensa é apenas um modelo. Ele não é um juiz perfeito. Ele tem seus próprios pontos cegos. Se o LLM descobrir um desses pontos cegos, ele pode explorá-lo.

Alguns exemplos:

- O modelo fica excessivamente longo e confiante, porque o Modelo de Recompensa foi treinado com dados em que respostas longas e confiantes eram frequentemente preferidas.
- O modelo adiciona excesso de enrolação do tipo "Sou um assistente prestativo", porque esse padrão se correlacionou com pontuações altas.
- O modelo recusa perguntas inofensivas por precaução, porque recusas às vezes eram mais seguras do que respostas arriscadas nos dados de preferência.

É por isso que a penalidade KL importa. É também por isso que continuamos atualizando os dados de preferência, retreinando o Modelo de Recompensa e executando múltiplas rodadas de RLHF na prática. O Modelo de Recompensa é apenas uma aproximação (*proxy*) da preferência humana, e nosso trabalho é manter essa aproximação honesta à medida que o LLM fica melhor em explorá-la.

Tenho certeza de que muitos de nós já vimos chatbots que soam excessivamente educados, mas dizem muito pouco de substancial. Esse padrão em si é um sinal clássico de reward hacking se infiltrando no modelo.

Temos um programa completo sobre RLHF, Avaliação de LLMs e Fine-tuning — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Erros comuns

Vamos analisar os erros comuns que as pessoas cometem ao aplicar RLHF.

**Erro 1: Pular o SFT.** Alguns tentam rodar o fine-tuning por RL diretamente sobre um modelo base pré-treinado. O modelo base está longe demais de ser um assistente útil, e o PPO tem dificuldade para encontrar qualquer bom sinal. Sempre comece pelo SFT.

**Erro 2: Usar um Modelo de Recompensa fraco.** O Modelo de Recompensa é o coração do RLHF. Se ele for pequeno, mal treinado ou treinado com dados ruidosos, todo o pipeline aprende a coisa errada. O LLM só consegue ficar tão alinhado quanto o Modelo de Recompensa permite.

**Erro 3: Ignorar a penalidade KL.** Sem a penalidade KL, o LLM desvia para textos sem sentido com reward hacking. A penalidade KL não é opcional. Ela é o que mantém o modelo com os pés no chão.

**Erro 4: Coleta de dados em uma única passagem.** O RLHF não é uma passagem única. A primeira rodada de RLHF revela fraquezas no Modelo de Recompensa e no LLM. Precisamos coletar novos dados de preferência sobre as saídas do novo modelo e retreinar. Muitos sistemas reais fazem isso por várias rodadas.

**Erro 5: Confundir o Modelo de Recompensa com a verdade.** O Modelo de Recompensa é uma aproximação aprendida. Ele não é a verdade absoluta da preferência humana. Tratá-lo como se fosse a verdade leva diretamente ao reward hacking.

**Erro 6: Ignorar os avaliadores humanos.** Todo o pipeline depende da qualidade e da consistência dos avaliadores humanos. Se os avaliadores discordam muito, ou se as instruções não são claras, o Modelo de Recompensa aprende sinais conflitantes. Um bom RLHF começa com boas diretrizes de rotulagem.

## Boas práticas

Agora, vamos ver as boas práticas que fazem o RLHF realmente funcionar.

**Boa prática 1: Comece com um SFT sólido.** Um bom modelo SFT oferece à etapa de RL um ponto de partida limpo. Um SFT melhor significa um fine-tuning por RL mais fácil e mais estável.

**Boa prática 2: Invista pesado na qualidade dos dados de preferência.** Diretrizes claras de rotulagem, múltiplos avaliadores por item e auditorias contínuas da qualidade dos rótulos importam mais do que o tamanho do dataset isoladamente.

**Boa prática 3: Mantenha a penalidade KL ativa durante todo o treinamento.** Ajuste o valor de **beta** com cuidado. Baixo demais e o modelo se desvia. Alto demais e o modelo mal aprende algo novo. Recomendo fortemente começar com um `beta` pequeno, em torno de `0.01` a `0.05`, e ajustar com base em como o modelo se comporta.

**Boa prática 4: Itere.** Execute o RLHF em rodadas. Após cada rodada, gere novas respostas com o LLM atualizado, colete novas preferências sobre essas respostas e retreine o Modelo de Recompensa. Isso impede que o Modelo de Recompensa fique desatualizado.

**Boa prática 5: Avalie além da pontuação de recompensa.** Uma pontuação alta no Modelo de Recompensa não é o objetivo. O objetivo é a preferência humana real. Mantenha um conjunto de avaliação reservado (*held-out*) no qual humanos avaliam diretamente o LLM final, para que possamos detectar reward hacking cedo.

**Boa prática 6: Fique atento ao excesso de recusas (*over-refusal*).** O RLHF frequentemente empurra os modelos para serem cautelosos demais. Monitore as taxas de recusa em prompts normais. Se o modelo recusa perguntas inofensivas, os dados de preferência estão enviesados e precisam ser rebalanceados.

**Boa prática 7: Misture preferências de segurança e utilidade.** Use dados de preferência que cubram tanto utilidade ("qual resposta é mais útil") quanto segurança ("qual resposta é mais segura"). Isso mantém o modelo equilibrado em vez de pender apenas para um dos dois lados.

## Resumo rápido

Vamos recapitular o que aprendemos.

- **RLHF** significa **Reinforcement Learning from Human Feedback** (Aprendizado por Reforço com Feedback Humano). É a técnica que alinha um LLM pré-treinado ao que os humanos realmente desejam.
- **RLHF = SFT + Modelo de Recompensa + Fine-Tuning por RL.**
- **Etapa 1: SFT** ensina o modelo base a seguir instruções usando pares prompt-resposta escritos por humanos.
- **Etapa 2: Reward Model** é treinado em pares de respostas em que humanos escolheram a melhor. Ele aprende a pontuar qualquer resposta da forma como um humano faria.
- **Etapa 3: Fine-Tuning por RL** usa PPO para atualizar o LLM de modo que suas respostas ganhem pontuações mais altas do Modelo de Recompensa.
- **A penalidade KL** mantém o LLM próximo ao modelo SFT e impede que ele se desvie para respostas sem sentido.
- **Reward hacking** é o modelo encontrar truques que enganam o Modelo de Recompensa. Boa rotulagem, penalidade KL e iteração são as principais defesas.
- **Erros comuns** incluem pular o SFT, usar um Modelo de Recompensa fraco, ignorar a penalidade KL e tratar o Modelo de Recompensa como verdade absoluta.
- **Boas práticas** são um SFT sólido, dados de preferência de alta qualidade, ajuste cuidadoso da penalidade KL, rodadas iterativas, avaliação humana real além da pontuação de recompensa e dados equilibrados de segurança e utilidade.

É assim que o RLHF transforma um LLM pré-treinado bruto em um assistente útil, honesto e seguro.

## Perguntas Frequentes

### Por que o RLHF pede aos humanos que comparem respostas em vez de escrever respostas perfeitas?

Os humanos são muito melhores em comparar duas respostas do que em escrever a resposta perfeita do zero. Além disso, não conseguimos escrever exemplos suficientes para cobrir todas as perguntas e nuances possíveis. Por isso, o RLHF transforma julgamentos simples como "A Resposta A é melhor que a Resposta B" em um sinal de treinamento para o modelo.

### Quantos modelos estão envolvidos no RLHF com PPO?

Quatro modelos trabalham juntos. O Policy Model é o LLM que está sendo treinado. O Value Model, ou Crítico, prevê as recompensas esperadas para calcular a vantagem. O Reward Model pontua as respostas com base nas preferências humanas, e o Reference Model é uma cópia congelada do modelo SFT, usada para a penalidade KL.

### O PPO é a única maneira de fazer a etapa de RL do RLHF?

Não. O PPO é o algoritmo mais comumente usado, mas algoritmos mais recentes como o GRPO removem o Value Model completamente ao calcular a linha de base a partir de um grupo de respostas amostradas, reduzindo a contagem para três modelos. O Direct Preference Optimization (DPO) é uma alternativa mais simples que dispensa completamente o modelo de recompensa e o PPO.

### O RLHF é feito em uma única passagem?

Não. O RLHF é executado em rodadas. A primeira rodada revela fraquezas no Modelo de Recompensa e no LLM. Por isso, geramos novas respostas com o LLM atualizado, coletamos novas preferências sobre elas e retreinamos o Modelo de Recompensa, o que impede que ele fique desatualizado.

### Por que alguns modelos treinados com RLHF recusam perguntas inofensivas?

O RLHF frequentemente empurra os modelos para serem cautelosos demais, porque recusas às vezes eram mais seguras do que respostas arriscadas nos dados de preferência. Isso é um sinal de que os dados de preferência estão enviesados e precisam ser rebalanceados. Monitoramos as taxas de recusa em prompts normais e misturamos preferências de utilidade e segurança para manter o modelo equilibrado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/reinforcement-learning-from-human-feedback-rlhf).
