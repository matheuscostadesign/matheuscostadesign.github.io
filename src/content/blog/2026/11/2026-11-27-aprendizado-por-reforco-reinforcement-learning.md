---
title: "Aprendizado por Reforço (Reinforcement Learning): o que é e como funciona"
description: "Aprendizado por Reforço é o ramo de machine learning em que um agente aprende a tomar decisões interagindo com um ambiente por recompensas ou penalidades."
slug: aprendizado-por-reforco-reinforcement-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/reinforcement-learning.webp
imageCaption: "Ilustração conceitual do Aprendizado por Reforço (Reinforcement Learning), destacando o ciclo de interação entre agente, ambiente, ações e recompensas."
comments: true
---

O Aprendizado por Reforço (Reinforcement Learning — RL) é um tipo de machine learning em que um Agente aprende a tomar uma sequência de decisões interagindo com um Ambiente, com o objetivo de obter a maior Recompensa máxima ao longo do tempo.

Neste artigo, vamos aprender sobre o Aprendizado por Reforço, o ramo de machine learning no qual um agente aprende a tomar decisões interagindo com um ambiente e recebendo recompensas ou penalidades por suas ações.

Vamos abordar os seguintes tópicos:

- A Visão Geral
- O que é Aprendizado por Reforço?
- Uma Analogia Simples do Mundo Real
- Os Blocos Fundamentais do RL
- O Loop do Aprendizado por Reforço
- Aprendizado por Reforço vs Aprendizado Supervisionado vs Não Supervisionado
- Episódio, Retorno e Fator de Desconto
- Exploração vs Explotação (Exploration vs Exploitation)
- Famílias Comuns de Algoritmos de RL
- Onde o Aprendizado por Reforço é Utilizado?
- Por que o Aprendizado por Reforço é Difícil
- Resumo Rápido

## A Visão Geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

O Aprendizado por Reforço é a forma como um sistema aprende fazendo. Ele tenta algo, observa o resultado e se ajusta. Esse é o estilo clássico de aprendizado por **tentativa e erro**.

Não existe um professor fornecendo a resposta certa para cada situação. Em vez disso, há um sinal de recompensa que informa ao sistema se ele está indo bem ou mal, e o sistema descobre gradualmente a melhor forma de agir.

**Em palavras simples:**

**Aprendizado por Reforço = Um Agente + Um Ambiente + Um sinal de Recompensa que orienta o Agente a agir melhor ao longo do tempo.**

## O que é Aprendizado por Reforço?

O Aprendizado por Reforço é um dos três principais ramos de [machine learning](/blog/o-que-e-machine-learning), ao lado do aprendizado supervisionado e do aprendizado não supervisionado.

**O Aprendizado por Reforço, frequentemente chamado de RL, é um tipo de machine learning em que um Agente aprende a tomar uma sequência de decisões interagindo com um Ambiente, com o objetivo de maximizar uma Recompensa ao longo do tempo.**

Em palavras simples, o Agente é quem aprende, o Ambiente é o mundo no qual o Agente atua e a Recompensa é o sinal de feedback que informa ao Agente o quão bem ele está se saindo.

O Agente não recebe instruções sobre qual ação é correta. Ele precisa descobrir isso testando ações e observando os resultados.

## Uma Analogia Simples do Mundo Real

A melhor maneira de aprender isso é usando um exemplo.

Imagine que estamos treinando um filhote de cachorro para sentar.

- O filhote é o **Agente**.
- A sala e o humano formam o **Ambiente**.
- Quando o filhote senta, damos um petisco a ele. Esse petisco é a **Recompensa**.
- Quando o filhote pula no sofá, dizemos "não". Isso é uma recompensa negativa.

O filhote não entende a nossa língua. Mas, depois de muitas tentativas, ele aprende:

- "Quando eu sento, coisas boas acontecem."
- "Quando eu pulo no sofá, coisas boas não acontecem."

É exatamente assim que o Aprendizado por Reforço funciona.

O Agente não precisa de um professor que anote a ação correta para cada situação. Ele aprende a ação correta tentando coisas novas e observando a recompensa.

## Os Blocos Fundamentais do RL

Essa foi a intuição por trás do RL usando o exemplo do filhote. Agora, vamos nomear formalmente as partes do RL para usarmos o vocabulário adequado daqui em diante.

O RL possui alguns blocos fundamentais. Vamos decodificar cada um deles.

**Agente (Agent).** O tomador de decisões. É aquilo que aprende. Em um jogo, o Agente é o jogador. Na robótica, o Agente é o cérebro do robô. Em um LLM treinado com feedback humano, o Agente é o próprio LLM.

**Ambiente (Environment).** Tudo o que está fora do Agente. O mundo em que o Agente atua. O tabuleiro de xadrez, o labirinto, a estrada à frente de um carro autônomo, a conversa em andamento.

**Estado (State).** Um retrato instantâneo do Ambiente em um determinado momento. Onde o jogador está no tabuleiro. A posição e a velocidade do robô. O histórico atual da conversa.

**Ação (Action).** O que o Agente decide fazer naquele estado. Mover a peça de xadrez. Virar o robô para a esquerda. Gerar a próxima palavra.

**Recompensa (Reward).** Um número que o Ambiente devolve depois que o Agente executa uma ação. Positivo significa bom. Negativo significa ruim. Zero significa que nada importante aconteceu.

**Política (Policy).** A estratégia do Agente. Um mapeamento de estados para ações: "Quando eu estiver neste estado, vou executar esta ação." Todo o objetivo do RL é aprender uma boa Política.

**Função de Valor (Value Function).** Uma estimativa de quanta recompensa total o Agente espera acumular a partir de um determinado Estado (ou de um par Estado-Ação) no longo prazo. Alguns algoritmos de RL usam a Função de Valor para derivar a Política. Veremos isso mais adiante na seção de algoritmos.

## O Loop do Aprendizado por Reforço

Agora que conhecemos os blocos fundamentais, vamos ver como eles interagem entre si. A interação entre o Agente e o Ambiente acontece em um loop.

```text
+-----------------------+
|        Agente         |
+----------+------------+
           |
           |  Ação
           v
+-----------------------+
|       Ambiente        |
+----------+------------+
           |
           |  Novo Estado + Recompensa
           v
+-----------------------+
|        Agente         |
+-----------------------+
```

Passo a passo:

**Passo 1:** O Agente observa o **Estado** atual do Ambiente.

**Passo 2:** O Agente escolhe uma **Ação** com base em sua **Política** atual.

**Passo 3:** O Ambiente transita para um novo estado e devolve uma **Recompensa**.

**Passo 4:** O Agente atualiza sua Política usando essa recompensa.

**Passo 5:** Repete o processo.

Esse loop é executado milhões de vezes. Pouco a pouco, a Política melhora. O Agente aprende quais ações em quais estados levam a recompensas mais altas.

Isso é exatamente o que estava acontecendo com o filhote. O filhote observou o Estado (nós segurando um petisco), escolheu uma Ação (sentar ou pular), recebeu uma Recompensa (petisco ou sem petisco) e atualizou lentamente sua Política. O mesmo loop, apenas em uma escala muito menor.

É assim que o Aprendizado por Reforço funciona em sua essência.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

## Aprendizado por Reforço vs Aprendizado Supervisionado vs Não Supervisionado

Isso foi tudo sobre o loop do RL. Agora, vamos comparar o RL com os outros dois principais ramos de machine learning para enxergarmos claramente o que torna o RL especial. Essa é a comparação mais importante de se compreender.

Temos um artigo detalhado sobre [Aprendizado Supervisionado vs Não Supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado) que explica os dois primeiros em profundidade. Aqui, vamos comparar rapidamente todos os três.

| Tipo | Como são os dados | O que o modelo aprende |
| --- | --- | --- |
| Aprendizado Supervisionado | Entradas com saídas corretas (rótulos) | Mapear cada entrada para a saída correta |
| Aprendizado Não Supervisionado | Apenas entradas, sem rótulos | Encontrar padrões ocultos, grupos ou estruturas |
| Aprendizado por Reforço | Sem dados rotulados, apenas sinais de recompensa vindos da interação | Uma Política que maximiza a recompensa total ao longo do tempo |

O aprendizado supervisionado tem um professor que mostra a resposta correta.

O aprendizado não supervisionado não tem professor nem recompensas. Ele apenas procura padrões.

O aprendizado por reforço também não tem um professor. Porém, ele possui um Ambiente que fornece feedback na forma de recompensa, e essa recompensa é a única coisa que o Agente tem para aprender.

Visualmente, os três se parecem com isto:

```text
Aprendizado Supervisionado:

   Entrada  -->  Modelo  -->  Saída
                   ^
                   |
             Saída Correta (rótulo)

Aprendizado Não Supervisionado:

   Entrada  -->  Modelo  -->  Padrões / Clusters

Aprendizado por Reforço:

                     Ação
        +------------------------+
        |                        v
     Agente                  Ambiente
        ^                        |
        |                        |
        +------------------------+
           Novo Estado + Recompensa
```

Aqui, podemos notar que o aprendizado supervisionado tem rótulos guiando o Modelo, o aprendizado não supervisionado tem apenas os dados de entrada, e o aprendizado por reforço é o único que possui um loop de feedback entre o Agente e o Ambiente.

## Episódio, Retorno e Fator de Desconto

Agora que entendemos como o RL difere dos outros dois ramos, vamos aprender mais alguns termos que aparecem o tempo todo em RL.

**Episódio (Episode).** Uma execução completa do início ao fim. Uma partida de xadrez do lance 1 até o lance final. Uma rodada em um labirinto da largada até a chegada. Uma conversa da primeira mensagem até a última. Para o nosso filhote, um episódio é uma sessão completa de treino.

**Retorno (Return).** A recompensa total acumulada durante um episódio. O Agente não quer apenas uma única recompensa alta em um passo isolado. Ele quer a maior recompensa total ao longo de todo o episódio.

**Fator de Desconto (Discount Factor, geralmente escrito como gamma).** Um número entre 0 e 1 que diz ao Agente o quanto valorizar recompensas futuras em comparação com recompensas imediatas.

- Um gamma pequeno torna o Agente imediatista. Ele se importa principalmente com a próxima recompensa.
- Um gamma grande torna o Agente paciente. Ele está disposto a abrir mão de uma pequena recompensa agora por uma recompensa maior depois.

Em palavras simples, o Fator de Desconto mede o quão paciente o Agente é.

Vamos colocar isso em perspectiva com números reais:

```text
Passo:     t=0     t=1     t=2     t=3     t=4    (fim)
            |       |       |       |       |
            v       v       v       v       v
Recompensa: 0       0      +1       0      +10
Peso:    gamma^0 gamma^1 gamma^2 gamma^3 gamma^4

Retorno = (gamma^0 * 0) + (gamma^1 * 0) + (gamma^2 * 1) + (gamma^3 * 0) + (gamma^4 * 10)

Para gamma = 0.9:
Retorno = (1 * 0) + (0.9 * 0) + (0.81 * 1) + (0.729 * 0) + (0.6561 * 10)
        = 0 + 0 + 0.81 + 0 + 6.561
        = 7.371
```

Aqui, podemos ver que a recompensa de +10 no final vale 6,561 para o Agente no início, e não os 10 inteiros. Quanto mais distante uma recompensa está, mais ela é descontada. Um gamma menor reduziria ainda mais o valor dessa recompensa futura.

Temos um artigo detalhado sobre [Processo de Decisão de Markov (MDP)](https://outcomeschool.com/blog/markov-decision-process-mdp) que explica como estados, ações, recompensas e o fator de desconto se encaixam em um único framework.

## Exploração vs Explotação (Exploration vs Exploitation)

Tudo isso foi sobre como as recompensas se somam ao longo do tempo. Agora, vamos entender um [trade-off fundamental](https://outcomeschool.com/blog/exploration-vs-exploitation) com o qual todo Agente de RL precisa lidar. Esse é um dos dilemas mais importantes do Aprendizado por Reforço.

- **Explotação (Exploitation)** = escolher a ação que já é conhecida por gerar uma boa recompensa.
- **Exploração (Exploration)** = testar uma nova ação para descobrir se ela gera uma recompensa ainda melhor.

Imagine que estamos em uma cidade nova e queremos encontrar o melhor restaurante.

- Se apenas explotarmos, vamos ao primeiro restaurante razoável que encontrarmos e nunca mais experimentamos nenhum outro. Nunca saberemos se existe um lugar melhor na cidade.
- Se apenas explorarmos, continuaremos testando lugares aleatórios para sempre e nunca aproveitaremos aquele que já sabemos ser ótimo.

Um bom Agente de RL equilibra ambos. Ele explota o suficiente para aproveitar o que já aprendeu e explora o suficiente para descobrir algo ainda melhor.

## Famílias Comuns de Algoritmos de RL

Agora que entendemos esse trade-off, vamos ver como os algoritmos de RL realmente aprendem a Política. Existem muitos algoritmos de RL, e a maioria deles se enquadra em três famílias. Não precisamos decorá-los agora. O objetivo é compreender a ideia central por trás de cada família.

**Métodos baseados em valor (Value-based).** O Agente aprende a **Função de Valor** que vimos anteriormente nos blocos fundamentais. A Política é então derivada dela: em cada Estado, escolha a Ação com o maior valor previsto. O **[Q-learning](https://outcomeschool.com/blog/value-function-and-q-learning)** é o exemplo clássico.

**Métodos baseados em política (Policy-based).** O Agente aprende a Política diretamente. Ele ajusta a Política na direção que aumenta a recompensa. Os métodos de **[Policy Gradient](https://outcomeschool.com/blog/policy-gradient-reinforce)** são o exemplo clássico.

**Métodos [Actor-Critic](https://outcomeschool.com/blog/actor-critic).** Uma combinação dos dois. Uma rede, o Actor (Ator), aprende a Política. Outra rede, o Critic (Crítico), aprende a **Função de Valor**. O Critic orienta o Actor.

Essa família inclui o **[PPO (Proximal Policy Optimization)](https://outcomeschool.com/blog/proximal-policy-optimization-ppo)**, que é um dos algoritmos mais utilizados para fazer [fine-tuning](/blog/como-funciona-fine-tuning-llms) de grandes modelos de linguagem com feedback humano.

A ideia central é a mesma em todas as famílias. Elas são apenas maneiras diferentes de aprender uma boa Política a partir de sinais de recompensa.

Se você quiser se aprofundar em Aprendizado por Reforço, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Onde o Aprendizado por Reforço é Utilizado?

Isso foi tudo sobre como o RL funciona nos bastidores. Agora, vamos ver onde o RL é efetivamente usado no mundo real. O RL aparece em diversos sistemas práticos.

- **Jogos.** O AlphaGo aprendeu a jogar Go em nível sobre-humano usando RL. O AlphaZero foi além e dominou Go, Xadrez e Shogi com a mesma abordagem. Muitos jogos de Atari também foram dominados por agentes de RL.
- **Robótica.** Robôs que aprendem a caminhar, agarrar objetos ou pilotar drones utilizam RL.
- **Carros autônomos.** A tomada de decisão no trânsito emprega conceitos de RL.
- **[Sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system).** Alguns sistemas recomendadores usam RL para otimizar o engajamento do usuário no longo prazo, em vez de focar apenas no próximo clique.
- **Modelos de decisão calibrada.** O Jev, o primeiro [System One Model](https://outcomeschool.com/blog/jev-and-system-one-models-explained), é treinado com RLCD (Reinforcement Learning for Calibrated Decisions), no qual a recompensa depende tanto de escolher a resposta certa quanto de reportar uma probabilidade honesta.
- **Grandes Modelos de Linguagem (LLMs).** LLMs modernos como o ChatGPT passam por fine-tuning com **[RLHF (Reinforcement Learning from Human Feedback)](/blog/rlhf-aprendizado-reforco-feedback-humano)** para se tornarem úteis, honestos e seguros.

Esse último ponto é o motivo pelo qual o RL se tornou tão importante no mundo da IA recentemente. O RLHF tem sido uma das principais razões pelas quais os LLMs modernos se comportam tão bem hoje.

Temos um programa completo sobre RLHF, Fine-tuning e Fundamentos de LLMs — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o Aprendizado por Reforço é Difícil

Agora que sabemos onde o RL é usado, vamos entender por que o RL é genuinamente difícil de fazer bem, para apreciarmos a complexidade do problema.

- **Os sinais de recompensa são esparsos.** Muitas vezes, o Agente só recebe uma recompensa no finalzinho de um episódio (vitória ou derrota, sucesso ou falha). É difícil descobrir qual ação anterior realmente causou aquele resultado. Isso é chamado de **problema de atribuição de crédito (credit assignment problem)**. Pense de volta no filhote. Se só disséssemos "bom garoto" no final de uma longa sessão de treino, o filhote teria dificuldade em descobrir qual de suas muitas ações mereceu o elogio. Esse é o problema de atribuição de crédito na vida real.
- **O ambiente está mudando.** Conforme a Política muda, os tipos de estados que o Agente visita também mudam. Os dados de treinamento não são fixos, o que torna o aprendizado instável.
- **Tentativa e erro custam caro.** Um jogo simulado pode rodar um milhão de episódios por dia. Um robô real não pode cair um milhão de vezes para aprender a andar. O RL no mundo real precisa aprender com pouquíssimas tentativas.
- **Projetar recompensas é complicado.** Uma recompensa mal projetada pode levar o Agente a burlar o sistema, encontrando maneiras de maximizar a recompensa sem realmente fazer o que queríamos. Isso é chamado de [**reward hacking**](https://outcomeschool.com/blog/reward-hacking). Uma forma de contornar isso é não escrever a recompensa manualmente e, em vez disso, [aprendê-la a partir de comparações humanas](https://outcomeschool.com/blog/decoding-deep-rl-from-human-preferences).

Esses problemas explicam por que grande parte da pesquisa moderna em RL busca tornar o aprendizado mais estável e eficiente com menos tentativas.

Uma maneira poderosa de aprender com menos tentativas no mundo real é deixar o Agente aprender dentro de um simulador aprendido do ambiente, em vez do mundo real. Temos um artigo detalhado sobre [Como funcionam os World Models?](https://outcomeschool.com/blog/how-do-world-models-work) que explica essa abordagem passo a passo.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **Aprendizado por Reforço = Agente + Ambiente + sinal de Recompensa.**
- O **Agente** aprende interagindo com o **Ambiente** e recebendo **Recompensas** de volta.
- A **Política** é a estratégia do Agente, mapeando cada estado para uma ação.
- O **objetivo** do RL é aprender uma Política que maximize a recompensa total ao longo do tempo.
- O RL é diferente do **aprendizado supervisionado** (sem rótulos) e do **aprendizado não supervisionado** (sem recompensas). O RL aprende puramente a partir de sinais de recompensa por meio da interação.
- Termos-chave para lembrar: **Estado, Ação, Recompensa, Política, Episódio, Retorno, Fator de Desconto, Exploração vs Explotação.**
- Os algoritmos de RL dividem-se em três famílias: **baseados em valor (value-based), baseados em política (policy-based) e actor-critic.**
- O RL impulsiona IAs de jogos, robôs, sistemas de recomendação e a etapa de alinhamento de LLMs modernos por meio de **RLHF**.

Agora entendemos o Aprendizado por Reforço de ponta a ponta.

No próximo artigo, vamos aprender em detalhes sobre **RLHF (Reinforcement Learning from Human Feedback)**, que é como o RL é usado para alinhar grandes modelos de linguagem como o ChatGPT às preferências humanas.

## Perguntas Frequentes

### O Aprendizado por Reforço precisa de dados rotulados?

Não. O Aprendizado por Reforço não tem um professor mostrando a resposta correta, portanto não existem rótulos. O Agente aprende puramente a partir do sinal de recompensa que recebe ao interagir com o Ambiente. Ele descobre a ação correta testando ações e observando a recompensa.

### O que são Agente, Estado e Ação quando o RL é usado em um LLM?

O Agente é o próprio LLM. O Estado é o histórico atual da conversa, e a Ação é gerar a próxima palavra. A recompensa então informa ao LLM se sua resposta foi boa ou ruim, que é exatamente como o RLHF usa o RL para fazer fine-tuning de modelos como o ChatGPT.

### A qual família de algoritmos de RL pertence o PPO?

O PPO pertence à família Actor-Critic. Nessa família, uma rede, o Actor, aprende a Política, e outra rede, o Critic, aprende a Função de Valor e orienta o Actor. O PPO é um dos algoritmos mais utilizados para fazer fine-tuning de grandes modelos de linguagem com feedback humano.

### O que é o problema de atribuição de crédito (credit assignment problem) em RL?

O problema de atribuição de crédito é a dificuldade de descobrir qual ação anterior causou o resultado final. Ele acontece porque os sinais de recompensa costumam ser esparsos, e o Agente pode receber uma recompensa apenas no final de um episódio, como uma vitória ou uma derrota.

### Por que o RL é difícil de usar em robôs reais?

A tentativa e erro custam caro no mundo real. Um jogo simulado pode rodar um milhão de episódios por dia, mas um robô real não pode cair um milhão de vezes para aprender a andar. Uma maneira de contornar isso é deixar o Agente aprender dentro de um simulador aprendido do ambiente, chamado de World Model.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/reinforcement-learning).
