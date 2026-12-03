---
title: "Tree of Thoughts (ToT): como funciona a árvore de pensamentos em LLMs"
description: "Tree of Thoughts faz o LLM testar vários próximos passos, avaliar os mais promissores e aprofundar apenas os melhores caminhos, como galhos de uma árvore."
slug: tree-of-thoughts-tot-llms
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/how-does-tree-of-thoughts-work.webp
imageCaption: "Representação visual da técnica Tree of Thoughts (ToT), mostrando a ramificação de raciocínios, avaliação de estados e busca pelos caminhos mais promissores em LLMs."
comments: true
---

**Tree of Thoughts** (Árvore de Pensamentos, ou ToT) é uma forma de fazer um LLM resolver um problema difícil testando vários próximos passos possíveis, verificando quais parecem promissores e aprofundando apenas nos melhores, exatamente como explorar os galhos de uma árvore.

Neste artigo, vamos aprender como funciona o Tree of Thoughts. Também veremos por que uma resposta passo a passo normal falha em problemas difíceis, o que significa um "pensamento" nesse contexto, como o LLM gera e julga vários pensamentos, como um algoritmo de busca percorre a árvore e volta atrás quando um caminho falha, um passo a passo completo no Jogo do 24 e onde a técnica funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- Como um LLM responde?
- O que é Chain of Thought?
- O problema do Chain of Thought
- O que é Tree of Thoughts?
- O que é um pensamento?
- Etapa 1: Dividir o problema em pensamentos
- Etapa 2: Gerar vários pensamentos
- Etapa 3: Julgar os pensamentos
- Etapa 4: Buscar pela árvore
- Um exemplo completo: o Jogo do 24
- Um esboço simples de código do Tree of Thoughts
- Chain of Thought vs Tree of Thoughts
- Onde o Tree of Thoughts funciona bem e onde falha

## Como um LLM responde?

Antes de mergulhar no Tree of Thoughts, precisamos entender como um LLM gera uma resposta.

Um LLM escreve texto um pequeno pedaço de cada vez. Esse pequeno pedaço de texto que um LLM escreve por vez é chamado de **[token](/blog/tokenizacao-em-llms)**. Um token é uma palavra ou parte de uma palavra. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

Um LLM escreve sua resposta da esquerda para a direita, um token após o outro. Depois que escreveu um token, ele não volta atrás para alterá-lo. Ele apenas continua avançando.

Digamos que pedimos a um amigo para resolver um quebra-cabeça, mas com uma regra rígida: ele precisa falar cada passo em voz alta e nunca pode dizer "espera, deixa eu tentar de outro jeito". Se ele der um único passo errado no início, a resposta inteira sai errada. É assim que um LLM comum responde.

## O que é Chain of Thought?

Agora, vamos entender a ideia que veio antes do Tree of Thoughts.

**Chain of Thought (Cadeia de Pensamento) é uma forma de pedir a um LLM que escreva seu raciocínio passo a passo antes de fornecer a resposta final.**

Suponha que perguntamos: "Uma loja tem 23 maçãs. Ela vende 20 e depois compra mais 6. Quantas maçãs ela tem agora?"

Sem Chain of Thought, o LLM pula direto para uma resposta e, às vezes, essa resposta está errada.

Com Chain of Thought, adicionamos uma frase como "Vamos pensar passo a passo." Agora, o LLM escreve:

```text
A loja começa com 23 maçãs.
Ela vende 20, então restam 23 - 20 = 3 maçãs.
Ela compra mais 6, então 3 + 6 = 9 maçãs.
A resposta é 9.
```

Aqui podemos ver que o LLM escreve pequenos passos um após o outro, como os elos de uma corrente. Cada passo se apoia no anterior. Esse truque torna os LLMs muito melhores em problemas de matemática e lógica.

Temos um artigo detalhado sobre [Chain-of-Thought Prompting](/blog/chain-of-thought-prompting-cot) que explica isso em profundidade.

## O problema do Chain of Thought

O Chain of Thought ainda é uma única cadeia linear. O LLM escolhe um primeiro passo, depois um segundo passo, depois um terceiro passo, e nunca olha para trás.

```text
Início
  ↓
Passo 1
  ↓
Passo 2
  ↓
Passo 3
  ↓
Resposta
```

Se o Passo 1 for uma escolha ruim, todos os passos seguintes serão construídos sobre uma base ruim. O LLM não tem como dizer: "Este caminho não está funcionando, deixe-me voltar e tentar um Passo 1 diferente."

Pense em como nós, humanos, resolvemos um quebra-cabeça difícil, como um Sudoku ou um labirinto. Tentamos algo. Se levar a um beco sem saída, voltamos atrás e tentamos outra coisa. Também comparamos algumas opções na nossa cabeça antes de escolher uma. Nós exploramos.

O Chain of Thought não explora. Ele apenas caminha em linha reta.

Podemos executar várias cadeias separadas e escolher a resposta final que aparecer com mais frequência, mas cada uma dessas cadeias ainda caminha em linha reta por conta própria. Temos um artigo detalhado sobre [Self-Consistency Prompting](/blog/self-consistency-prompting-llms) que aborda isso em profundidade.

Então, a pergunta é: como podemos fazer um LLM explorar vários caminhos, verificá-los e voltar atrás quando um caminho falha?

É aí que o Tree of Thoughts entra em cena para resolver o problema.

## O que é Tree of Thoughts?

**Tree of Thoughts é um método no qual um LLM constrói vários caminhos possíveis de raciocínio no formato de uma árvore, julga o quão promissor cada caminho é e usa um algoritmo de busca para manter os bons caminhos e descartar os ruins.**

Ele foi apresentado em 2023 em um artigo científico intitulado "Tree of Thoughts: Deliberate Problem Solving with Large Language Models", escrito por Shunyu Yao e outros pesquisadores da Universidade de Princeton e do Google DeepMind.

Aqui, os pensamentos são pequenos passos de raciocínio organizados como os galhos de uma árvore. Um ponto inicial se divide em vários galhos, e cada galho se divide novamente.

Ele se parece com o diagrama abaixo:

```text
                      [Problema]
                          ↓
          +---------------+---------------+
          ↓               ↓               ↓
    [Pensamento A]  [Pensamento B]  [Pensamento C]
          ↓               ↓               ↓
     +----+----+         [B1]         descartado
     ↓         ↓          ↓
    [A1]      [A2]       [B2]
     ↓         ↓
 [Resposta] descartado
```

Aqui podemos notar que o LLM não se comprometeu com um único caminho. Ele testou três pensamentos iniciais. O caminho C pareceu sem saída, então foi descartado. O caminho A2 também falhou. O caminho A1 chegou à resposta.

O Tree of Thoughts é composto por quatro partes:

- Dividir o problema em pensamentos
- Gerar vários pensamentos
- Julgar os pensamentos
- Buscar pela árvore

Vamos aprender sobre cada uma delas em detalhes.

## O que é um pensamento?

Antes de irmos para as etapas, precisamos entender o que significa um "pensamento" (thought) aqui.

**Um pensamento é um passo intermediário significativo rumo à solução do problema.**

Ele é maior do que um único token, mas menor do que a resposta inteira. O tamanho de um pensamento depende do problema:

- Em um quebra-cabeça matemático, um pensamento pode ser uma equação, como `4 + 9 = 13`.
- Em palavras cruzadas, um pensamento pode ser uma palavra preenchida na grade.
- Em escrita criativa, um pensamento pode ser um breve plano da história.

Um **estado** (state) é tudo o que temos até o momento: o problema original somado a todos os pensamentos do caminho atual. Cada caixa na árvore acima é um estado.

Agora, vamos avançar para as quatro etapas.

## Etapa 1: Dividir o problema em pensamentos

Primeiro, precisamos decidir como fatiar o problema em passos do tamanho de um pensamento.

O tamanho importa muito. Se um pensamento for pequeno demais, como uma única palavra, o LLM não consegue julgar se ele é bom ou ruim. Se um pensamento for grande demais, como a resposta inteira, o LLM não consegue criar muitas opções diferentes para ele.

Portanto, escolhemos um tamanho em que o LLM consiga gerar algumas opções diferentes e também consiga julgá-las. Essa escolha é feita por nós, as pessoas que projetam o sistema, com base no nosso caso de uso.

**Planejando sua transição para a área de IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

## Etapa 2: Gerar vários pensamentos

Em seguida, em cada estado, pedimos ao LLM que crie alguns próximos pensamentos possíveis. Essa parte é chamada de **thought generator** (gerador de pensamentos).

Existem duas maneiras comuns de fazer isso:

- **Sample (Amostragem):** Fazemos a mesma pergunta ao LLM algumas vezes, separadamente. A cada vez, ele retorna um próximo pensamento ligeiramente diferente. Isso funciona bem quando há muitas escolhas abertas, como na escrita criativa.
- **Propose (Proposta):** Pedimos ao LLM uma única vez para listar vários próximos pensamentos diferentes em uma só resposta. Isso funciona bem quando as escolhas são pequenas e limitadas, como em um quebra-cabeça matemático, pois evita receber o mesmo pensamento repetidas vezes.

Digamos que temos um pequeno quebra-cabeça matemático: recebemos os números 4, 9, 10 e 13, e precisamos combiná-los para formar 24. Veremos esse quebra-cabeça em detalhes mais adiante. Para o primeiro passo, o LLM pode propor:

```text
4 + 9 = 13  (restam: 10, 13, 13)
10 - 4 = 6  (restam: 6, 9, 13)
13 - 9 = 4  (restam: 4, 4, 10)
```

Aqui, cada linha é um pensamento candidato, e cada um abre um novo galho na árvore.

## Etapa 3: Julgar os pensamentos

Agora temos muitos galhos. Mas não podemos seguir todos eles, porque a árvore cresce muito rápido. Precisamos saber quais galhos parecem promissores.

Essa parte é chamada de **state evaluator** (avaliador de estado). O próprio LLM faz o julgamento. Simplesmente pedimos a ele que reflita sobre cada estado e dê uma opinião.

Temos um artigo detalhado sobre [LLM as a Judge](/blog/llm-as-a-judge-avaliacao-ia) que explica como um LLM pode avaliar o trabalho de outro LLM.

Existem duas formas comuns de fazer isso:

- **Value (Valor):** Mostramos ao LLM um estado e pedimos que ele o classifique. Por exemplo, no quebra-cabeça matemático, o LLM rotula cada estado como **sure** (certo), **likely** (provável) ou **impossible** (impossível) de alcançar o objetivo. Esses rótulos são convertidos em pontuações.
- **Vote (Voto):** Mostramos ao LLM todos os estados juntos e perguntamos: "Qual é o mais promissor?". O LLM vota em um deles. Repetimos a votação algumas vezes e contamos os votos.

Digamos que o estado seja "restam: 4, 4, 10". O LLM pode raciocinar assim:

```text
10 - 4 = 6, 6 * 4 = 24. Conseguimos chegar a 24.
Julgamento: sure
```

E para um estado como "restam: 1, 1, 2", ele pode raciocinar:

```text
O maior valor que podemos formar é (1 + 1) * 2 = 4. Pequeno demais para chegar a 24.
Julgamento: impossible
```

Isso é como um jogador de xadrez que olha para uma posição no tabuleiro e diz "isso parece ganho" ou "isso parece perdido", sem precisar jogar a partida inteira até o fim.

Para tornar o julgamento mais estável, podemos fazer a mesma pergunta de avaliação ao LLM algumas vezes e somar as pontuações. Um "sure" recebe uma pontuação alta, um "likely" recebe uma pontuação pequena e um "impossible" recebe quase zero.

O julgamento não precisa ser perfeito. Ele só precisa ser bom o suficiente para guiar a busca.

## Etapa 4: Buscar pela árvore

Por fim, precisamos de um plano para percorrer a árvore. Esse é o **algoritmo de busca** (search algorithm). O artigo original utiliza dois algoritmos bem conhecidos.

### Busca em Largura (Breadth-First Search — BFS)

**A Busca em Largura avança nível por nível. Em cada nível, ela mantém apenas os poucos melhores estados e descarta o restante.**

O número de estados que mantemos em cada nível é chamado de **limite de largura** (breadth limit), representado por `b`. Digamos que `b = 5`.

```text
Nível 1: gera vários pensamentos, julga, mantém os 5 melhores
   ↓
Nível 2: a partir desses 5, gera vários, julga, mantém os 5 melhores
   ↓
Nível 3: a partir desses 5, gera vários, julga, mantém os 5 melhores
```

É como um show de talentos com rodadas eliminatórias. Em cada rodada, muitas pessoas se apresentam e apenas as 5 melhores avançam para a próxima fase.

O BFS funciona bem quando o número de passos é pequeno e fixo, como no nosso quebra-cabeça matemático, que sempre exige exatamente 3 passos.

### Busca em Profundidade (Depth-First Search — DFS)

**A Busca em Profundidade aprofunda primeiro ao longo do caminho mais promissor. Se um estado for julgado como sem saída, ela volta ao estado anterior e tenta a próxima opção.**

Voltar atrás dessa forma é chamado de **backtracking**.

```text
        Problema
           ↓
           A
           ↓
     +-----+-----+
     ↓           ↓
     A1          A2
     ↓           ↓
 impossível     A2a
 volta para A    ↓
              Resposta
```

É como explorar um labirinto. Caminhamos por um corredor o máximo que conseguimos. Se dermos de cara com uma parede, voltamos até a última curva e pegamos outro corredor.

O DFS funciona bem quando o caminho é longo e há muitos passos, como ao preencher palavras cruzadas. De fato, o artigo científico usou DFS para pequenas palavras cruzadas 5x5, nas quais cada pensamento preenche uma palavra e uma palavra que quebra a grade faz a busca retroceder.

O Chain of Thought nunca consegue voltar atrás. O Tree of Thoughts consegue.

Agora que aprendemos sobre todas as quatro partes, é hora de vê-las trabalhando juntas.

## Um exemplo completo: o Jogo do 24

A melhor maneira de aprender isso é por meio de um exemplo.

O **Jogo do 24** (Game of 24) é um quebra-cabeça matemático. Recebemos quatro números e precisamos usar cada número exatamente uma vez, com `+`, `-`, `*` e `/`, para formar 24.

Vamos pegar os números `4, 9, 10, 13`.

**Etapa 1:** Dividimos o problema em pensamentos. Cada pensamento é uma equação que combina dois números. Assim, precisamos de exatamente 3 pensamentos para reduzir de 4 números para 1 número.

**Etapa 2:** Geramos no nível 1. O LLM propõe alguns primeiros movimentos:

```text
(a) 4 + 9 = 13    restam: 10, 13, 13
(b) 10 - 4 = 6    restam: 6, 9, 13
(c) 13 - 9 = 4    restam: 4, 4, 10
(d) 9 * 4 = 36    restam: 10, 13, 36
```

**Etapa 3:** Julgamos o nível 1. O LLM avalia cada estado:

```text
(a) 10, 13, 13  -> impossible
(b) 6, 9, 13    -> sure
(c) 4, 4, 10    -> sure
(d) 10, 13, 36  -> impossible
```

**Etapa 4:** Buscamos. Com BFS, mantemos os melhores, que são (c) e (b), e descartamos (a) e (d).

**Nível 2:** A partir de (c) "4, 4, 10", o LLM propõe:

```text
10 - 4 = 6    restam: 4, 6   -> sure (4 * 6 = 24)
4 + 4 = 8     restam: 8, 10  -> impossible
```

Mantemos "4, 6". O estado (b) também é expandido da mesma maneira, mas apenas para facilitar o entendimento, estamos acompanhando somente o caminho de (c) aqui.

**Nível 3:** A partir de "4, 6", o LLM propõe `4 * 6 = 24`. Chegamos a 24.

Agora, basta ler o caminho de volta a partir da raiz:

```text
13 - 9 = 4
10 - 4 = 6
4 * 6 = 24
```

Ou seja, `(10 - (13 - 9)) * 4 = 24`. Funciona perfeitamente.

No artigo científico, o GPT-4 com Chain of Thought resolveu apenas 4% desses quebra-cabeças. O GPT-4 com Tree of Thoughts, mantendo os 5 melhores estados em cada nível, resolveu 74%.

Com Chain of Thought, se a primeira equação fosse (a), toda a resposta falharia. Com Tree of Thoughts, (a) foi julgada como impossível e descartada logo no início.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Um esboço simples de código do Tree of Thoughts

Agora, vamos ver o código de uma versão bem simples de Tree of Thoughts com BFS. Aqui, `llm_propose` e `llm_judge` são funções auxiliares que enviam um prompt a um LLM e leem sua resposta de volta. Estamos ocultando seus detalhes internos para facilitar o entendimento.

```python
def tree_of_thoughts(problem, steps=3, keep=5):
    states = [problem]

    for level in range(steps):
        candidates = []
        for state in states:
            for thought in llm_propose(state):
                candidates.append(state + "\n" + thought)

        scored = [(llm_judge(c), c) for c in candidates]
        scored.sort(reverse=True)
        states = [c for score, c in scored[:keep]]

    return states[0]
```

Aqui, temos o seguinte funcionamento:

- `states` armazena os caminhos que estamos mantendo no momento. No início, contém apenas o problema.
- Em cada nível, para cada estado mantido, pedimos ao LLM para propor novos pensamentos e anexamos cada um ao caminho. Esse é o gerador de pensamentos (thought generator).
- `llm_judge` atribui uma pontuação a cada novo caminho. Por exemplo, "sure" pode virar uma pontuação alta e "impossible" uma pontuação muito baixa. Esse é o avaliador de estado (state evaluator).
- Ordenamos pela pontuação e mantemos apenas os `keep` melhores caminhos. Essa é a busca BFS com limite de largura `b`.
- Após o último nível, retornamos o melhor caminho.

É assim que as quatro partes se encaixam em poucas linhas de código.

## Chain of Thought vs Tree of Thoughts

Vamos resumir em uma tabela as diferenças entre Chain of Thought e Tree of Thoughts para facilitar a comparação.

| Ponto | Chain of Thought | Tree of Thoughts |
| --- | --- | --- |
| Formato do raciocínio | Uma única cadeia linear | Uma árvore com vários galhos |
| Opções em cada passo | Uma | Várias |
| Julga os próprios passos | Não | Sim |
| Pode voltar atrás após um erro | Não | Sim, com backtracking |
| Número de chamadas ao LLM | Uma | Muitas, frequentemente dezenas ou mais |
| Custo e tempo | Baixo | Alto |
| Melhor para | Problemas simples e passo a passo | Problemas difíceis que exigem tentativa e verificação |

Para dominar Engenharia de Prompt, Chain of Thought (CoT) Prompting e Modelos de Raciocínio, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde o Tree of Thoughts funciona bem e onde falha

**Vantagens:**

- Resolve problemas em que o primeiro movimento importa muito, como quebra-cabeças, planejamento e palavras cruzadas.
- Consegue se recuperar de um passo ruim descartando-o ou voltando atrás.
- Não exige novo treinamento. Funciona com qualquer LLM existente.
- Podemos ajustá-lo: mudar o limite de largura, o tamanho do pensamento ou o algoritmo de busca.

**Desvantagens:**

- É caro. Uma única pergunta pode exigir muitas chamadas ao LLM, custando mais dinheiro e levando mais tempo.
- A etapa de julgamento pode errar. Se o LLM classificar um bom caminho como "impossible", esse caminho é descartado para sempre.
- Precisamos projetar o tamanho do pensamento, os prompts e a busca para cada novo tipo de problema.
- Para perguntas fáceis, é um desperdício. O Chain of Thought já dá conta do recado.

**Nota:** Os novos [modelos de raciocínio](/blog/large-reasoning-models-lrms) são treinados para explorar, verificar e voltar atrás dentro da própria cadeia longa de raciocínio. Ainda assim, a ideia de Tree of Thoughts continua muito útil quando construímos nossos próprios [agentes](/blog/o-que-e-agente-de-ia-como-funciona) e queremos controle explícito sobre quantos caminhos são testados e como são julgados.

Agora você já compreende como funciona o Tree of Thoughts.

## Perguntas Frequentes

### O Tree of Thoughts precisa de um novo modelo ou de treinamento extra?

Não. O Tree of Thoughts não exige nenhum treinamento novo e funciona com qualquer LLM existente. O mesmo LLM propõe os próximos pensamentos e também os julga. Nós apenas projetamos o tamanho do pensamento, os prompts e o algoritmo de busca ao redor dele, podendo ajustar o limite de largura ou a estratégia de busca conforme o caso de uso.

### Quem introduziu o Tree of Thoughts?

O Tree of Thoughts foi introduzido em 2023 em um artigo científico intitulado "Tree of Thoughts: Deliberate Problem Solving with Large Language Models", escrito por Shunyu Yao e outros pesquisadores da Universidade de Princeton e do Google DeepMind. O artigo testou a abordagem em quebra-cabeças como o Jogo do 24 e pequenas palavras cruzadas 5x5.

### O Tree of Thoughts é mais caro do que o Chain of Thought?

Sim. O Chain of Thought precisa de apenas uma chamada ao LLM, enquanto o Tree of Thoughts frequentemente exige dezenas de chamadas ou mais para uma única pergunta, pois gera e julga muitos pensamentos. Por isso, custa mais dinheiro e consome mais tempo. Para perguntas fáceis, o Chain of Thought já resolve o problema.

### O que acontece se o LLM julgar erroneamente um bom caminho?

Esse caminho é descartado para sempre. Se o LLM classificar um bom caminho como "impossible", a busca nunca volta a ele. Para tornar o julgamento mais estável, podemos repetir a mesma pergunta de avaliação algumas vezes e somar as pontuações. O julgamento não precisa ser perfeito, apenas bom o suficiente para guiar a busca.

### Os modelos de raciocínio tornam o Tree of Thoughts desnecessário?

Não. Modelos de raciocínio mais recentes são treinados para explorar, verificar e voltar atrás dentro da sua própria cadeia longa de raciocínio. Porém, o Tree of Thoughts continua muito útil quando construímos nossos próprios agentes e queremos controle claro sobre quantos caminhos são tentados e como eles são julgados.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-tree-of-thoughts-work).
