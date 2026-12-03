---
title: "Chain-of-Thought (CoT): como funciona o prompting de cadeia de pensamento"
description: "Chain-of-Thought (CoT) Prompting é a técnica em que pedimos ao modelo para escrever seus passos de raciocínio antes da resposta final, aumentando sua precisão."
slug: chain-of-thought-prompting-cot
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/how-does-chain-of-thought-prompting-work.webp
imageCaption: "Diagrama explicativo de Chain-of-Thought (CoT) Prompting ilustrando a sequência de passos de raciocínio até a resposta final"
comments: true
---

Chain-of-Thought (CoT) Prompting é uma técnica em que pedimos ao modelo para escrever suas etapas de raciocínio antes de fornecer a resposta final. Em palavras simples, pedimos ao modelo para pensar em voz alta primeiro, e isso torna suas respostas mais precisas.

Neste artigo, vamos aprender como funciona o Chain-of-Thought (CoT) Prompting. Também veremos por que um modelo que pula direto para a resposta frequentemente erra, como fazê-lo raciocinar passo a passo corrige esse problema, a diferença entre zero-shot CoT e few-shot CoT, e onde essa técnica é realmente útil.

Vamos abordar os seguintes tópicos:

- O que é um prompt?
- O que é um LLM?
- O problema: quando o modelo pula direto para a resposta
- O que é Chain-of-Thought (CoT) Prompting?
- Um exemplo simples sem CoT e com CoT
- Zero-shot CoT vs Few-shot CoT
- Passo a passo de uma cadeia de raciocínio
- Por que o Chain-of-Thought Prompting funciona?
- Onde o Chain-of-Thought Prompting é útil
- Pontos importantes para ter em mente

## O que é um prompt?

Antes de mergulharmos no Chain-of-Thought Prompting, precisamos saber o que é um **prompt**.

Um **prompt** é a instrução em texto que damos a um modelo de IA. Em palavras simples, um prompt é a pergunta ou a tarefa que digitamos.

Digamos que abrimos uma ferramenta de IA baseada em chat e digitamos: "Qual é a capital da França?". Essa frase é o prompt. O modelo lê o prompt e nos devolve uma resposta.

Portanto, um prompt é apenas a nossa maneira de dizer ao modelo o que queremos.

## O que é um LLM?

Agora, vamos entender sobre qual tipo de modelo estamos falando.

**LLM = Large Language Model (Grande Modelo de Linguagem).**

Em palavras simples, um LLM é um modelo que leu uma quantidade gigantesca de textos e aprendeu a prever a próxima palavra. Essa é a ideia mais importante aqui.

Digamos que digitamos: "O céu é". O modelo já viu esse tipo de frase muitas vezes, então prevê a próxima palavra como "azul". Ele continua fazendo isso, uma palavra após a outra, até que a resposta completa seja formada.

Assim, um LLM constrói sua resposta palavra por palavra. Ele não enxerga a resposta inteira de uma só vez. Ele escreve a resposta da mesma forma que falamos uma frase: uma palavra de cada vez.

Essa forma de gerar texto uma palavra por vez é chamada de autorregressão. Temos um artigo detalhado sobre [modelos autorregressivos](/blog/modelos-autorregressivos-ia) que explica esse processo em profundidade.

Essa única ideia nos ajudará a entender por que o Chain-of-Thought Prompting funciona tão bem.

## O problema: quando o modelo pula direto para a resposta

Considere um problema matemático simples interpretado em texto.

> Uma loja tem 12 maçãs. Ela vende 5 maçãs pela manhã e compra mais 8 à noite. Quantas maçãs a loja tem agora?

A resposta correta é 15. Chegamos a isso fazendo 12 - 5 = 7 e, em seguida, 7 + 8 = 15.

Agora, suponha que apenas peçamos a resposta diretamente ao modelo. O modelo tenta prever o número final imediatamente, sem ter calculado as pequenas etapas intermediárias. Para um problema fácil, ele até pode acertar. Mas, em problemas mais difíceis, ele frequentemente pula para um número errado.

Por que isso acontece? Porque forçamos o modelo a produzir a resposta de uma só vez. Não demos a ele espaço para pensar passo a passo.

Como o modelo escreve palavra por palavra, se ele se compromete com um número final cedo demais, não tem chance de se corrigir.

Esse é o problema central. E é aqui que o Chain-of-Thought Prompting entra em ação para resolver isso.

## O que é Chain-of-Thought (CoT) Prompting?

**Chain-of-Thought (CoT) Prompting é uma técnica em que pedimos ao modelo para escrever seus passos de raciocínio antes de dar a resposta final.**

Em palavras simples, em vez de pedir a resposta diretamente, pedimos ao modelo para "pensar em voz alta" primeiro.

Vamos decompor o nome para deixar mais claro.

**Chain-of-Thought = Cadeia + de + Pensamento.**

Um **pensamento** (thought) é um pequeno passo de raciocínio. Uma **cadeia** (chain) é um conjunto de vários pequenos passos conectados uns aos outros, um após o outro. Portanto, uma Cadeia de Pensamento (Chain-of-Thought) é uma série de pequenas etapas de raciocínio que nos conduzem até a resposta final.

Digamos que estejamos resolvendo o problema das maçãs. Os pensamentos na cadeia são assim:

- Pensamento 1: Comece com 12 maçãs.
- Pensamento 2: Venda 5, logo 12 - 5 = 7 maçãs.
- Pensamento 3: Compre mais 8, logo 7 + 8 = 15 maçãs.
- Resposta final: 15.

Aqui, podemos ver que cada pensamento se apoia no anterior. Essa é a cadeia. É assim que o Chain-of-Thought Prompting guia o modelo.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com seu esforço, você pode migrar para estas funções:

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

Vamos visualizar a diferença entre as duas abordagens abaixo:

```text
   Sem CoT (pula direto para a resposta)

   Pergunta --> [ chuta o número final ] --> Resposta (muitas vezes errada)

   Com CoT (pensa passo a passo)

   Pergunta
      |
      v
   Pensamento 1: começa com 12 maçãs
      |
      v
   Pensamento 2: 12 - 5 = 7 maçãs
      |
      v
   Pensamento 3: 7 + 8 = 15 maçãs
      |
      v
   Resposta final: 15 (mais confiável)
```

Aqui, podemos ver que sem `CoT` o modelo vai da pergunta direto para a resposta em um único salto. Com `CoT`, a pergunta flui através de pequenos pensamentos, um após o outro, e somente o último pensamento entrega a resposta final.

## Um exemplo simples sem CoT e com CoT

A melhor maneira de aprender isso é analisando um exemplo.

Primeiro, veja abaixo um prompt sem Chain-of-Thought:

```text
P: Uma loja tem 12 maçãs. Ela vende 5 pela manhã e compra 8 à noite.
Quantas maçãs ela tem agora? Dê apenas o número final.
```

Aqui, dissemos ao modelo para fornecer apenas o número final. O modelo é forçado a pular direto para a resposta sem nenhum espaço para raciocinar. Em problemas mais difíceis, isso frequentemente leva a erros.

Agora, vamos adicionar Chain-of-Thought ao mesmo prompt, conforme abaixo:

```text
P: Uma loja tem 12 maçãs. Ela vende 5 pela manhã e compra 8 à noite.
Quantas maçãs ela tem agora? Vamos pensar passo a passo.
```

Aqui, adicionamos uma frase simples no final: "Vamos pensar passo a passo." Essa pequena frase funciona como o gatilho. Ela instrui o modelo a escrever seu raciocínio antes da resposta.

Agora o modelo responde da seguinte forma:

```text
Começamos com 12 maçãs.
Depois de vender 5, temos 12 - 5 = 7 maçãs.
Depois de comprar mais 8, temos 7 + 8 = 15 maçãs.
Portanto, a resposta final é 15.
```

Aqui, podemos notar que o modelo primeiro escreve as etapas e só então entrega a resposta final. O raciocínio fica exposto com clareza. Isso é o Chain-of-Thought Prompting em ação.

Problema resolvido!

## Zero-shot CoT vs Few-shot CoT

Agora, vamos entender que existem duas maneiras comuns de aplicar Chain-of-Thought Prompting.

A primeira é o **Zero-shot CoT**.

Em palavras simples, "zero-shot" significa que fornecemos zero exemplos. Apenas adicionamos uma frase como "Vamos pensar passo a passo" (ou *"Let's think step by step"*) e o modelo começa a raciocinar por conta própria. Essa é a maneira mais fácil, e já a vimos acima.

Veja novamente o prompt de Zero-shot CoT abaixo:

```text
P: Se um trem percorre 60 km em 1 hora, qual distância ele percorre em 3 horas?
Vamos pensar passo a passo.
```

Aqui, não demos nenhum exemplo. Apenas adicionamos a linha mágica "Vamos pensar passo a passo." O próprio modelo descobre as etapas sozinho.

A segunda maneira é o **Few-shot CoT**.

Em palavras simples, "few-shot" significa que fornecemos alguns exemplos primeiro. Mostramos ao modelo um ou dois problemas resolvidos com o raciocínio completo. Em seguida, fazemos nossa pergunta real. O modelo copia o mesmo estilo passo a passo.

Veja abaixo um prompt de Few-shot CoT:

```text
P: Uma caixa tem 4 canetas. Adicionamos mais 3 canetas. Quantas canetas há agora?
R: Começamos com 4 canetas. Adicionamos 3, então 4 + 3 = 7. A resposta é 7.

P: Um pote tem 10 balas. Comemos 6. Quantas balas restam agora?
R: Começamos com 10 balas. Comemos 6, então 10 - 6 = 4. A resposta é 4.

P: Uma estante tem 8 livros. Adicionamos mais 5. Quantos livros há agora?
R:
```

Aqui, demos primeiro dois exemplos resolvidos. Cada exemplo mostra o raciocínio, não apenas a resposta. Depois de observar esse padrão, o modelo responde à terceira pergunta da mesma maneira passo a passo. Ele escreverá: "Começamos com 8 livros. Adicionamos 5, então 8 + 5 = 13. A resposta é 13."

Portanto, o Zero-shot CoT usa uma instrução simples, enquanto o Few-shot CoT usa exemplos resolvidos para ensinar o padrão.

Veja na tabela abaixo as diferenças entre Zero-shot CoT e Few-shot CoT para facilitar a compreensão.

| Aspecto | Zero-shot CoT | Few-shot CoT |
| --- | --- | --- |
| Exemplos fornecidos | Nenhum | Alguns exemplos resolvidos |
| Como o raciocínio é acionado | Uma frase como "Vamos pensar passo a passo" | Mostrando exemplos resolvidos com etapas |
| Tamanho do prompt | Curto | Mais longo |
| Esforço de escrita | Muito baixo | Maior, pois escrevemos os exemplos |
| Ideal para | Problemas rápidos e comuns | Problemas mais difíceis ou incomuns |

Se você deseja dominar Engenharia de Prompt, Chain-of-Thought (CoT) Prompting e Prompt Chaining, temos um programa completo sobre isso — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Passo a passo de uma cadeia de raciocínio

Agora, vamos pegar um problema um pouco maior e percorrer a cadeia passo a passo.

> Suponha que uma turma tenha 30 alunos. 12 deles jogam futebol. Metade dos alunos restantes joga críquete. Quantos alunos jogam críquete?

Vamos acompanhar a cadeia.

**Passo 1:** Comece com 30 alunos no total.

**Passo 2:** 12 alunos jogam futebol. Portanto, os alunos restantes são 30 - 12 = 18.

**Passo 3:** Metade dos 18 alunos restantes joga críquete. Portanto, 18 dividido por 2 = 9.

**Passo 4:** Logo, a resposta final é que 9 alunos jogam críquete.

Podemos visualizar como o resultado de cada etapa flui para a próxima da seguinte forma:

```text
  Passo 1           Passo 2             Passo 3            Passo 4
+--------+      +-------------+     +-------------+     +----------+
| total  | ---> | restantes   | --> | críquete    | --> | resposta |
| = 30   |      | = 30 - 12   |     | = 18 / 2    |     | final    |
|        |      | = 18        |     | = 9         |     | = 9      |
+--------+      +-------------+     +-------------+     +----------+
                     ^                    ^
                     |                    |
               usa o total do      usa os restantes
                  Passo 1             do Passo 2
```

Aqui, podemos ver que cada etapa utiliza o resultado da etapa anterior. O Passo 2 precisa do total vindo do Passo 1. O Passo 3 precisa da quantidade restante vinda do Passo 2. Esse encadeamento de etapas é exatamente o motivo pelo qual chamamos a técnica de cadeia.

Se o modelo tentasse adivinhar "9" de uma só vez, poderia facilmente deslizar. Mas, ao trabalhar por cada etapa, ele se mantém no caminho certo. É assim que o Chain-of-Thought Prompting reduz erros.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Por que o Chain-of-Thought Prompting funciona?

Agora, a próxima grande pergunta é: por que esse truque simples funciona tão bem?

Lembre-se da ideia que vimos anteriormente: um LLM escreve sua resposta uma palavra de cada vez, e cada nova palavra depende das palavras escritas antes dela.

Quando o modelo escreve seu raciocínio, essas palavras de raciocínio passam a fazer parte do que ele lê em seguida. Assim, o modelo passa a construir sua resposta final em cima de etapas corretas e visíveis, em vez de tentar adivinhar do nada.

Digamos que estejamos fazendo um cálculo difícil de cabeça. É fácil cometer um erro. Mas, se escrevermos cada etapa no papel, temos muito mais chances de acertar. O Chain-of-Thought Prompting dá ao modelo exatamente esse "papel para rascunhar".

Outra razão é a seguinte: quebrar um problema grande em etapas pequenas torna cada etapa fácil. O modelo é muito bom em passos pequenos e simples. Ao encadear vários passos fáceis, ele consegue resolver um problema que parecia difícil como um todo.

Portanto, o modelo não está ficando mais inteligente. Estamos apenas dando espaço para ele pensar, e de maneira estruturada. Essa é a beleza do Chain-of-Thought Prompting.

Alguns modelos mais recentes são treinados para produzir essas etapas de raciocínio por conta própria, sem que precisemos adicionar nenhum prompt especial. Temos um artigo detalhado sobre [modelos de raciocínio de grande escala (Large Reasoning Models)](/blog/large-reasoning-models-lrms) que explica como isso funciona.

## Onde o Chain-of-Thought Prompting é útil

Agora que sabemos como funciona, vamos ver onde podemos utilizá-lo:

- Problemas matemáticos em texto, onde precisamos de vários pequenos cálculos.
- Quebra-cabeças lógicos, nos quais um único passo errado compromete toda a resposta.
- Perguntas de múltiplas etapas, em que a resposta depende de fatos anteriores.
- Tarefas de tomada de decisão, nas quais precisamos pesar algumas opções antes de escolher.
- Interpretação de texto, onde precisamos conectar diferentes partes de uma passagem.

Em todos esses cenários, a resposta não é um fato isolado; ela exige várias etapas. O Chain-of-Thought Prompting se encaixa perfeitamente nesses casos.

Quando um primeiro passo errado pode comprometer toda a resposta, podemos ir além e deixar o modelo testar vários caminhos, avaliá-los e voltar atrás quando um caminho falhar. Temos um artigo detalhado sobre [Tree of Thoughts](/blog/tree-of-thoughts-tot-llms) que explica isso passo a passo.

## Pontos importantes para ter em mente

Agora, vamos discutir alguns pontos importantes antes de encerrar.

- O Chain-of-Thought Prompting ajuda principalmente em problemas difíceis e de múltiplas etapas. Para perguntas muito simples, como "Qual é a capital da França?", não precisamos dele. A resposta é um fato único, então não há nada para dividir em etapas.
- O raciocínio que o modelo escreve é útil, mas nem sempre é perfeito. O modelo pode escrever passos que parecem corretos e ainda assim chegar a uma resposta errada. Por isso, em tarefas importantes, devemos conferir as etapas nós mesmos e não confiar cegamente nelas.
- Escrever as etapas significa que o modelo produz mais texto. Mais texto consome um pouco mais de tempo e custo. Para a maioria das tarefas, essa é uma troca justa por respostas melhores, mas devemos levar isso em conta conforme nosso caso de uso.

Portanto, a ideia é simples: em vez de pedir ao modelo a resposta diretamente, pedimos que ele pense passo a passo. O modelo escreve uma cadeia de pequenos pensamentos, e cada pensamento leva ao próximo, até chegarmos a uma resposta final confiável.

É assim que o Chain-of-Thought Prompting funciona, e é por isso que uma mudança tão pequena em nosso prompt pode fazer uma diferença tão grande.

## Perguntas Frequentes

### O Chain-of-Thought Prompting torna o modelo mais inteligente?

Não. O modelo não está ficando mais inteligente. Estamos apenas dando a ele espaço para pensar de forma estruturada. As palavras de raciocínio que ele escreve passam a fazer parte do que ele lê em seguida, de modo que ele constrói a resposta final sobre etapas visíveis em vez de adivinhar do zero.

### Devemos usar Chain-of-Thought Prompting para perguntas simples?

Não. Ele ajuda principalmente em problemas difíceis e de múltiplas etapas. Para uma pergunta simples como "Qual é a capital da França?", a resposta é um único fato, portanto não há o que dividir em etapas. Ele se adapta muito melhor a problemas matemáticos em texto, quebra-cabeças lógicos e questões de múltiplos passos.

### Podemos confiar totalmente nos passos de raciocínio que o modelo escreve?

Não. O raciocínio ajuda bastante, mas nem sempre é perfeito. O modelo pode escrever etapas que parecem corretas e ainda assim chegar a uma resposta incorreta. Assim, em tarefas críticas, devemos verificar os passos por conta própria e não confiar cegamente neles.

### O Chain-of-Thought Prompting aumenta o tempo e o custo?

Sim. Escrever todas as etapas significa que o modelo gera mais texto, e mais texto demanda um pouco mais de tempo e custo. Na maioria das tarefas, vale a pena pagar esse preço por respostas melhores, mas devemos considerar esse fator de acordo com o nosso caso de uso.

### Todos os modelos precisam de um prompt especial para raciocinar passo a passo?

Não. Alguns modelos mais novos já são treinados para produzir essas etapas de raciocínio automaticamente, sem que precisemos adicionar nenhum prompt especial. Para outros modelos, uma frase simples como "Vamos pensar passo a passo" ou alguns exemplos resolvidos aciona o raciocínio.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-chain-of-thought-prompting-work).
