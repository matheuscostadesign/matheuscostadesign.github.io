---
title: "Compactação de Contexto: como funciona o gerenciamento de janelas longas em agentes"
description: "A compactação de contexto transforma a parte antiga de uma conversa longa em um resumo curto, preservando os fatos importantes e liberando espaço na janela."
slug: compactacao-de-contexto-llms
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/how-does-context-compaction-work.webp
imageCaption: "Ilustração do funcionamento da compactação de contexto para gerenciar janelas longas em agentes de IA"
comments: true
---

A compactação de contexto (*context compaction*) é a técnica de reduzir a parte antiga de uma conversa longa em um resumo curto, de modo que os fatos importantes sejam preservados e a janela de contexto do modelo volte a ter espaço livre.

Neste artigo, vamos aprender como a compactação de contexto funciona em Large Language Models. Também veremos por que conversas longas estouram a janela de contexto, como a sumarização encolhe mensagens antigas sem perder os pontos essenciais e onde a compactação é usada em agentes de IA reais.

Vamos abordar os seguintes tópicos:

- O que é um Large Language Model?
- O que é a janela de contexto?
- O que é contexto?
- O problema das conversas longas
- A solução ingênua e por que ela falha
- O que é compactação de contexto?
- Como a sumarização impulsiona a compactação
- Um passo a passo prático
- Compactação de contexto em código
- Compactação em agentes de IA reais
- Por que a compactação de contexto é importante

## O que é um Large Language Model?

Antes de mergulhar na compactação de contexto, precisamos saber o que é um [Large Language Model](/blog/como-funciona-llm-large-language-model).

Um **Large Language Model** é um modelo que lê texto e prevê a próxima palavra.

Em palavras simples, é uma máquina de adivinhação muito boa. Nós fornecemos algumas palavras e ela adivinha qual palavra vem a seguir. Depois, adiciona essa palavra e adivinha novamente. Ela continua fazendo isso, uma palavra por vez.

Digamos que digitamos "Eu quero aprender". O modelo adivinha "machine". Agora o texto se torna "Eu quero aprender machine". O modelo lê tudo isso novamente e prevê a próxima palavra. É assim que um modelo escreve respostas longas, uma palavra após a outra.

**Nota:** Na verdade, o modelo trabalha com pequenos pedaços de palavras chamados **tokens**. Um token pode ser uma palavra inteira, parte de uma palavra ou até mesmo uma única letra. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

É assim que um Large Language Model funciona. Agora, vamos entender a janela de contexto.

## O que é a janela de contexto?

O modelo não consegue ler uma quantidade ilimitada de texto. Ele tem um limite de quantas palavras consegue manter de uma só vez.

A **[janela de contexto](/blog/janela-de-contexto-context-window-llms)** (*context window*) é o número máximo de tokens que o modelo consegue manter diante de si ao mesmo tempo.

Em palavras simples, a janela de contexto é o tamanho da memória de curto prazo do modelo. Se o limite for 4.000 tokens, o modelo só consegue manter em mente os últimos 4.000 tokens. Qualquer coisa além disso não cabe.

Digamos que a janela de contexto seja como um pequeno quadro branco. Só conseguimos escrever uma certa quantidade de palavras nele. Quando o quadro branco fica cheio, não podemos adicionar nenhuma palavra nova sem primeiro apagar algo.

Portanto, a janela de contexto é um espaço de tamanho fixo. Esse único fato é a raiz de todo o problema que vamos resolver. Agora, vamos entender o que realmente colocamos dentro dessa janela.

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## O que é contexto?

Tudo o que enviamos para o modelo de uma só vez é chamado de **contexto**.

Em palavras simples, o contexto é a pilha completa de texto que o modelo lê antes de responder. É a memória de trabalho do modelo para aquela tarefa específica.

Logo, contexto é o conjunto de todas as palavras reunidas que o modelo está observando neste momento. Em um chat, o contexto contém as instruções de sistema (*System Prompt*), todas as mensagens anteriores e a nova pergunta que acabamos de fazer.

Suponha que estamos conversando com um chatbot. O contexto é o registro contínuo de toda a nossa conversa até agora. O modelo lê esse registro inteiro todas as vezes antes de responder. É assim que ele [lembra do que dissemos antes](/blog/como-o-chatgpt-lembra-de-voce).

Aqui está o ponto importante: o contexto vive dentro da janela de contexto. A janela é a caixa, e o contexto é o conteúdo que colocamos dentro da caixa.

Projetar e gerenciar tudo o que entra nesse contexto é uma habilidade própria. Temos um artigo detalhado sobre [Engenharia de Contexto](/blog/engenharia-de-contexto-context-engineering) que aborda esse tema em profundidade.

É assim que o contexto funciona. Agora, vamos ver o problema que cria a necessidade da compactação de contexto.

## O problema das conversas longas

Suponha que estamos construindo um chatbot ou um [assistente de programação com IA](/blog/como-funciona-claude-code). Queremos usá-lo por horas. A conversa continua ficando cada vez mais longa. Cada mensagem que enviamos e cada resposta que o modelo dá é adicionada ao contexto.

Aqui está o problema: a caixa de contexto tem um tamanho fixo, mas a nossa conversa nunca para de crescer. Mais cedo ou mais tarde, a caixa fica cheia.

Vamos visualizar a caixa enchendo conforme abaixo:

```text
Janela de contexto (uma caixa fixa que comporta 8 mensagens)

Início do chat:      [ msg1 msg2 ........................ ]   muito espaço
Meio do chat:        [ msg1 msg2 msg3 msg4 msg5 msg6 .... ]   enchendo
Chat muito longo:    [ msg1 msg2 msg3 msg4 msg5 ... msg8 ]   CHEIA, sem espaço

Nova mensagem msg9 chega ->  não cabe. E agora?
```

Aqui, podemos ver que a caixa vai se enchendo conforme o chat cresce. Quando uma nova mensagem chega e a caixa já está cheia, ficamos travados. Não conseguimos adicionar a nova mensagem sem antes remover algo antigo.

Quando o contexto estoura, três coisas ruins acontecem. Primeiro, o modelo não consegue acomodar a nova mensagem, então retorna erro ou corta o texto antigo. Segundo, um contexto mais cheio deixa o modelo mais lento e mais caro, porque ele precisa ler mais tokens a cada turno. Terceiro, o modelo pode ficar confuso com excesso de texto antigo e perder o fio do que realmente importa.

Existe ainda mais um detalhe antes mesmo de a caixa ficar cheia. Um modelo lê o início e o final de um contexto longo muito melhor do que o meio. Temos um artigo detalhado sobre [O Problema do Lost in the Middle em LLMs](/blog/lost-in-the-middle-em-llms) que explica por que o meio acaba sendo silenciosamente ignorado.

Portanto, a pergunta é: como mantemos a conversa funcionando por horas sem que a caixa estoure?

## A solução ingênua e por que ela falha

A ideia mais óbvia é simples. Quando a caixa ficar cheia, jogue fora as mensagens mais antigas e mantenha apenas as mais recentes. Isso é chamado de **janela deslizante** (*sliding window*).

Em palavras simples, uma janela deslizante mantém uma faixa das mensagens recentes e deixa as antigas caírem para fora pela parte de trás, como a janela de um trem em movimento onde a paisagem antiga vai ficando para trás.

Descartar o texto mais antigo também é arriscado dentro do próprio modelo, e existe um artigo detalhado sobre [Attention Sinks](https://outcomeschool.com/blog/how-do-attention-sinks-work) que explica por que os primeiríssimos tokens nunca devem cair fora da janela.

Vamos ver isso com um exemplo. Suponha que a caixa comporte 4 mensagens. A conversa é:

```text
msg1 msg2 msg3 msg4 msg5 msg6
```

Aqui, temos seis mensagens, mas a caixa só comporta quatro. Quando `msg5` chega, descartamos `msg1`. Quando `msg6` chega, descartamos `msg2`. Mantemos sempre as últimas 4 mensagens.

Isso parece perfeito. Mas aqui está a pegadinha: as mensagens antigas frequentemente contêm fatos dos quais ainda precisamos.

Digamos que `msg1` tenha sido "Meu nome é Amit e estou construindo um app Android em Kotlin." Horas depois, perguntamos: "Qual linguagem eu estou usando?". Se já descartamos `msg1`, o modelo não faz ideia. O fato desapareceu para sempre. O modelo ou chuta errado ou diz que não sabe.

O problema dessa abordagem é que jogar fora mensagens antigas também joga fora fatos importantes escondidos dentro delas. Perdemos memória, não apenas palavras. Vamos ver como a próxima ideia resolve essa questão.

Se você quiser se aprofundar em Engenharia de Contexto, Memória em Agentes e Arquitetura de Agentes, além de construir um AI Coding Agent do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é compactação de contexto?

É aqui que a compactação de contexto entra em cena para salvar o dia.

**Compactação de contexto** é a técnica de reduzir a conversa antiga a um resumo curto, para que os fatos importantes permaneçam enquanto a caixa volta a ter espaço livre.

Em palavras simples, em vez de apagar mensagens antigas, nós as comprimimos. Substituímos uma longa pilha de texto antigo por uma pequena nota que mantém os fatos principais. A caixa fica mais vazia, mas a memória sobrevive.

Vamos dividir o termo para facilitar o entendimento.

**Compactação de Contexto = Contexto + Compactação**

"Contexto" é todo o texto que o modelo lê. "Compactação" significa comprimir algo para um tamanho menor. Logo, compactação de contexto significa comprimir o texto para um tamanho menor mantendo o que importa.

Digamos que temos um diário de 20 páginas do nosso dia. Não precisamos de todas as 20 páginas amanhã. Podemos escrever um resumo de meia página que guarda os acontecimentos importantes e jogar fora as 20 páginas. Perdemos os pequenos detalhes, mas mantemos a história. Essa meia página é o contexto compactado.

Vamos mapear essa ideia para a ação de fazer uma mala de viagem, para que fique bem clara na mente:

| Fazer uma mala de viagem | Compactação de contexto |
| --- | --- |
| A mala | A janela de contexto (tamanho fixo) |
| Todas as roupas | O histórico completo da conversa |
| As roupas transbordando | O contexto ficando cheio |
| Dobrar e embalar roupas a vácuo | Sumarizar mensagens antigas |
| A mala bem arrumada | O contexto compactado e menor |
| Jogar lixo fora e manter as roupas | Descartar enchimento e manter os fatos-chave |

Aqui, podemos ver que não jogamos nossas roupas fora quando a mala fica cheia. Nós as dobramos bem apertado para abrir espaço. A compactação de contexto faz exatamente a mesma coisa com palavras.

Esse é o coração do tema. Agora, vamos entender o motor que faz a compactação funcionar.

## Como a sumarização impulsiona a compactação

A maneira como reduzimos o texto antigo é por meio da **sumarização**.

Em palavras simples, sumarização significa pedir ao próprio modelo para ler as mensagens antigas e escrever uma nota curta que preserve apenas os pontos-chave.

Essa é a parte inteligente. O mesmo Large Language Model que responde às nossas perguntas é muito bom em resumir textos. Então o usamos para os dois trabalhos. Pedimos a ele: "Leia esta conversa antiga e escreva um resumo curto com os fatos importantes." Ele nos devolve uma nota minúscula.

Digamos que as mensagens antigas tenham 3.000 tokens de comprimento. Nós as enviamos ao modelo e pedimos um resumo. O modelo retorna uma nota de 200 tokens que ainda guarda o nome do usuário, o projeto, a linguagem e as decisões tomadas até o momento.

Agora descartamos os 3.000 tokens de mensagens antigas brutas e mantemos apenas o resumo de 200 tokens. Acabamos de liberar 2.800 tokens de espaço e não perdemos os fatos importantes. Esse é o truque completo.

Podemos visualizar esse fluxo como abaixo:

```text
 Mensagens antigas         O modelo           Resumo curto
   (3000 tokens)         (sumarizador)        (200 tokens)
  +--------------+                           +------------+
  | msg1 msg2    |  -->  +-----------+  -->  | fatos-chave|
  | msg3 ...     |       |  ler e    |       | nome       |
  | hist. bruto  |       | sumarizar |       | projeto    |
  +--------------+       +-----------+       +------------+

  Descarte 3000 tokens brutos, mantenha a nota de 200 tokens.
```

Aqui, vemos que as mensagens antigas brutas entram no modelo e uma pequena nota sai do outro lado, de modo que o mesmo modelo que responde às nossas perguntas também é o motor que encolhe o texto.

Mais um detalhe importante: podemos fazer isso repetidas vezes. Na próxima vez que a caixa encher, sumarizamos as novas mensagens antigas junto com o resumo anterior em um novo resumo ainda mais enxuto. Assim, a compactação se repete sempre que a caixa fica cheia.

Portanto, a sumarização é o motor e a compactação é o resultado. Agora, vamos ver isso em ação com números concretos.

## Um passo a passo prático

Aprender por meio de exemplos é a melhor forma de aprender. Vamos pegar um exemplo pequeno e acompanhar os números.

Suponha que nossa janela de contexto comporte 1.000 tokens. Definimos uma regra: quando o contexto ultrapassar 800 tokens, executamos a compactação.

**Passo 1:** A conversa cresce. Após muitos turnos, as mensagens antigas ocupam 700 tokens e as mensagens recentes ocupam 150 tokens. O total é 850 tokens. Ultrapassamos a marca de 800 tokens, então é hora de compactar.

**Passo 2:** Pegamos os 700 tokens de mensagens antigas e pedimos ao modelo para resumi-los. O modelo lê tudo e retorna um resumo curto com apenas 120 tokens. Esse resumo preserva o nome do usuário, o objetivo do projeto e as decisões principais.

**Passo 3:** Reconstruímos o contexto. Descartamos os 700 tokens de mensagens antigas e colocamos o resumo de 120 tokens no lugar. Mantemos os 150 tokens de mensagens recentes intactos, porque eles são atuais e detalhados.

O novo contexto fica assim:

```text
Antes da compactação (850 tokens, acima do limite):
  [ mensagens antigas: 700 ] + [ mensagens recentes: 150 ]   -> 850 (grande demais)

Depois da compactação (270 tokens, bastante espaço):
  [ resumo: 120 ] + [ mensagens recentes: 150 ]              -> 270 (muito espaço)

Liberamos 580 tokens e mantivemos todos os fatos importantes.
```

Aqui, podemos ver que o contexto caiu de 850 tokens para 270 tokens. Liberamos 580 tokens de espaço. As mensagens recentes permaneceram com todos os detalhes, e as mensagens antigas viraram um resumo curto que ainda guarda os fatos.

**Passo 4:** A conversa continua. O modelo agora lê o pequeno resumo mais as mensagens recentes. Ele ainda sabe nosso nome e nosso projeto, então responde corretamente. Quando a caixa encher novamente mais tarde, simplesmente executamos a compactação mais uma vez.

É assim que os números fecham. Agora, vamos ver isso em código.

## Compactação de contexto em código

Vamos olhar o código. Primeiro, veremos a janela deslizante ingênua — a versão com falha — abaixo:

```python
def naive_sliding_window(messages, max_messages):
    return messages[-max_messages:]
```

Aqui, mantivemos apenas os últimos `max_messages` itens. Isso descarta completamente as mensagens antigas, o que significa que perdemos todos os fatos escondidos dentro delas. Essa é a versão que esquece.

Agora, veja nosso código atualizado que compacta em vez de apagar:

```python
def compact_context(messages, recent_count, summarize):
    old = messages[:-recent_count]
    recent = messages[-recent_count:]

    summary = summarize(old)

    return [summary] + recent
```

Aqui, podemos ver o que fizemos:

- Dividimos o histórico em mensagens antigas (`old`) e nas últimas `recent_count` mensagens (`recent`).
- Chamamos `summarize(old)`, que pede ao modelo para comprimir as mensagens antigas em uma nota curta.
- Reconstruímos o contexto com o resumo curto (`summary`) seguido das mensagens recentes detalhadas (`recent`).

Os fatos antigos sobrevivem dentro do resumo. Os detalhes recentes permanecem completos. O contexto volta a ficar pequeno, permitindo que a conversa continue. O problema está resolvido.

**Nota:** Na prática, não compactamos após cada mensagem. Executamos a compactação apenas quando o contexto ultrapassa um limiar — por exemplo, 80% da janela. Isso mantém o custo baixo.

**Mantenha-se atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

É assim que o código funciona. Agora, vamos ver como ferramentas reais de IA usam essa técnica.

## Compactação em agentes de IA reais

A compactação de contexto não é apenas uma ideia no papel. Ela é amplamente utilizada em [agentes de IA](/blog/o-que-e-agente-de-ia-como-funciona) modernos e assistentes de programação.

Em palavras simples, um agente de IA é um programa que usa um Large Language Model para executar muitos passos em sequência, como ler arquivos, rodar comandos e corrigir código. Cada passo adiciona mais texto ao contexto. Ao longo de uma tarefa longa, o contexto fica gigantesco. Decidir quando compactar — e o que mais esse ciclo repetitivo precisa controlar — faz parte de [Loop Engineering](/blog/loop-engineering-em-ia).

Digamos que um assistente de programação esteja trabalhando há uma hora. Ele leu dezenas de arquivos e executou vários comandos. O histórico bruto agora é enorme e a caixa está quase cheia. Sem compactação, o assistente esqueceria o objetivo inicial da tarefa.

Então, o assistente executa a compactação de contexto em segundo plano. Ele resume os passos antigos em uma nota curta, como: "Objetivo: corrigir o bug de login. Já alterados `auth.py` e `login.py`. Testes passando." Em seguida, continua trabalhando com essa pequena nota somada aos passos mais recentes.

Há ainda mais um passo adiante. Uma boa compactação mantém algumas coisas intactas e nunca as resume. As instruções originais de sistema permanecem. O objetivo principal do usuário permanece. As mensagens mais recentes permanecem com todos os detalhes. Apenas o meio confuso é comprimido.

Assim, agentes modernos tratam a compactação como um recurso planejado, não como um improviso de última hora. Eles protegem as partes mais importantes e comprimem o restante. É assim que um agente trabalha em uma tarefa longa por horas sem nunca perder o fio da meada.

Se você quiser se aprofundar em Engenharia de Contexto, Memória em Agentes e Arquitetura de Agentes, além de construir um AI Coding Agent do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que a compactação de contexto é importante

Agora que entendemos a compactação de contexto por completo, vamos ver por que ela é importante para todos nós:

- Permite que chatbots e agentes funcionem por horas sem estourar a janela de contexto.
- Mantém os fatos importantes vivos enquanto descarta apenas o preenchimento desnecessário.
- Mantém custo e velocidade sob controle, pois o modelo lê menos tokens a cada turno.
- Transforma um limite rígido de memória em uma conversa fluida e contínua.

Dessa forma, podemos usar a compactação de contexto para resolver o interessante desafio de sustentar conversas longas dentro de uma memória pequena e fixa sem esquecer o que realmente importa.

## Perguntas Frequentes

### Qual é a diferença entre compactação de contexto e janela deslizante?

Uma janela deslizante (*sliding window*) apaga as mensagens mais antigas, enquanto a compactação de contexto as sumariza. Com a janela deslizante, os fatos escondidos em mensagens antigas desaparecem para sempre. Com a compactação, as mensagens antigas viram um resumo curto que preserva os fatos-chave, permitindo que o modelo continue se lembrando deles.

### A compactação de contexto perde alguma informação?

Sim, mas apenas os pequenos detalhes. A compactação substitui o longo histórico bruto por um resumo curto que guarda os fatos importantes, como o nome do usuário, o objetivo do projeto e as decisões principais. Apenas o preenchimento é descartado, então o modelo mantém a história enquanto a janela de contexto volta a ter espaço livre.

### Com que frequência devemos executar a compactação de contexto?

Devemos executar a compactação apenas quando o contexto ultrapassar um limiar, e não após cada mensagem. Por exemplo, podemos compactar quando o contexto atingir 80% da janela. Isso mantém o custo baixo. Quando a janela de contexto voltar a encher mais tarde, simplesmente executamos a compactação novamente.

### Quais partes do contexto nunca devem ser sumarizadas?

As instruções originais de sistema (*System Prompt*), o objetivo principal do usuário e as mensagens mais recentes devem permanecer na íntegra. Uma boa compactação protege essas partes e comprime apenas o meio confuso. É assim que um agente continua trabalhando em uma tarefa longa por horas sem perder o rumo.

### A compactação de contexto reduz custos?

Sim. Um contexto mais cheio torna o modelo mais lento e mais caro, porque ele precisa ler mais tokens a cada turno. A compactação reduz o histórico antigo a um resumo curto, de modo que o modelo lê menos tokens por turno e tanto o custo quanto a velocidade permanecem sob controle.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-context-compaction-work).
