---
title: "Token Streaming em LLMs: como funciona o envio de respostas em tempo real"
description: "Token Streaming envia a resposta do LLM parte por parte à medida que cada token é gerado, usando SSE em uma conexão aberta em vez de esperar o texto completo."
slug: token-streaming-em-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/how-does-token-streaming-work.webp
imageCaption: "Fluxo de Token Streaming em LLMs com Server-Sent Events (SSE) enviando tokens em tempo real do servidor para o navegador"
comments: true
---

Token Streaming é uma técnica em que o servidor envia a resposta do modelo para nós pedaço por pedaço, à medida que cada pedaço é produzido, em vez de esperar que toda a resposta fique pronta.

Neste artigo, vamos aprender como o Token Streaming funciona. Também veremos por que precisamos dele, como o servidor e o navegador se comunicam para fazê-lo acontecer e onde ele é usado em sistemas reais como o ChatGPT e o Claude.

Vamos abordar os seguintes tópicos:

- O que é Token Streaming?
- Uma revisão rápida de como um LLM gera texto
- Por que precisamos de streaming
- O que é SSE?
- Como a conexão HTTP permanece aberta
- O formato de uma mensagem em streaming
- Um passo a passo completo do servidor até a tela
- O marcador `[DONE]` que encerra o stream
- SSE vs WebSockets
- Token Streaming no mundo real

## O que é Token Streaming?

Antes de falarmos sobre como ele funciona, precisamos primeiro entender o que é Token Streaming.

**Token Streaming é uma técnica em que o servidor envia a resposta do modelo para nós pedaço por pedaço, à medida que cada pedaço é produzido, em vez de esperar que toda a resposta fique pronta.**

Em palavras simples, streaming significa que começamos a receber a resposta enquanto ela ainda está sendo escrita, e não depois que ela termina completamente.

Digamos que façamos uma pergunta ao ChatGPT. Todos nós já vimos as palavras aparecerem na tela em pequenos trechos de cada vez, como se alguém estivesse digitando a resposta ao vivo. Esse efeito de digitação ao vivo é o Token Streaming em ação.

Portanto, Token Streaming é o modelo nos entregando a resposta gradualmente, palavra por palavra, no momento em que cada palavra fica pronta.

Agora, para entender por que isso é sequer possível, precisamos compreender um detalhe sobre como um LLM escreve texto. Vamos ver isso a seguir.

## Uma revisão rápida de como um LLM gera texto

Para entender o streaming, precisamos entender como um Large Language Model escreve sua resposta.

Um Large Language Model, ou **LLM**, é a tecnologia por trás de ferramentas como ChatGPT e Claude. Nós entregamos algum texto a ele, e ele nos devolve algum texto.

Aqui está o ponto fundamental que você precisa saber. O modelo não escreve a resposta inteira de uma só vez. Ele escreve a resposta um **token** por vez. Um token é um pequeno pedaço de texto, aproximadamente uma palavra ou parte de uma palavra. Por exemplo, uma palavra curta como `cat` costuma ser um único token, enquanto uma palavra mais longa como `running` frequentemente é dividida em dois tokens.

A forma como o texto é quebrado nesses tokens é chamada de [tokenização](/blog/tokenizacao-em-llms), e temos um artigo sobre [Byte Pair Encoding (BPE)](/blog/byte-pair-encoding-bpe-llms) que explica como isso funciona.

O modelo escreve o primeiro token, depois olha para tudo o que escreveu até então e escreve o próximo token, depois olha novamente e escreve o seguinte, e assim por diante. Essa forma de escrita, em que cada novo token é produzido com base em todos os tokens que vieram antes dele, é chamada de **[decodificação autorregressiva (autoregressive decoding)](/blog/modelos-autorregressivos-ia)**.

Vamos decompor esse termo.

> Autorregressivo = Auto + Regressivo

Em palavras simples, "auto" significa que ele faz isso por conta própria, passo a passo, e "regressivo" significa que cada novo passo olha para trás para os passos anteriores. Assim, o modelo continua olhando para o que já escreveu para decidir a próxima palavra.

Podemos visualizar isso da seguinte maneira:

```text
Passo 1:  The
Passo 2:  The cat
Passo 3:  The cat sat
Passo 4:  The cat sat on
Passo 5:  The cat sat on the
Passo 6:  The cat sat on the mat
```

Aqui podemos ver que o modelo produz um token em cada passo, e cada passo se apoia no anterior. A frase completa só fica pronta no último passo.

Essa é a base de que precisávamos. Como o modelo já está produzindo a resposta um token por vez, temos uma escolha. Podemos esperar por todos os tokens e enviar a resposta completa no final, ou podemos enviar cada token ao usuário no exato momento em que ele é gerado. O streaming é a segunda escolha.

Nem todo modelo escreve um token por vez, porém. Temos um artigo detalhado sobre [Diffusion Language Models (DLMs)](https://outcomeschool.com/blog/how-do-diffusion-language-models-dlms-work) que explica como alguns modelos geram a frase inteira em paralelo.

Agora a pergunta é: por que queremos enviar os tokens um por um? Vamos ver.

Para se aprofundar em Fundamentos de LLMs, Internals de LLMs, Modelos Autorregressivos e Tokenização, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que precisamos de streaming

Vamos entender o problema de enviar a resposta apenas no final.

Suponha que peçamos ao modelo para escrever uma resposta longa de 500 tokens. Se esperarmos pela resposta inteira, o usuário fica olhando para uma tela em branco até que todos os 500 tokens sejam produzidos. Produzir 500 tokens leva tempo. Então o usuário espera, não vê nada e começa a sentir que o aplicativo travou ou está quebrado.

Isso nos leva a uma ideia muito importante chamada **Time to First Token (TTFT)** — tempo até o primeiro token.

**Time to First Token é o tempo que o usuário espera antes de ver o primeiro pedaço da resposta aparecer na tela.**

Em palavras simples, é quanto tempo o usuário fica encarando o vazio antes que as palavras comecem a surgir.

Sem streaming, o Time to First Token é grande, porque a primeira palavra que o usuário vê é, na prática, entregue apenas quando o modelo termina a última palavra. O usuário precisa esperar pela resposta inteira.

Com streaming, o Time to First Token é minúsculo. O primeiro token é enviado no instante em que fica pronto. O usuário começa a ler imediatamente enquanto o restante da resposta ainda está sendo escrito.

O Time to First Token é determinado principalmente pela fase de prefill, na qual o modelo lê o prompt inteiro antes de produzir o primeiro token. Temos um artigo detalhado sobre [Prefill vs Decode](/blog/prefill-vs-decode-inferencia-llms) que explica isso de ponta a ponta.

Vamos colocar os dois cenários lado a lado:

```text
SEM streaming:

  usuário pergunta --> [ modelo escreve todos os 500 tokens ] --> resposta completa aparece de uma vez
                       usuário vê uma tela em branco o tempo todo (espera longa)

COM streaming:

  usuário pergunta --> token 1 aparece --> token 2 --> token 3 --> ... --> fim
                       usuário começa a ler quase instantaneamente (espera curta)
```

Aqui podemos ver que, sem streaming, o usuário espera durante toda a geração antes de ver qualquer coisa, enquanto com streaming o usuário vê a primeira palavra quase imediatamente e continua lendo conforme mais palavras chegam.

Portanto, o streaming nos traz dois grandes ganhos. O usuário vê as palavras à medida que são geradas, e a espera antes da primeira palavra é muito curta. O aplicativo parece vivo e rápido. Essa é a beleza do streaming.

É aqui que entra o SSE em cena. Agora, a próxima grande pergunta é: como o servidor realmente envia esses tokens um por um para o navegador? A resposta é uma técnica chamada SSE. Vamos entendê-la.

## O que é SSE?

Agora é hora de aprender sobre o SSE, a técnica que realmente transporta os tokens até o usuário.

**SSE é uma forma simples de um servidor continuar enviando novos dados ao navegador por meio de uma única conexão que permanece aberta.**

Vamos decompor o termo.

> SSE = Server-Sent Events (Eventos Enviados pelo Servidor)

Em palavras simples, o **servidor** é o computador que tem a resposta, o navegador é o programa na frente do usuário, e um **evento** é apenas um pequeno pedaço de dado sendo enviado. Portanto, "Server-Sent Events" significa literalmente eventos que o servidor envia ao navegador, por conta própria, um após o outro.

Antes de avançarmos, vamos entender primeiro um conceito comum. Normalmente, na web, o navegador faz uma pergunta ao servidor, o servidor devolve uma única resposta e, então, a conversa termina. O navegador pergunta, o servidor responde, pronto. Esse é o modelo de requisição-resposta (request-response).

Mas, para streaming, uma única resposta no final não é suficiente. Queremos que o servidor continue enviando pequenos pedaços ao longo do tempo. O SSE foi construído exatamente para isso. Com SSE, o navegador pergunta uma vez e, depois disso, o servidor tem permissão para continuar enviando pedaço após pedaço pelo tempo que quiser, tudo nessa mesma conexão única.

Vamos colocar os dois modelos lado a lado:

```text
Requisição-resposta NORMAL:

  navegador  --- pergunta uma vez --->  servidor
  navegador  <-- uma resposta --------  servidor
  (conexão fechada, conversa encerrada)

SSE (Server-Sent Events):

  navegador  --- pergunta uma vez --->  servidor
  navegador  <-- pedaço 1 ------------  servidor
  navegador  <-- pedaço 2 ------------  servidor
  navegador  <-- pedaço 3 ------------  servidor
  (conexão permanece aberta, servidor continua enviando)
```

Aqui podemos ver que, no modelo normal, o navegador pergunta uma vez, recebe uma única resposta e a conexão é fechada. No modelo SSE, o navegador continua perguntando apenas uma vez, mas o servidor segue enviando pedaço após pedaço pela mesma conexão que permanece aberta.

Logo, o SSE é o canal pelo qual os tokens fluem do servidor para o navegador, um evento por vez.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

Agora, para que isso funcione, duas coisas precisam ser configuradas corretamente. A conexão precisa permanecer aberta, e os dados precisam ser enviados em um formato especial. Vamos entender ambos, começando pela conexão aberta.

## Como a conexão HTTP permanece aberta

Vamos entender a conexão primeiro.

Quando o navegador conversa com um servidor na web, ele usa **HTTP**. HTTP é simplesmente o conjunto de regras que navegadores e servidores seguem para se comunicar entre si. Toda vez que abrimos um site, o HTTP está sendo usado nos bastidores.

Normalmente, o fluxo é curto. O navegador abre uma conexão, envia uma requisição, o servidor devolve a resposta completa e, então, a conexão é fechada. É como fazer uma ligação telefônica, receber uma resposta e desligar.

Para streaming, não queremos desligar após uma resposta. Queremos manter a linha aberta para que o servidor continue falando. É como fazer uma ligação telefônica e permanecer na linha enquanto a outra pessoa lê uma mensagem longa para nós, frase por frase.

**Com SSE, a conexão HTTP é aberta uma vez e mantida aberta. O servidor segura a linha e continua enviando novos pedaços de dados por ela até que a resposta esteja completa.**

Assim, o navegador abre uma conexão e essa única conexão permanece ativa durante toda a resposta. O servidor não a fecha após o primeiro token. Ele envia o token 1, mantém a linha aberta, envia o token 2, mantém a linha aberta, e assim por diante.

Como o servidor diz ao navegador "isso vai ser um stream, não espere apenas uma única resposta"? Ele faz isso usando algo chamado **Content-Type**.

O Content-Type é um pequeno rótulo que o servidor anexa à sua resposta para dizer que tipo de dado está chegando. Por exemplo, uma página web comum tem o Content-Type `text/html`. Uma resposta de dados comum frequentemente tem `application/json`.

Para SSE, o servidor define o Content-Type com um valor especial, como abaixo:

```text
Content-Type: text/event-stream
```

Aqui podemos ver que o valor é `text/event-stream`. A palavra `stream` é a parte importante. Esse rótulo diz ao navegador: "Não espere por uma resposta completa. Mantenha esta conexão aberta e leia os pedaços conforme eles chegarem." O navegador vê esse rótulo e entra em modo de streaming.

Portanto, a conexão aberta somada ao rótulo `text/event-stream` prepara o terreno. Agora o servidor pode começar a enviar dados. Mas os dados precisam ser enviados em um formato específico para que o navegador consiga lê-los corretamente. Vamos entender esse formato a seguir.

## O formato de uma mensagem em streaming

Agora vamos entender como cada pedaço de dado é realmente escrito quando o servidor o envia.

O SSE usa um formato de texto muito simples. Cada pedaço de dado é enviado como uma linha que começa com a palavra `data:`, seguida pelo conteúdo real. Após cada pedaço, o servidor envia uma linha em branco para marcar o fim daquele pedaço.

Portanto, a regra é simples.

**Cada evento é uma linha começando com `data:`, e cada evento é separado do próximo por uma linha em branco.**

Vamos ver o que o servidor envia quando o modelo produz as palavras "The cat sat". O stream bruto se parece com o seguinte:

```text
data: The

data: cat

data: sat
```

Aqui podemos ver três eventos. O primeiro evento carrega a palavra `The`, o segundo carrega `cat` e o terceiro carrega `sat`. Note a linha em branco após cada um. Essa linha em branco é como o navegador sabe onde um evento termina e o próximo começa.

Em sistemas reais, o conteúdo após `data:` geralmente não é uma palavra simples, mas sim um pequeno bloco de dados estruturados chamado JSON, que guarda o token junto com algumas informações extras. Para facilitar o entendimento, estamos mantendo como palavras simples aqui para que a ideia fique cristalina. O ponto importante continua o mesmo: cada token é envolvido em uma linha `data:` e seguido por uma linha em branco.

Assim, esse formato simples é a linguagem que o servidor e o navegador combinam falar. Cada token viaja como uma linha `data:`.

Já temos todas as peças. Sabemos que a conexão permanece aberta, conhecemos o Content-Type e conhecemos o formato. Vamos juntar tudo em um passo a passo completo.

## Um passo a passo completo do servidor até a tela

Vamos percorrer toda a jornada de uma resposta em streaming, desde o momento em que o usuário faz a pergunta até o momento em que as palavras preenchem a tela. Suponha que o usuário faça uma pergunta e o modelo esteja prestes a responder "The cat sat".

**Passo 1:** O navegador abre uma conexão HTTP com o servidor e envia a pergunta do usuário. Essa conexão permanecerá aberta durante toda a resposta.

**Passo 2:** O servidor inicia a resposta e define o Content-Type como `text/event-stream`. Isso informa ao navegador que um stream está chegando e que a conexão deve permanecer aberta.

**Passo 3:** O modelo produz seu primeiro token, `The`, usando decodificação autorregressiva — que, como aprendemos, significa produzir um token por vez olhando para o que veio antes. O servidor não espera. Ele imediatamente envolve esse token em uma linha `data:` e o envia pela conexão aberta.

**Passo 4:** O navegador lê essa linha `data:`, extrai a palavra `The` e a acrescenta à tela. O usuário vê a primeira palavra quase instantaneamente. Esse é o Time to First Token reduzido que queríamos.

**Passo 5:** O modelo produz o próximo token, `cat`. O servidor o envia como outra linha `data:`. O navegador acrescenta `cat` à tela, logo após `The`. O usuário agora vê "The cat".

**Passo 6:** O modelo produz `sat`. O servidor envia e o navegador acrescenta. O usuário agora vê "The cat sat", e tudo parece estar sendo digitado ao vivo.

Vamos ver todo o fluxo em um único diagrama abaixo:

```text
   MODELO                SERVIDOR                        NAVEGADOR (tela)
   ------                --------                        ----------------
   token "The"   --->    data: The      ---[aberta]--->  The
   token "cat"   --->    data: cat      ---[aberta]--->  The cat
   token "sat"   --->    data: sat      ---[aberta]--->  The cat sat
                         data: [DONE]   ---[aberta]--->  (parar, fechar)
```

Aqui podemos ver que cada token viaja do modelo para o servidor, atravessa a única conexão aberta e chega à tela, um de cada vez. A conexão permanece aberta durante todo o trajeto, motivo pelo qual o servidor consegue continuar enviando sem reabrir nada. O navegador acrescenta cada novo pedaço ao que já está na tela, e esse acréscimo contínuo é o que cria o efeito de digitação ao vivo.

O problema está resolvido. O usuário lê a resposta enquanto ela está sendo escrita, em vez de esperar pela resposta inteira.

Mas falta um último detalhe. O servidor precisa de uma forma de dizer: "Terminei, não há mais tokens." Vamos ver como ele faz isso.

## O marcador `[DONE]` que encerra o stream

Agora temos uma pergunta pequena, mas importante. A conexão está aberta e os tokens estão fluindo. Como o navegador sabe quando a resposta terminou e que já pode parar de escutar?

A resposta é uma mensagem final especial chamada **marcador `[DONE]`**.

**Depois do último token, o servidor envia um evento final que contém `[DONE]`. Esse é um sinal que indica que o stream terminou.**

Em palavras simples, `[DONE]` é o servidor dizendo: "esse foi o último pedaço, você já pode parar."

O final do stream se parece com isto:

```text
data: sat

data: [DONE]
```

Aqui podemos ver que, após o último token real `sat`, o servidor envia mais um evento com `[DONE]`. O navegador lê isso, entende que não virão mais tokens, para de escutar e a conexão é fechada.

Portanto, o marcador `[DONE]` é o encerramento limpo do stream. Sem ele, o navegador não saberia se a resposta terminou ou se o próximo token ainda está a caminho.

É assim que o ciclo completo de streaming começa, executa e termina. Agora, vamos comparar o SSE com outra tecnologia com a qual as pessoas frequentemente o confundem.

## SSE vs WebSockets

Quando falamos sobre um servidor enviando dados ao vivo, muitas pessoas pensam imediatamente em WebSockets. Então vamos entender a diferença, porque escolher a ferramenta certa faz diferença.

Um **WebSocket** é uma tecnologia que abre uma conexão bidirecional entre o navegador e o servidor. Por essa conexão, ambos os lados podem enviar mensagens um ao outro a qualquer momento, livremente, nas duas direções.

O SSE é diferente. **O SSE é apenas unidirecional, do servidor para o navegador.** O servidor pode continuar enviando dados ao navegador, mas o navegador não pode enviar mensagens de volta por esse mesmo stream SSE.

A pergunta natural é: se WebSockets fazem comunicação nos dois sentidos e o SSE faz apenas em um sentido, por que usar SSE?

A resposta é que, para Token Streaming, não precisamos de tráfego bidirecional durante a resposta. O navegador faz sua pergunta uma única vez no início e, depois disso, só precisa receber tokens. Todo o trabalho consiste no servidor empurrando dados para o navegador. Essa é exatamente a tarefa unidirecional para a qual o SSE foi criado.

Além disso, o SSE é muito mais simples. Veja na tabela abaixo as diferenças entre SSE e WebSockets para facilitar a decisão de qual usar conforme o seu caso de uso:

| Critério | SSE (Server-Sent Events) | WebSockets |
| --- | --- | --- |
| Direção | Unidirecional, apenas do servidor para o navegador | Bidirecional, ambos os lados podem enviar |
| Baseado em | HTTP puro | Um conjunto separado de regras sobre o HTTP |
| Configuração | Simples, usa HTTP normal | Mais complexa |
| Melhor para | Streaming de respostas, atualizações ao vivo | Salas de chat, jogos, colaboração em tempo real |
| Reconexão | Reconecta automaticamente | Precisamos tratar a reconexão manualmente |

Aqui podemos ver que o SSE roda sobre HTTP puro, o que significa que ele usa as mesmas regras simples da web que já utilizamos em todo lugar, sem nada extra para configurar. Já os WebSockets exigem uma configuração separada e mais complexa por suportarem tráfego bidirecional completo.

Portanto, para Token Streaming, em que o servidor simplesmente precisa empurrar tokens para o navegador, o SSE é a escolha mais simples e natural. Usamos WebSockets quando realmente precisamos que ambos os lados conversem livremente ao mesmo tempo, como em uma sala de chat ao vivo ou em um jogo multiplayer.

Assim, agora sabemos quando usar cada um.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning direto na sua caixa de entrada.

## Token Streaming no mundo real

Agora vamos ver onde o Token Streaming é utilizado em sistemas reais.

O exemplo mais familiar está bem diante de nós. Quando usamos o ChatGPT ou o Claude e vemos a resposta aparecer palavra por palavra, como se estivesse sendo digitada ao vivo, isso é Token Streaming sobre SSE. O servidor está produzindo tokens um por vez com decodificação autorregressiva, envolvendo cada um em uma linha `data:` e enviando-o por uma única conexão aberta `text/event-stream`. O navegador acrescenta cada pedaço à tela e nós obtemos aquele efeito suave de digitação.

Por trás dessas respostas em streaming existe um motor de serving que precisa produzir esses tokens rapidamente e atender muitos usuários ao mesmo tempo. Temos um artigo detalhado sobre [vLLM](/blog/como-funciona-vllm) que explica como funciona o serving de LLMs de alto throughput.

Isso não é apenas um truque visual bonito. É uma melhoria real na experiência. O usuário vê que o sistema está funcionando, começa a ler imediatamente e nunca fica parado diante de uma tela congelada em branco. O Time to First Token é minúsculo, fazendo todo o aplicativo parecer rápido e responsivo.

O mesmo padrão é usado muito além das janelas de chat. Qualquer aplicação construída sobre um LLM — como um assistente de código que escreve código enquanto assistimos, uma ferramenta de escrita que redige texto ao vivo ou um bot de suporte ao cliente que digita sua resposta — utiliza exatamente essa abordagem de streaming para parecer rápida e viva.

Portanto, em qualquer lugar em que um modelo produz uma resposta e queremos que o usuário comece a lê-la imediatamente, o Token Streaming sobre SSE é a técnica que faz isso acontecer.

Para aprender a construir e servir aplicações baseadas em LLMs como essas — Model Deployment e Serving, AI e ML System Design e construção de um ChatGPT do zero — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

É assim que o Token Streaming sobre SSE funciona. O modelo produz a resposta um token por vez, o servidor mantém uma única conexão HTTP aberta com o Content-Type `text/event-stream`, envia cada token no instante em que ele fica pronto como uma linha `data:` seguida por uma linha em branco, o navegador acrescenta cada pedaço à tela criando o efeito de digitação ao vivo e um marcador final `[DONE]` informa ao navegador que a resposta foi concluída.

## Perguntas Frequentes

### O Token Streaming muda a forma como o modelo gera a resposta?

Não. O modelo continua escrevendo a resposta um token por vez usando decodificação autorregressiva. O streaming muda apenas o momento em que cada token é enviado ao usuário. Em vez de esperar por todos os tokens, o servidor envia cada token no instante em que ele é gerado, tornando o Time to First Token minúsculo.

### Cada pedaço enviado em streaming é uma palavra simples?

Geralmente não. Em sistemas reais, o conteúdo após `data:` costuma ser um pequeno bloco de dados estruturados chamado JSON. Ele contém o token junto com algumas informações adicionais. A regra permanece a mesma, já que cada token é envolvido em uma linha `data:` e seguido por uma linha em branco.

### O que aconteceria se o servidor não enviasse o marcador `[DONE]`?

O navegador não saberia se a resposta foi concluída ou se o próximo token ainda está a caminho. O marcador `[DONE]` é o encerramento limpo do stream. Quando o navegador o lê, ele para de escutar e a conexão é fechada.

### O SSE reconecta automaticamente se a conexão cair?

Sim. O SSE reconecta automaticamente, enquanto com WebSockets precisamos lidar com a reconexão manualmente. O SSE também é construído sobre HTTP puro, tornando sua configuração mais simples.

### O Token Streaming é usado apenas em aplicativos de chat?

Não. Qualquer aplicação construída sobre um LLM pode utilizá-lo. Um assistente de código que escreve código enquanto acompanhamos, uma ferramenta de redação que gera texto ao vivo ou um bot de atendimento ao cliente que digita a resposta usam a mesma abordagem de streaming para parecerem rápidos e vivos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-token-streaming-work).
