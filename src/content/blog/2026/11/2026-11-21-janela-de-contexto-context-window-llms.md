---
title: "Janela de Contexto (Context Window): como funciona a memória de curto prazo dos LLMs"
description: "A Janela de Contexto (Context Window) é a quantidade total de texto, medida em tokens, que um LLM consegue ler e lembrar de uma só vez como memória de curto prazo."
slug: janela-de-contexto-context-window-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/context-window.webp
imageCaption: "Representação da Janela de Contexto (Context Window) como a memória de curto prazo onde ficam os tokens lidos por um LLM"
comments: true
---

Uma Janela de Contexto (Context Window) é a quantidade total de texto, medida em tokens, que um Large Language Model consegue ler e lembrar de uma só vez. Ela é a memória de curto prazo do modelo.

Neste artigo, vamos aprender como a Janela de Contexto funciona nos [Large Language Models](/blog/como-funciona-llm-large-language-model). Também veremos por que precisamos dela, o que são tokens, como o modelo lê tudo o que está dentro dela, o que acontece quando ela fica cheia, como gerenciá-la e os erros comuns que devemos evitar.

Vamos abordar os seguintes tópicos:

- O que é uma Janela de Contexto (Context Window)?
- Por que precisamos de uma Janela de Contexto?
- O que são tokens?
- Como o modelo lê a Janela de Contexto?
- Um passo a passo de uma conversa
- O que acontece quando a Janela de Contexto fica cheia?
- Como gerenciar a Janela de Contexto
- Erros comuns ao usar a Janela de Contexto

## O que é uma Janela de Contexto (Context Window)?

Uma **Janela de Contexto (Context Window)** é a quantidade total de texto que um modelo consegue ler e lembrar ao mesmo tempo enquanto nos responde.

Podemos pensar nela como a memória de curto prazo do modelo.

Aqui, **contexto** significa tudo o que o modelo precisa saber para responder bem. Isso inclui a nossa pergunta, nossas mensagens anteriores e quaisquer documentos que colarmos.

Portanto, uma Janela de Contexto é um espaço de tamanho fixo que armazena todo o texto que o modelo está observando no momento.

Digamos que estamos conversando com um assistente de IA. Tudo o que digitamos e tudo o que o modelo respondeu fica dentro dessa janela. O modelo lê essa janela inteira antes de escrever a próxima palavra.

## Por que precisamos de uma Janela de Contexto?

Para entender por que precisamos dela, vamos primeiro compreender um problema.

Um modelo não tem memória permanente do nosso chat. Toda vez que enviamos uma mensagem, o modelo começa do zero e lê o texto que entregamos a ele.

Suponha que digamos ao modelo: "Meu nome é Amit." Então, na mensagem seguinte, perguntamos: "Qual é o meu nome?"

Como o modelo responde corretamente? A resposta é a Janela de Contexto.

Quando enviamos a segunda mensagem, toda a conversa é empacotada e enviada novamente para o modelo. Assim, o modelo vê ambas as mensagens juntas dentro da Janela de Contexto. Ele lê "Meu nome é Amit." e então responde "Seu nome é Amit."

Podemos visualizar o fluxo abaixo:

```text
      Enviamos a mensagem 2
                ↓
+-------------------------------+
| Janela de Contexto            |
| "Meu nome é Amit."            |
| "Qual é o meu nome?"          |
+-------------------------------+
                ↓
           +--------+
           | Modelo |
           +--------+
                ↓
       "Seu nome é Amit."
```

Aqui podemos ver que tanto a mensagem antiga quanto a nova pergunta viajam juntas dentro da Janela de Contexto. O modelo lê a janela inteira, encontra "Meu nome é Amit." e responde corretamente.

**Nota:** O modelo em si permanece o mesmo. A memória da conversa vive dentro da Janela de Contexto que enviamos a cada vez.

## O que são tokens?

Antes de irmos mais fundo, precisamos conhecer os tokens, porque a Janela de Contexto é medida em tokens, e não em palavras.

Um **token** é um pequeno pedaço de texto. Ele pode ser uma palavra inteira, parte de uma palavra ou até mesmo um único caractere.

O modelo não lê frases completas diretamente. Ele primeiro [quebra o texto em pequenos pedaços chamados tokens](/blog/tokenizacao-em-llms), e então lê esses pedaços.

Vamos ver um exemplo. Considere a frase abaixo:

```text
I love learning
```

Essa frase pode ser dividida em tokens da seguinte forma:

```text
["I", " love", " learn", "ing"]
```

Aqui podemos ver que a palavra "learning" foi dividida em dois tokens, "learn" e "ing". Portanto, três palavras se tornaram quatro tokens.

Uma regra aproximada para o inglês é que um token equivale a cerca de quatro caracteres, e 100 tokens equivalem a cerca de 75 palavras. Isso serve apenas para facilitar o entendimento; a contagem exata depende das palavras que utilizamos.

Assim, quando dizemos que um modelo tem uma Janela de Contexto de 8.000 tokens, isso significa que o modelo consegue manter cerca de 6.000 palavras de texto ao mesmo tempo. Isso inclui tanto o nosso texto quanto a resposta do modelo.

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

## Como o modelo lê a Janela de Contexto?

Agora que aprendemos sobre tokens, é hora de aprender como o modelo utiliza a janela.

O modelo lê todos os tokens na Janela de Contexto juntos. Ele observa [como cada token se relaciona com os tokens](/blog/self-attention-em-transformers) que vieram antes dele. É assim que ele compreende o significado de toda a conversa.

Em seguida, o modelo prevê o próximo token. Depois disso, ele adiciona esse novo token de volta à janela e prevê o próximo. Ele continua fazendo isso até que a resposta esteja completa.

Portanto, a resposta é construída um token por vez, e cada novo token é decidido lendo-se a janela inteira novamente.

É por isso que a Janela de Contexto importa tanto. Se uma informação importante está dentro da janela, o modelo consegue usá-la. Se está fora da janela, o modelo não consegue enxergá-la de forma alguma.

Veja na tabela abaixo as partes que normalmente ficam dentro da Janela de Contexto para facilitar o seu entendimento:

| Parte | O que contém |
| --- | --- |
| Instrução de sistema (System instruction) | As regras que definimos, como "Você é um professor prestativo." |
| Mensagens anteriores | Tudo o que nós e o modelo dissemos antes |
| Pergunta atual | A nova mensagem que acabamos de enviar |
| Documentos colados | Qualquer arquivo ou texto que adicionamos como referência |
| A resposta do modelo | A resposta que está sendo escrita, token por token |

Aqui podemos notar que todos esses elementos compartilham o mesmo espaço fixo. Todos eles disputam espaço dentro da janela.

Para aprender Tokenização, Self-Attention e como construir um Large Language Model (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um passo a passo de uma conversa

A melhor maneira de aprender isso é usando um exemplo. Digamos que nosso modelo tenha uma Janela de Contexto pequena de apenas 100 tokens, apenas para facilitar o entendimento.

**Passo 1:** Enviamos "Meu nome é Amit." Isso consome cerca de 5 tokens. A janela agora guarda 5 tokens. Ainda temos 95 tokens de espaço disponível.

**Passo 2:** O modelo responde "Prazer em conhecer você, Amit." Essa resposta também entra na janela. Agora a janela guarda cerca de 12 tokens.

**Passo 3:** Perguntamos "Qual é o meu nome?" Essa mensagem também é adicionada. A conversa completa até aqui é enviada ao modelo. O modelo lê tudo, vê "Meu nome é Amit." e responde "Seu nome é Amit."

**Passo 4:** Continuamos conversando. A cada mensagem, a janela vai se enchendo. O total continua crescendo em direção ao limite de 100 tokens.

Assim, a janela cresce conforme a conversa cresce. Cada novo turno carrega consigo todos os turnos anteriores.

É por isso que o modelo parece lembrar de nós, mesmo sem ter memória permanente.

Temos um artigo detalhado sobre [como o ChatGPT lembra de você](/blog/como-o-chatgpt-lembra-de-voce) que explica como memórias salvas funcionam por cima disso.

## O que acontece quando a Janela de Contexto fica cheia?

Agora, a próxima grande pergunta é: o que acontece quando a conversa fica mais longa do que a janela?

A janela tem um limite rígido. Não conseguimos encaixar mais tokens do que o limite permite.

Digamos que nossa janela seja de 100 tokens e nossa conversa tenha chegado a 130 tokens. Os 30 tokens extras não cabem.

Logo, algo precisa ser removido. Em muitos aplicativos de chat, as mensagens mais antigas são descartadas para abrir espaço.

Vamos visualizar isso abaixo:

```text
Conversa = 130 tokens
+------------------------+
| "Meu nome é Amit."     |
| resposta antiga        |
| mensagem recente       |
| resposta recente       |
| pergunta mais nova     |
+------------------------+
            ↓
Limite da janela = 100 tokens, então as mensagens mais antigas saem
            ↓
+------------------------+
| mensagem recente       |
| resposta recente       |
| pergunta mais nova     |
+------------------------+
Mantido dentro da janela
```

Aqui podemos ver que as mensagens mais recentes permanecem dentro da janela, enquanto as mais antigas — incluindo "Meu nome é Amit." — ficam de fora porque não há mais espaço para elas.

Isso gera um problema real. Se informamos nosso nome bem no início e essa mensagem acaba sendo removida, o modelo não consegue mais vê-la. Então, quando perguntamos "Qual é o meu nome?" mais tarde, o modelo já não sabe a resposta.

É por isso que um chat muito longo às vezes faz o modelo "esquecer" coisas que dissemos antes. A informação não está mais dentro da Janela de Contexto.

**Nota:** Algumas ferramentas lidam com isso de outra maneira. Em vez de descartar mensagens antigas, elas podem [criar um resumo curto do chat antigo](/blog/compactacao-de-contexto-llms) e manter esse resumo dentro da janela. Vamos aprender sobre isso a seguir.

## Como gerenciar a Janela de Contexto

Agora vamos aprender como usar bem a Janela de Contexto para que o modelo entregue respostas melhores.

Precisamos [manter as informações mais importantes dentro da janela](/blog/engenharia-de-contexto-context-engineering) e evitar preenchê-la com textos de que o modelo não precisa.

**Primeiro,** devemos colocar os detalhes importantes próximos à nossa pergunta. Como a janela tem espaço limitado, não devemos desperdiçá-lo com texto que não ajuda.

**Depois,** em conversas longas, podemos resumir a parte antiga. Substituímos muitas mensagens antigas por um único resumo curto. Isso libera tokens enquanto mantém os fatos principais.

**Em seguida,** ao colar um documento grande, devemos colar apenas a parte relevante. Se colarmos um arquivo de 50 páginas mas precisarmos apenas de uma página, estaremos desperdiçando quase toda a janela.

**Por fim,** precisamos lembrar que a resposta também consome tokens. Se a janela estiver quase cheia com nossa entrada, sobrará pouquíssimo espaço para a resposta. Portanto, devemos deixar espaço suficiente para o modelo escrever uma resposta completa.

Vamos ver um pequeno exemplo de resumo para economizar tokens. Suponha que temos um chat longo e o comprimimos da seguinte forma:

```text
Chat antigo longo (cerca de 400 tokens):
"Meu nome é Amit. Sou da Índia. Eu ensino IA e Machine Learning.
Estou construindo um curso. Trabalho na Outcome School... (muitas outras linhas)"

Resumo curto (cerca de 30 tokens):
"O usuário é Amit, da Índia. Ensina IA e ML na Outcome School.
Está construindo um curso."
```

Aqui substituímos 400 tokens de conversa antiga por um resumo de 30 tokens. Os fatos principais continuam lá, mas agora temos muito mais espaço na janela para novas mensagens e para a resposta.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning direto na sua caixa de entrada.

## Erros comuns ao usar a Janela de Contexto

Na maior parte do tempo, cometemos erros ao utilizar a Janela de Contexto, então vamos conhecê-los.

**Erro 1:** Colamos um documento enorme e esperamos que o modelo leia tudo perfeitamente. Se o documento for maior que a janela, parte dele é cortada e nunca é lida, ou a requisição falha.

**Erro 2:** Mantemos um único chat aberto para sempre tratando de vários assuntos diferentes. A janela se enche de textos antigos e sem relação entre si. O modelo acaba misturando as coisas. Para um novo assunto, é melhor iniciar um chat novo.

**Erro 3:** Enterramos a pergunta real bem no topo e depois adicionamos páginas de texto abaixo dela. A parte importante pode se perder. Devemos manter nossa pergunta real clara e próxima ao contexto relevante.

Temos um artigo detalhado sobre o [problema Lost in the Middle em LLMs](/blog/lost-in-the-middle-em-llms) que explica como a posição dentro de um contexto longo altera o que o modelo efetivamente usa.

Agora você já deve ter entendido como a Janela de Contexto funciona, o que acontece quando ela fica cheia e como gerenciá-la.

## Perguntas Frequentes

### A resposta do modelo também usa a Janela de Contexto?

Sim. A resposta do modelo também consome tokens dentro da Janela de Contexto. Se a janela estiver quase cheia com a nossa entrada, sobra muito pouco espaço para a resposta. Por isso, precisamos deixar espaço suficiente para que o modelo escreva uma resposta completa.

### Quantas palavras cabem em uma Janela de Contexto de 8.000 tokens?

Cabem cerca de 6.000 palavras em uma Janela de Contexto de 8.000 tokens. Uma regra aproximada para o inglês é que um token tem cerca de quatro caracteres e 100 tokens equivalem a cerca de 75 palavras. A contagem exata depende das palavras usadas, e esse espaço inclui tanto o nosso texto quanto a resposta do modelo.

### Por que um LLM esquece coisas que dissemos antes em um chat longo?

Um LLM esquece coisas anteriores porque elas não estão mais dentro da Janela de Contexto. Quando uma conversa cresce além do tamanho da janela, muitos aplicativos de chat removem as mensagens mais antigas para abrir espaço. Se o nosso nome estava em uma dessas mensagens, o modelo não consegue mais enxergá-lo.

### Devemos iniciar um novo chat para um novo assunto?

Sim. Para um novo assunto, é melhor iniciar um chat novo. Se mantivermos um único chat para muitos temas diferentes, a janela se enche de texto antigo e desconexo, fazendo com que o modelo misture as informações.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/context-window).
