---
title: "SGLang: como funciona o runtime otimizado com RadixAttention para agentes e LLMs"
description: "Entenda como o SGLang serve LLMs de alta performance para muitos usuários simultaneamente usando RadixAttention para reutilizar o KV Cache."
slug: como-funciona-sglang
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-sglang-work.webp
imageCaption: "Arquitetura do runtime SGLang com RadixAttention para reutilização de KV Cache e serving rápido de LLMs e agentes"
comments: true
---

O SGLang é um framework de serving de alta performance para grandes modelos de linguagem (LLMs). Ele entrega as respostas de um modelo para muitos usuários ao mesmo tempo, o mais rápido possível, usando ideias inteligentes como o RadixAttention para reutilizar trabalho já realizado.

Neste artigo, vamos aprender como o SGLang funciona. Também veremos qual problema ele resolve, como ele acelera o serving de grandes modelos de linguagem e quais são os conceitos inteligentes que o tornam especial.

Vamos abordar os seguintes tópicos:

- O que é o SGLang?
- Uma revisão rápida de como um LLM gera texto
- O problema que o SGLang resolve
- RadixAttention: o coração do SGLang
- Como o RadixAttention reutiliza trabalho anterior
- A linguagem frontend do SGLang
- Como o runtime e o frontend trabalham juntos
- Continuous batching no SGLang
- Saída estruturada e decodificação mais rápida
- Uma visão simples de ponta a ponta
- Recursos ainda mais poderosos do SGLang
- Como o SGLang se compara ao vLLM

## O que é o SGLang?

O SGLang é um [framework de serving](/blog/model-serving-ia-em-producao) de alta performance para grandes modelos de linguagem e modelos multimodais.

Em palavras simples, trata-se de uma ferramenta que pega um grande modelo de linguagem e serve suas respostas para muitos usuários simultaneamente, da forma mais rápida possível.

O nome SGLang vem de duas partes:

SGLang = `SG` (Structured Generation, ou Geração Estruturada) + `Lang` (Language, ou Linguagem).

Portanto, o próprio nome já nos diz duas coisas. Ele nos ajuda a gerar saídas estruturadas de maneira controlada e nos oferece uma pequena linguagem para escrever nossas instruções.

Não se preocupe, vamos estudar cada uma dessas partes em detalhes.

Por enquanto, guarde apenas isto: o `SGLang` possui duas peças principais que entregam esses dois recursos. Uma peça é o **runtime**, que é o motor que realmente executa o modelo com rapidez e cuida da saída estruturada. A outra peça é a **linguagem frontend**, que é a pequena linguagem que acabamos de mencionar — a maneira amigável de dizermos ao modelo o que fazer.

Agora, antes de entendermos por que o `SGLang` é rápido, precisamos primeiro compreender como um `LLM` gera texto. Assim que entendermos isso, a mágica do `SGLang` ficará muito clara.

## Uma revisão rápida de como um LLM gera texto

Um `LLM` escreve texto uma palavra por vez. Para ser mais preciso, ele escreve um **token** por vez.

Um **token** é um pequeno pedaço de texto. Pode ser uma palavra inteira, parte de uma palavra ou até mesmo um único caractere. Para fins de compreensão, podemos pensar em um token como aproximadamente uma palavra.

Assim, o modelo lê nossa entrada e produz um token. Em seguida, ele lê nossa entrada mais esse novo token e produz o token seguinte. Ele continua fazendo isso até que a resposta esteja completa.

Digamos que enviamos ao modelo a frase `"O céu está"`.

Primeiro, o modelo lê `"O céu está"` e produz `"azul"`.

Depois, ele lê `"O céu está azul"` e produz `"hoje"`.

Aqui, podemos notar algo importante. Para produzir cada novo token, o modelo olha para trás, para tudo o que veio antes.

No entanto, olhar repetidamente para todos os tokens anteriores desde o início seria muito lento. Por isso, o modelo armazena alguns números úteis calculados a partir dos tokens anteriores e os reutiliza. Esses números armazenados são chamados de **KV Cache**.

O **KV Cache** é a memória do modelo para os tokens que ele já processou. A sigla vem de *Key* (chave) e *Value* (valor). Não precisamos entrar na matemática profunda aqui; basta guardar esta ideia simples:

> O KV Cache é o trabalho salvo pelo modelo para os tokens que ele já viu, para que não precise refazer esse trabalho a cada novo token.

Esse [KV Cache](/blog/kv-cache-em-llms) é muito importante. Ele é a chave para entender por que o `SGLang` é tão rápido. Mantenha essa ideia em mente.

## O problema que o SGLang resolve

Agora, vamos entender o problema real.

No mundo real, um `LLM` não responde a apenas uma pessoa. Ele responde a milhares de pessoas ao mesmo tempo. E o mesmo modelo recebe muitas perguntas semelhantes repetidamente.

Suponha que construímos um chatbot. Toda conversa começa com a mesma instrução, chamada de [**system prompt**](/blog/system-prompt-como-funciona).

Um **system prompt** é um conjunto fixo de instruções que damos ao modelo antes que o usuário fale. Por exemplo: `"Você é um assistente prestativo."`.

Assim, a requisição de cada usuário começa com esse mesmo texto. O modelo precisa processar essa mesma instrução repetidas vezes, para cada usuário. Isso é trabalho desperdiçado.

Veja outro exemplo. Suponha que estamos construindo um [agente](/blog/o-que-e-agente-de-ia-como-funciona) que responde a perguntas sobre um documento. O documento é o mesmo para todas as perguntas. Ainda assim, o modelo lê o documento inteiro do zero a cada nova pergunta.

Isso é como ler um livro inteiro desde a página um toda vez que alguém faz uma pequena pergunta sobre ele. É lento e desperdiça esforço.

Portanto, o problema é claro: o modelo repete o mesmo trabalho caro muitas vezes. Precisamos de uma forma de fazer esse trabalho compartilhado apenas uma vez e reutilizá-lo.

É aqui que o `SGLang` entra em ação.

O `SGLang` foi construído em torno de uma ideia central: se duas requisições compartilham o mesmo texto inicial, elas podem compartilhar o trabalho salvo referente a esse texto. Esse trabalho salvo, como aprendemos, é o KV Cache.

A técnica que torna esse compartilhamento possível chama-se **RadixAttention**. Esse é o coração do `SGLang`.

## RadixAttention: o coração do SGLang

Vamos primeiro dividir esse nome em partes:

RadixAttention = `Radix` (uma forma de organizar textos por prefixos compartilhados) + [`Attention`](/blog/self-attention-em-transformers) (a operação central que um LLM usa para olhar para os tokens anteriores).

Para entender `Radix`, precisamos primeiro entender o que é um **prefixo**.

Um **prefixo** é a parte inicial que dois pedaços de texto têm em comum.

Por exemplo, observe `"O céu está azul"` e `"O céu está limpo"`. Ambas compartilham o prefixo `"O céu está"`. Depois disso, uma diz `"azul"` e a outra diz `"limpo"`.

O `SGLang` mantém uma estrutura inteligente chamada **árvore radix** (*radix tree*) para armazenar o KV Cache de muitas requisições.

Uma **árvore radix** é uma estrutura em forma de árvore que agrupa textos pelo seu prefixo compartilhado. Podemos pensar nela como uma árvore genealógica de frases. Frases que começam da mesma maneira compartilham o mesmo ramo. Elas só se dividem no ponto em que passam a ser diferentes.

Vamos deixar isso bem concreto com um pequeno exemplo.

Suponha que três usuários enviem estas três requisições:

- `"Você é um assistente prestativo. Qual é a capital da França?"`
- `"Você é um assistente prestativo. Qual é a capital do Japão?"`
- `"Você é um assistente prestativo. Conte uma piada."`

Aqui, podemos ver que todas as três compartilham o mesmo início: `"Você é um assistente prestativo."`.

Sem o `SGLang`, o modelo processaria `"Você é um assistente prestativo."` três vezes separadas.

Com o `SGLang`, a árvore radix armazena essa parte compartilhada uma única vez. Seu KV Cache é calculado apenas uma vez. Em seguida, cada requisição continua a partir dali. E sempre que algumas requisições ainda compartilham ainda mais texto, esse texto compartilhado se torna outro ramo que também é armazenado apenas uma vez.

Veja a árvore radix abaixo:

```text
          "Você é um assistente prestativo."
        (prefixo compartilhado, KV Cache salvo uma vez)
                         |
           +-------------+--------------+
           |                            |
           v                            v
  "Qual é a capital"            "Conte uma piada."
  (compartilhado por duas         (final único)
   requisições, KV Cache
   salvo uma vez)
           |
       +---+---+
       |       |
       v       v
  "da França?" "do Japão?"
    (único)      (único)
```

Aqui, podemos ver que o início comum, `"Você é um assistente prestativo."`, fica no topo como um ramo compartilhado. Seu trabalho salvo é calculado apenas uma vez. Abaixo dele, as duas requisições que perguntam sobre uma capital compartilham ainda mais texto: `"Qual é a capital"`. Assim, essa parte se torna outro ramo compartilhado, e seu trabalho salvo também é armazenado apenas uma vez. Somente na base é que `"da França?"` e `"do Japão?"` se dividem em suas próprias partes únicas. A requisição `"Conte uma piada."` compartilha apenas o ramo superior e depois segue seu próprio caminho. Nenhum dos ramos compartilhados é recalculado.

É assim que o RadixAttention economiza uma quantidade enorme de trabalho. O prefixo compartilhado é processado uma vez, e esse trabalho salvo é reutilizado por outras requisições que o compartilham, enquanto permanecer na memória.

O problema está resolvido.

## Como o RadixAttention reutiliza trabalho anterior

Agora, vamos entender o passo a passo que o `SGLang` segue. Isso deixará tudo muito claro.

**Passo 1:** Uma nova requisição chega. Por exemplo: `"Você é um assistente prestativo. Qual é a capital da Itália?"`.

**Passo 2:** O `SGLang` consulta sua árvore radix. Ele verifica quanto do início dessa requisição já existe na árvore.

**Passo 3:** Ele descobre que `"Você é um assistente prestativo. Qual é a capital"` já está lá, porque as requisições anteriores sobre França e Japão adicionaram esse trecho. Então, ele reutiliza o KV Cache salvo para toda essa parte, sem recalculá-la.

**Passo 4:** Apenas a parte nova — `"da Itália?"` — é processada do zero. O novo trabalho salvo é então adicionado como um novo ramo na árvore.

**Passo 5:** O modelo gera a resposta um token por vez, exatamente como aprendemos antes.

Assim, quanto mais texto diferentes requisições compartilham, mais trabalho o `SGLang` economiza. Esse compartilhamento é automático. Não precisamos fazer nada especial para ativá-lo.

Há mais uma coisa a entender. A memória que armazena o KV Cache é limitada. Ela não pode guardar tudo para sempre.

Portanto, o `SGLang` precisa decidir o que manter e o que descartar quando a memória enche. Ele usa uma regra simples e inteligente: remove primeiro os ramos usados há mais tempo (*least recently used*, ou LRU). Isso significa que os ramos que ninguém utiliza há mais tempo são removidos primeiro.

Essa é uma escolha inteligente. Os prefixos compartilhados populares, como o system prompt, permanecem na memória porque são usados o tempo todo. Já as partes raras e pontuais são removidas quando espaço é necessário.

É assim que o `SGLang` mantém o trabalho salvo mais útil e o reutiliza ao máximo.

Temos um artigo detalhado sobre [como o prompt caching funciona](/blog/prompt-caching-como-funciona) que explica esse mecanismo em profundidade.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para papéis como:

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

## A linguagem frontend do SGLang

Até agora, aprendemos sobre o motor. Agora é hora de conhecer a parte amigável: a **linguagem frontend**.

A **linguagem frontend** é uma forma simples de escrevermos nossas instruções para o modelo diretamente dentro do nosso código `Python`.

Por que precisamos disso? Porque tarefas reais raramente são uma única pergunta. Uma tarefa real costuma ter várias etapas.

Suponha que queremos que o modelo faça o seguinte:

- Leia um parágrafo.
- Faça um resumo dele.
- Em seguida, traduza o resumo para o francês.

Essas são três etapas que dependem umas das outras. Escrever tudo isso manualmente e ainda manter tudo rápido ao mesmo tempo é difícil.

Por isso, a linguagem frontend nos permite descrever essas etapas com clareza. Podemos escrever uma sequência de chamadas ao modelo, misturar nosso próprio texto e capturar a saída do modelo em variáveis.

Veja um pequeno exemplo abaixo:

```python
import sglang as sgl

@sgl.function
def summarize_and_translate(s, paragraph):
    s += "Summarize this paragraph:\n" + paragraph + "\n"
    s += "Summary: " + sgl.gen("summary", max_tokens=64)
    s += "Now translate the summary to French.\n"
    s += "French: " + sgl.gen("french", max_tokens=64)
```

Aqui, definimos uma função que executa duas chamadas ao modelo em ordem:

- A variável `s` armazena a conversa em crescimento. Vamos adicionando texto a ela continuamente.
- `sgl.gen("summary", ...)` pede ao modelo que gere o resumo e salva o resultado sob o nome `summary`.
- Depois disso, pedimos ao modelo que traduza o texto e salvamos o resultado sob o nome `french`.

Assim, descrevemos todo o fluxo em passos simples, e o `SGLang` executa tudo de forma eficiente nos bastidores.

Essa é a beleza da linguagem frontend: escrevemos nossa intenção de forma direta, e o runtime cuida da velocidade e do compartilhamento.

## Como o runtime e o frontend trabalham juntos

Agora, vamos conectar as duas peças que aprendemos.

A linguagem frontend é como descrevemos a tarefa. O runtime é o motor que a executa rapidamente usando o RadixAttention.

Aqui está a parte interessante: o frontend entende a estrutura do nosso programa. Ele sabe quais partes são fixas e compartilhadas e quais partes são novas.

Assim, quando muitas requisições executam o mesmo programa, elas naturalmente compartilham os mesmos prefixos. O runtime percebe isso e reutiliza o KV Cache por meio da árvore radix.

Em palavras simples, o frontend e o runtime foram projetados para se ajudar mutuamente. O frontend expõe a estrutura compartilhada, e o runtime a explora para ganhar velocidade.

Esse trabalho em equipe é o motivo central pelo qual o `SGLang` é ao mesmo tempo fácil de usar e rápido.

## Continuous batching no SGLang

Agora, vamos conhecer outra ideia que ajuda o `SGLang` a se manter rápido. Essa ideia não é exclusiva do `SGLang` — muitos sistemas modernos de serving também a utilizam. Ela se chama **[continuous batching](/blog/continuous-batching-em-llms)**.

Primeiro, o que é um **batch**? Um **batch** é um grupo de requisições que o modelo processa juntas ao mesmo tempo. Processar muitas requisições em conjunto é muito mais eficiente do que processá-las uma por uma.

Mas existe um problema com o batching simples. Requisições diferentes terminam em momentos diferentes. Um usuário pode querer uma resposta curta e outro pode querer uma resposta longa.

No batching tradicional, esperávamos o grupo inteiro terminar antes de iniciar um novo grupo. Isso significa que requisições rápidas ficam presas esperando pelas lentas. Isso desperdiça tempo.

É aí que entra o **continuous batching**.

**Continuous batching** significa que, assim que uma requisição do grupo termina, uma nova requisição que estava na fila ocupa seu lugar imediatamente. Não esperamos o grupo inteiro finalizar.

Suponha que temos um batch de quatro requisições. A requisição dois termina cedo. Em vez de deixar um espaço vazio, o `SGLang` preenche esse slot imediatamente com a próxima requisição em espera.

Veja a diferença abaixo:

```text
Batching tradicional (slot fica vazio, tempo desperdiçado):

  Slot 1: [ R1 executando ............ ]
  Slot 2: [ R2 concluída ] [ vazio, esperando o grupo inteiro ]
  Slot 3: [ R3 executando ............ ]
  Slot 4: [ R4 executando ............ ]

Continuous batching (slot vazio preenchido imediatamente):

  Slot 1: [ R1 executando ............ ]
  Slot 2: [ R2 concluída ] [ R5 inicia imediatamente ........ ]
  Slot 3: [ R3 executando ............ ]
  Slot 4: [ R4 executando ............ ]
```

Aqui, podemos ver que no batching tradicional, o slot da requisição finalizada fica ocioso até que todo o grupo termine. No continuous batching, uma nova requisição em espera, `R5`, entra imediatamente naquele slot. Nenhum slot fica parado.

Assim, o modelo é mantido sempre ocupado. Nenhum espaço fica vazio. Isso mantém o hardware trabalhando em plena capacidade e atende mais usuários no mesmo intervalo de tempo.

É assim que o continuous batching extrai o máximo da máquina.

Um ponto importante para lembrar: o continuous batching é uma técnica comum, portanto não é a parte que torna o `SGLang` especial. O diferencial é que o `SGLang` combina continuous batching com RadixAttention. O RadixAttention reutiliza o trabalho compartilhado por meio da árvore radix, e o continuous batching mantém a máquina ocupada. Essa combinação é o que faz o `SGLang` brilhar quando muitas requisições compartilham um longo início em comum.

Para aprender como motores de serving se mantêm rápidos — KV Cache, Continuous Batching, Prompt Caching e Paged Attention — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Saída estruturada e decodificação mais rápida

Vamos lembrar do nome novamente. O `SGLang` tem a expressão "Structured Generation" (Geração Estruturada) no nome. Agora, finalmente vamos entender essa parte.

Muitas vezes, não queremos texto livre do modelo. Queremos a resposta em um formato fixo.

Por exemplo, podemos querer uma resposta em `JSON` como esta:

```json
{
  "name": "Italy",
  "capital": "Rome"
}
```

Um **JSON** é um formato simples e muito comum usado para armazenar dados como um conjunto de nomes e valores. Muitos programas leem e escrevem dados nesse formato.

O problema é que um modelo comum pode produzir um `JSON` ligeiramente quebrado. Ele pode esquecer uma chave ou adicionar palavras extras. Com isso, nosso programa não consegue ler a resposta.

Por isso, o `SGLang` nos permite forçar a saída a seguir um formato fixo. Passamos uma regra para o formato, e o `SGLang` garante que cada token gerado siga essa regra.

Isso se chama **[constrained decoding](/blog/constrained-decoding-em-llms)** (decodificação restrita).

**Constrained decoding** significa que o modelo só tem permissão para escolher tokens que mantenham a saída válida para o formato definido. Se um token quebraria o formato, ele simplesmente não é permitido.

Assim, a saída é sempre válida. Nunca recebemos um `JSON` quebrado. O problema está resolvido.

E há um bônus aqui. Como o formato já define previamente algumas partes fixas da saída, o `SGLang` pode às vezes preencher essas partes fixas muito rapidamente, em vez de pedir ao modelo que gere cada uma delas um token por vez. Isso torna a saída estruturada mais rápida também.

É assim que o `SGLang` nos entrega respostas confiáveis, bem formatadas e rápidas.

## Uma visão simples de ponta a ponta

Agora, vamos juntar toda a história em um único fluxo simples.

**Passo 1:** Escrevemos nossa tarefa usando a linguagem frontend do `SGLang`. Descrevemos as etapas e o formato desejado.

**Passo 2:** Nossa requisição vai para o runtime do `SGLang`, que é o motor.

**Passo 3:** O runtime consulta a árvore radix e verifica se há algum prefixo compartilhado, como o system prompt. Se ele já estiver lá, reutiliza o KV Cache salvo por meio do RadixAttention.

**Passo 4:** Apenas a parte nova da nossa requisição é processada do zero, e seu trabalho salvo é adicionado à árvore.

**Passo 5:** Nossa requisição entra em um batch. Graças ao continuous batching, o motor permanece totalmente ocupado e serve muitos usuários juntos.

**Passo 6:** O modelo gera a resposta um token por vez. Se pedimos um formato fixo, o constrained decoding mantém cada token válido.

**Passo 7:** Recebemos nossa resposta, rápida e no formato correto.

Veja o fluxo completo abaixo:

```text
    Escrevemos a tarefa (linguagem frontend)
                      |
                      v
           Runtime do SGLang (motor)
                      |
                      v
  Verifica a árvore radix por prefixo compartilhado
                      |
         +------------+------------+
         |                         |
 prefixo encontrado           parte nova
         |                         |
         v                         v
 reutiliza KV Cache        processa do zero e
 salvo (RadixAttention)    adiciona à árvore
         |                         |
         +------------+------------+
                      |
                      v
   Entra em um batch (continuous batching mantém
                 o motor ocupado)
                      |
                      v
         Gera um token por vez
    (constrained decoding mantém o formato)
                      |
                      v
         Resposta rápida e bem formatada
```

Aqui, podemos ver a requisição fluindo do nosso código frontend para o runtime, passando pela árvore radix onde o trabalho compartilhado é reutilizado, entrando em um batch que mantém o motor ocupado e, por fim, saindo como uma resposta válida.

É assim que o `SGLang` funciona do início ao fim.

Temos um artigo detalhado sobre [otimização de inferência em LLMs](/blog/otimizacao-de-inferencia-em-llms) que cobre o panorama mais amplo dessas técnicas.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Recursos ainda mais poderosos do SGLang

Já vimos todo o fluxo central do `SGLang`. Mas o `SGLang` é uma ferramenta ampla e moderna, que faz muito mais do que o núcleo básico. Vamos analisar seus outros recursos poderosos em palavras simples. Muitos deles também estão presentes em outras ferramentas modernas de serving, portanto não são exclusivos do `SGLang`.

Antes de listá-los, precisamos de um pequeno conceito. Quando um modelo responde, existem dois estágios. Primeiro, ele lê o prompt inteiro de uma só vez. Esse estágio é chamado de [**prefill**](/blog/prefill-vs-decode-inferencia-llms). Em seguida, ele escreve a resposta um token por vez. Esse estágio é chamado de **decode**. Muitos dos recursos abaixo aceleram esses dois estágios.

**Chunked prefill.** Alguns prompts são muito longos, como um documento grande. Ler um prompt tão extenso de uma só vez pode bloquear todos os outros usuários. Por isso, o `SGLang` pode dividir um prompt longo em pedaços menores (*chunks*) e lê-los aos poucos, intercalados com a escrita das respostas. Isso mantém o processamento fluido para todos os usuários.

**[Speculative decoding](/blog/speculative-decoding-em-llms).** Escrever um token por vez é lento. Por isso, o `SGLang` pode prever vários tokens à frente usando um modelo auxiliar pequeno e rápido, e depois verificar esses palpites com o modelo principal em uma única etapa. Quando os palpites estão corretos, obtemos vários tokens de uma só vez, fazendo a resposta sair mais rápido. O `SGLang` também oferece suporte ao [EAGLE](https://outcomeschool.com/blog/decoding-eagle), que aumenta a taxa de acerto desses palpites ao fazer o rascunho no nível das representações internas (*features*) do modelo em vez do nível de tokens.

**[Desagregação de prefill e decode](/blog/desagregacao-prefill-decode-llms).** Os estágios de prefill e decode têm necessidades diferentes. O prefill exige muito poder bruto de computação. O decode exige muita largura de banda de memória e trocas rápidas. Por isso, o `SGLang` pode executar esses dois estágios em máquinas separadas, cada uma ajustada para sua própria função, enquanto um roteador inteligente envia cada requisição para o lugar certo. Isso costuma ser chamado de *PD disaggregation* e ajuda o `SGLang` a operar com fluidez em altíssima escala.

**Divisão de um modelo entre múltiplas GPUs.** Alguns modelos são grandes demais para caber em uma única GPU. Uma GPU é o chip poderoso que efetivamente executa o modelo. Por isso, o `SGLang` pode dividir um único modelo entre várias GPUs para que ele caiba na memória e rode rápido. Para modelos muito grandes do tipo [mixture-of-experts](/blog/mixture-of-experts-moe-ia), nos quais o modelo é composto por várias partes especializadas menores (*experts*), o `SGLang` consegue até distribuir esses experts entre várias máquinas. É assim que ele serve alguns dos maiores modelos do mundo.

**Quantização.** Os números internos de um modelo ocupam muita memória. A [quantização](/blog/quantizacao-de-modelos-llms) reduz esses números para uma representação menor, fazendo com que o modelo use menos memória e rode mais rápido, com quase nenhuma perda de qualidade. O `SGLang` oferece suporte a muitos desses formatos reduzidos.

**Serving de várias versões customizadas ao mesmo tempo.** Às vezes temos muitas versões personalizadas pequenas do mesmo modelo base, cada uma treinada para uma tarefa diferente. O `SGLang` consegue servir muitas dessas versões juntas no mesmo batch, em vez de carregar cada uma em sua própria máquina. Isso economiza muitos recursos.

**Compreensão de imagens e muito mais.** O `SGLang` não serve apenas para texto. Ele também consegue servir modelos que entendem imagens e continua adicionando suporte a mais modalidades, como vídeo. É por isso que ele é chamado de framework para grandes modelos de linguagem e modelos multimodais.

**Um escalonador (scheduler) inteligente.** O continuous batching, que vimos antes, mantém os slots cheios. O escalonador lida com outro tipo de espera. A GPU faz o trabalho pesado, enquanto a CPU — a parte que planeja o trabalho — decide o que executar em seguida. O `SGLang` faz esse planejamento enquanto a GPU ainda está ocupada, de modo que a GPU quase nunca precisa esperar pelo próximo passo.

**Balanceamento de carga ciente de cache (cache-aware load balancing).** Quando o `SGLang` roda em várias máquinas, ele tenta enviar cada requisição para a máquina que já tem o trabalho compartilhado salvo em cache. Dessa forma, a reutilização que aprendemos com o RadixAttention continua funcionando mesmo entre múltiplos servidores.

Portanto, o `SGLang` é muito mais do que RadixAttention. Ele é uma ferramenta completa e moderna de serving com diversos recursos que trabalham juntos para tornar o serving de grandes modelos de linguagem rápido, acessível e confiável.

Se você quiser se aprofundar em Speculative Decoding, Mixture of Experts (MoE), Quantização e IA Multimodal, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o SGLang se compara ao vLLM

O [`vLLM`](/blog/como-funciona-vllm) é outra ferramenta para serving de grandes modelos de linguagem. É uma das ferramentas mais populares do mundo para esse trabalho. Portanto, é natural perguntar em que o `SGLang` difere dele. Vamos olhar o cenário de forma honesta, sem favorecer nenhum dos dois.

Primeiro, a verdade mais importante: tanto o `SGLang` quanto o `vLLM` são excelentes e, ao longo do tempo, tornaram-se bastante semelhantes. Ambos são rápidos. Ambos atendem muitos usuários simultaneamente. Ambos reutilizam o trabalho salvo — o KV Cache — para textos compartilhados. Ambos conseguem produzir saídas estruturadas como `JSON`. Ambos oferecem inclusive o mesmo estilo de API simples, de modo que muitas vezes podemos migrar de um para o outro sem alterar muito código.

Então, o que realmente é diferente?

A primeira diferença está em como eles reutilizam texto compartilhado. O `SGLang` faz a correspondência de texto compartilhado de forma muito precisa, pedaço por pedaço, usando sua árvore radix. O `vLLM` faz a correspondência de texto compartilhado em blocos de tamanho fixo. Em palavras simples, o `SGLang` frequentemente consegue aproveitar compartilhamentos que o `vLLM` deixaria passar, especialmente em conversas longas de vai e volta em que cada turno adiciona um pouco mais de texto. Quando muitas requisições começam exatamente com o mesmo texto fixo, ambos se saem muito bem. Essa correspondência baseada em blocos no `vLLM` está ligada ao PagedAttention, e temos um artigo detalhado sobre [PagedAttention](/blog/paged-attention-em-llms) que explica como ele funciona.

A segunda diferença é alcance e maturidade. O `vLLM` existe há um pouco mais de tempo. Ele tem a maior comunidade e o histórico mais longo em produção, por isso costuma ser a escolha padrão para serving de uso geral. O `SGLang` é mais recente, mas cresceu muito rápido e hoje já é utilizado em altíssima escala, atendendo um número enorme de requisições todos os dias em muitas grandes empresas. Ambos rodam em uma ampla variedade de hardware, ou seja, diversos tipos de chips de diferentes fabricantes. Assim, os dois são amplamente testados no mundo real. O motor que deliberadamente segue o caminho oposto é o [TensorRT-LLM](/blog/como-funciona-tensorrt-llm), que roda apenas em GPUs NVIDIA e abre mão dessa amplitude em troca de kernels altamente ajustados para cada geração de GPU.

A terceira diferença é o que o `SGLang` adiciona por cima. O `SGLang` oferece a linguagem frontend que vimos antes, facilitando a escrita de tarefas em múltiplas etapas. Ele também possui suporte muito forte para saída estruturada, com pouquíssima perda de desempenho. E ele brilha quando muitas requisições compartilham bastante texto, como chats longos, agentes ou perguntas e respostas sobre documentos.

E quanto à velocidade bruta? A resposta honesta é que depende do modelo, da carga de trabalho e da versão de cada ferramenta. Às vezes um é um pouco mais rápido e às vezes o outro. Ambos evoluem muito depressa. Portanto, não existe um único vencedor absoluto em velocidade.

Veja abaixo uma tabela com as diferenças entre `SGLang` e `vLLM` para ajudar você a decidir qual usar de acordo com o seu caso de uso:

| Critério | `vLLM` | `SGLang` |
| --- | --- | --- |
| Reutilização de texto compartilhado | Em blocos de tamanho fixo | Pedaço por pedaço, usando uma árvore radix |
| Histórico e comunidade | O mais longo e a maior comunidade | Mais recente, mas crescendo muito rápido |
| Mais conhecido por | Serving rápido de uso geral e maturidade | Compartilhamento de prefixos, linguagem frontend e saída estruturada |
| Ideal para | Muitas requisições bastante diferentes entre si | Chat multi-turno, agentes e perguntas e respostas sobre documentos |

Então, como escolher? Para a maior comunidade, o histórico mais consolidado e serving geral com requisições muito distintas entre si, o `vLLM` é uma ótima escolha. Para forte compartilhamento de texto — como chats multi-turno, agentes ou perguntas e respostas sobre documentos — e para saída estruturada robusta, o `SGLang` é uma excelente escolha. Em muitos casos do dia a dia, ambos atenderão muito bem.

Agora já entendemos como o `SGLang` funciona. Ele reutiliza trabalho compartilhado com RadixAttention, permite escrever tarefas com a linguagem frontend, mantém a máquina ocupada e entrega saídas estruturadas confiáveis. Juntas, essas ideias permitem servir grandes modelos de linguagem para muitas pessoas de forma rápida e confiável.

## Perguntas Frequentes

### Precisamos ativar o compartilhamento de prefixos manualmente no SGLang?

Não. O compartilhamento é automático. Quando uma nova requisição chega, o SGLang verifica sua árvore radix para saber quanto do início já existe, reutiliza o KV Cache salvo para essa parte e processa apenas a parte nova. Não precisamos fazer nada especial para ativar esse comportamento.

### O que acontece quando a memória do KV Cache no SGLang fica cheia?

O SGLang remove primeiro os ramos da árvore radix usados há mais tempo (*least recently used*). Assim, os ramos que ninguém utiliza há mais tempo são descartados. Prefixos compartilhados populares, como o system prompt, permanecem na memória porque são usados o tempo todo, enquanto partes raras e pontuais são removidas quando é preciso liberar espaço.

### O continuous batching é exclusivo do SGLang?

Não. O continuous batching é uma técnica comum usada por muitos sistemas modernos de serving. O que torna o SGLang especial é combinar continuous batching com RadixAttention. O RadixAttention reutiliza trabalho compartilhado e o continuous batching mantém a máquina ocupada, o que ajuda muito quando várias requisições compartilham um início longo em comum.

### A saída estruturada deixa a geração mais lenta no SGLang?

Muito pouco — e o SGLang pode até torná-la mais rápida. Com o constrained decoding, o modelo só tem permissão para escolher tokens que mantenham a saída válida, garantindo que nunca recebamos um JSON quebrado. Como o formato já fixa algumas partes da saída, o SGLang consegue preencher essas partes rapidamente em vez de gerá-las um token por vez.

### O SGLang consegue servir modelos que entendem imagens?

Sim. O SGLang não serve apenas para texto. Ele também consegue servir modelos que entendem imagens e continua adicionando suporte a outras modalidades, como vídeo. É por isso que ele é chamado de framework de serving para grandes modelos de linguagem e modelos multimodais.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-sglang-work).
