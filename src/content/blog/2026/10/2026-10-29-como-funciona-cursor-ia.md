---
title: "Cursor IDE: como funciona a arquitetura por trás do editor de código com IA"
description: "Cursor é um editor de código com IA que indexa sua base por significado e acelera o desenvolvimento com autocompletar Tab, Chat e modo Agente."
slug: como-funciona-cursor-ia
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/how-does-cursor-work.webp
imageCaption: "Arquitetura do Cursor IDE mostrando indexação por embeddings, busca semântica, autocompletar Tab, Chat e modo Agente."
comments: true
---

O Cursor é um editor de código com IA. É um lugar onde escrevemos nosso código, mas com um assistente de IA que entende toda a nossa base de código e pode sugerir, explicar e escrever código para nós.

Neste artigo, vamos aprender como o Cursor funciona. Também veremos o que é o Cursor, por que ele é um editor de código com um cérebro de IA por cima, como ele indexa nossa base de código em embeddings e faz buscas por significado, como funcionam o autocompletar Tab, o Chat e o modo Agente, como o Cursor aplica alterações por meio de um diff, por que ele usa modelos diferentes para tarefas diferentes e como tenta manter nosso código privado.

Vamos abordar os seguintes tópicos:

- O que é o Cursor?
- Cursor = Editor de Código + IA
- A grande ideia por trás do Cursor
- Como o Cursor entende nosso código?
- Como o Cursor indexa nossa base de código?
- Como funciona o autocompletar Tab?
- Como funciona o Chat?
- Como funciona o modo Agente?
- Como o Cursor aplica as alterações?
- Por que o Cursor usa modelos diferentes?
- Como o Cursor mantém nosso código privado?
- O fluxo completo do Cursor

## O que é o Cursor?

**O Cursor é um editor de código com IA. É um lugar onde escrevemos nosso código, mas com um assistente de IA sentado bem ao nosso lado.**

Digamos que estamos escrevendo código. Normalmente, digitamos cada linha por conta própria. Pensamos, digitamos, corrigimos os erros e repetimos. Isso leva tempo.

Agora, imagine um amigo inteligente sentado ao nosso lado. Esse amigo já leu muito código. Quando começamos a digitar, ele já adivinha o que queremos escrever em seguida. Quando travamos, simplesmente perguntamos a ele, e ele escreve o código para nós. Quando queremos construir uma funcionalidade inteira, apenas a descrevemos em linguagem natural, e esse amigo faz o trabalho em vários arquivos.

Esse amigo inteligente é o Cursor.

Portanto, o Cursor é um editor de código onde uma IA está sempre pronta para nos ajudar a ler, escrever e alterar nosso código.

## Cursor = Editor de Código + IA

Vamos entender as duas partes.

**Editor de Código:** Um editor de código é um aplicativo simples onde abrimos nossos arquivos e escrevemos nosso código. O Cursor é construído sobre um editor de código muito popular chamado VS Code. Então, se já usamos o VS Code alguma vez, o Cursor vai parecer igual. Todos os botões, o explorador de arquivos à esquerda, as abas no topo — tudo parece familiar.

**IA:** Esta é a parte especial. O Cursor conecta nosso editor a modelos de IA poderosos. Esses modelos de IA são do mesmo tipo que alimentam ferramentas como o ChatGPT. Eles conseguem ler texto, entendê-lo e escrever texto. E código também é apenas texto. Portanto, esses modelos de IA conseguem ler nosso código e escrever código novo para nós.

Assim, o Cursor pega um editor de código comum e adiciona um cérebro de IA poderoso por cima dele. Essa é toda a ideia.

## A grande ideia por trás do Cursor

Antes de mergulhar nos detalhes, precisamos entender a grande ideia. Ela tornará todo o resto fácil.

O modelo de IA não vive dentro do Cursor. O modelo de IA vive em um grande computador distante, chamado servidor. Esse servidor pertence às empresas que constroem esses modelos.

Portanto, o Cursor é como uma ponte. De um lado, estamos nós e nosso código. Do outro lado, está o poderoso modelo de IA no servidor.

Podemos visualizar isso da seguinte forma:

```text
                       envia nosso código + pergunta
   +----------------+  ----------------------------->  +-------------------+
   |     Cursor     |                                  |   Modelo de IA    |
   | (nosso editor  |                                  |  (no servidor)    |
   | + nosso código)|  <-----------------------------  |                   |
   +----------------+        retorna a resposta        +-------------------+
```

Aqui, podemos ver que nosso código nunca executa a IA por conta própria. O Cursor envia as partes necessárias para o modelo de IA e traz a resposta de volta.

Quando pedimos ajuda, o Cursor faz três coisas:

- **Primeiro,** ele coleta as partes certas do nosso código. Isso é chamado de [contexto](/blog/engenharia-de-contexto-context-engineering).
- **Depois,** ele envia nossa pergunta junto com esse contexto para o modelo de IA.
- **Por fim,** ele pega a resposta do modelo de IA e a coloca de volta no nosso código.

Aqui, a palavra mais importante é contexto. O modelo de IA nunca viu nosso projeto antes. Ele não conhece nossos arquivos. Portanto, o Cursor precisa enviar as partes certas do nosso código para o modelo de IA, para que a IA possa dar uma resposta útil.

Digamos que pedimos orientação a um médico por telefone. O médico é muito inteligente, mas não consegue nos ver. Então, precisamos descrever nosso problema com clareza. Quanto melhor descrevermos, melhor será a orientação.

Da mesma forma, o modelo de IA é muito inteligente, mas não consegue ver nosso projeto. Portanto, o Cursor precisa descrever nosso código com clareza para o modelo de IA. Essa é a verdadeira mágica do Cursor. Ele é muito bom em escolher as partes certas do nosso código e enviá-las para a IA.

Agora, vamos entender como o Cursor faz isso.

## Como o Cursor entende nosso código?

Digamos que nosso projeto tenha mil arquivos. Quando fazemos uma pergunta, o modelo de IA não consegue ler todos os mil arquivos de uma vez. É coisa demais. Seria lento e muito caro.

Portanto, o Cursor precisa encontrar apenas os poucos arquivos que importam para a nossa pergunta. Esse é o verdadeiro problema a ser resolvido.

Por exemplo, perguntamos: "Onde verificamos a senha do usuário?" O Cursor precisa encontrar o arquivo que lida com a senha. Ele não deve enviar o arquivo que controla a cor do aplicativo nem o arquivo que lida com as imagens.

**Planejando sua transição para a área de IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com esforço, você pode migrar para estes cargos:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Engenheiro de IA de Voz (Voice AI Engineer)
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Então, como o Cursor encontra os arquivos certos? É aí que entra a indexação para resolver o problema. Vamos entendê-la.

## Como o Cursor indexa nossa base de código?

Indexação significa que o Cursor lê todos os nossos arquivos uma vez e os prepara de forma inteligente, para que depois consiga pesquisar por eles muito rápido.

Vamos entender isso passo a passo.

**Passo 1:** O Cursor divide nosso código em pedaços pequenos. Cada pedaço é chamado de [chunk](/blog/estrategias-de-chunking-para-rag). Um chunk geralmente é uma pequena parte de um arquivo, como uma função ou algumas linhas que pertencem ao mesmo bloco.

**Passo 2:** O Cursor transforma cada chunk em uma lista especial de números. Essa lista de números é chamada de [embedding](/blog/o-que-sao-embeddings).

Agora, a palavra embedding parece assustadora, então vamos entendê-la em palavras simples.

**Um embedding é uma lista de números que captura o significado de um trecho de texto.**

A ideia é linda. Dois chunks que significam coisas parecidas recebem números parecidos. Dois chunks que significam coisas diferentes recebem números muito diferentes.

Digamos que temos dois chunks. Um chunk trata de verificar a senha de um usuário. Outro chunk também trata de fazer login de um usuário. Esses dois falam de coisas parecidas. Portanto, seus números ficarão próximos um do outro. Já um chunk sobre alterar a cor do aplicativo terá números muito diferentes.

**Passo 3:** O Cursor armazena todos esses números em um banco de dados especial. Esse banco de dados é muito bom em uma única tarefa: dada uma sequência de números, ele consegue encontrar rapidamente outros números que estejam próximos a eles.

Assim, agora toda a nossa base de código foi transformada em números e armazenada, pronta para ser pesquisada.

Temos um artigo detalhado sobre [como funciona um Banco de Dados Vetorial](/blog/banco-de-dados-vetorial-vector-database) que cobre esse assunto em profundidade.

Todo o pipeline de indexação se parece com o diagrama abaixo:

```text
   Nossos arquivos de código
        |
        |  divide em pedaços pequenos
        v
     Chunks           (uma função ou algumas linhas relacionadas)
        |
        |  transforma cada chunk em números
        v
   Embeddings         (uma lista de números que captura o significado)
        |
        |  armazena todos os números
        v
   Banco vetorial     (pronto para buscar por significado)
```

Agora, quando perguntamos "Onde verificamos a senha do usuário?", eis o que acontece:

- O Cursor transforma nossa pergunta em números, da mesma maneira que transformou os chunks de código em números.
- Em seguida, ele pesquisa no banco de dados os chunks de código cujos números estão mais próximos dos números da nossa pergunta.
- Os chunks mais próximos provavelmente são os que importam para a nossa pergunta.

Dessa forma, o Cursor encontra os trechos certos de código sem ler o projeto inteiro. Essa busca por significado é frequentemente chamada de [busca semântica](/blog/busca-semantica-como-funciona).

**Observação:** O Cursor é cuidadoso aqui. Na maioria dos planos, ele não armazena nosso código real em seus próprios servidores. Ele armazena principalmente esses números. Falaremos mais sobre isso na seção de privacidade.

É assim que o Cursor entende nossa base de código. Agora, vamos passar para os recursos que usamos todos os dias.

Para aprender como funcionam indexação, embeddings, Bancos de Dados Vetoriais e RAG em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como funciona o autocompletar Tab?

O primeiro recurso que notamos no Cursor é o Tab. Quando digitamos código, o Cursor mostra uma sugestão em cinza para as próximas linhas. Pressionamos a tecla Tab e a sugestão se torna código real.

Mas isso não é um autocompletar comum. Um editor comum completa apenas uma palavra. O Cursor prevê a próxima edição completa. Ele pode sugerir várias linhas de uma vez. Pode até sugerir alterações algumas linhas distante de onde estamos digitando.

Vamos entender como ele funciona.

O Cursor usa um modelo de IA especial treinado para apenas um trabalho: prever a próxima edição. Quando digitamos, o Cursor envia algumas informações para esse modelo:

- O código ao redor do nosso cursor, tanto acima quanto abaixo.
- As alterações recentes que acabamos de fazer.
- Alguns trechos relacionados do restante do nosso projeto.

O modelo analisa tudo isso e estima o que temos maior probabilidade de escrever em seguida. Então, exibe essa previsão como uma sugestão em cinza.

Aqui, o ponto importante é a velocidade. Essa sugestão precisa aparecer em uma fração de segundo. Se for lenta, torna-se irritante. Por isso, o Cursor usa um modelo menor e mais rápido para o Tab, e não o modelo grande e pesado. Esse modelo menor é ágil e é treinado para ser muito bom nessa tarefa específica.

Digamos que acabamos de escrever uma linha que cria uma variável para o nome do usuário. O modelo vê isso. Ele prevê que nossa próxima linha provavelmente usará esse nome para cumprimentar o usuário. Então, sugere essa linha para nós. Pressionamos Tab e está pronto.

É assim que o autocompletar Tab facilita nossa vida. Ele elimina a digitação repetitiva e nos permite avançar rapidamente.

## Como funciona o Chat?

O próximo recurso é o Chat. Na lateral do editor, há uma caixa de chat. Podemos fazer qualquer pergunta sobre nosso código e receber uma resposta.

Por exemplo, podemos perguntar: "O que essa função faz?" ou "Por que esse teste está falhando?" Também podemos pedir para ele escrever código novo para nós.

Veja como o Chat funciona, passo a passo.

**Passo 1:** Digitamos nossa pergunta na caixa de chat.

**Passo 2:** O Cursor reúne o contexto. Ele usa a indexação que aprendemos acima para encontrar os chunks de código que importam para nossa pergunta. Também adiciona o arquivo que estamos visualizando no momento. Além disso, podemos indicar arquivos específicos manualmente.

**Passo 3:** O Cursor constrói uma mensagem completa para o modelo de IA. Essa mensagem contém nossa pergunta e o contexto reunido. Essa etapa de construir uma boa mensagem é chamada de prompt.

**Passo 4:** O Cursor envia esse prompt para o grande modelo de IA no servidor.

**Passo 5:** O modelo de IA lê tudo e escreve uma resposta. A resposta volta para o Cursor e aparece no chat.

Portanto, o Chat é apenas uma conversa inteligente. Mas o motivo pelo qual ele parece inteligente é o contexto. Como o Cursor envia as partes certas do nosso código, a IA consegue responder sobre o nosso projeto real, e não apenas falar de forma genérica.

É assim que o Chat funciona.

## Como funciona o modo Agente?

Agora, é hora de aprender sobre o recurso mais poderoso do Cursor: o modo Agente.

No Chat, a IA apenas conversa conosco. No modo Agente, a IA consegue fazer o trabalho sozinha. Ela pode ler arquivos, escrever arquivos e até executar comandos. Ela continua trabalhando passo a passo até que toda a tarefa seja concluída.

Vamos entender com um exemplo. Dizemos ao Agente: "Adicione um modo escuro ao meu aplicativo."

Um chat comum apenas nos diria o que fazer. Mas o Agente realmente faz. Veja como.

O modelo de IA recebe [um conjunto de ferramentas](/blog/function-calling-em-llms-como-funciona). Uma ferramenta é simplesmente uma ação que a IA tem permissão para executar. Por exemplo:

- Uma ferramenta para ler um arquivo.
- Uma ferramenta para pesquisar na base de código.
- Uma ferramenta para fazer uma edição em um arquivo.
- Uma ferramenta para executar um comando no terminal.

O Cursor também pode acessar ferramentas além dessas integradas, como um banco de dados ou um rastreador de tarefas, por meio de um padrão aberto chamado MCP. Temos um artigo detalhado sobre [O que é MCP (Model Context Protocol)?](/blog/o-que-e-mcp-model-context-protocol) que explica isso passo a passo.

Agora, o Agente trabalha em um loop. Vamos ver o loop.

- **Primeiro,** a IA pensa sobre a tarefa e decide o próximo passo. Digamos que ela decida primeiro ler o arquivo de configurações.
- **Depois,** ela usa a ferramenta de leitura para abrir esse arquivo. O Cursor executa a ferramenta e devolve o conteúdo do arquivo para a IA.
- **Em seguida,** a IA lê o conteúdo e decide o próximo passo. Agora, decide editar o arquivo para adicionar a opção de modo escuro.
- **Depois,** ela usa a ferramenta de edição para fazer a alteração.
- **Em seguida,** ela pode executar o aplicativo para verificar se a alteração funciona.

Esse loop continua rodando. Pensar, agir, olhar o resultado, pensar novamente. A IA repete isso até que a tarefa esteja completa. Esse [loop de pensar-agir-repetir](/blog/loop-de-agente-de-ia) é o que o torna um agente. Projetar bem esse loop — quantas iterações ele tem, o que vê em cada turno e quando deve parar — é o que chamamos de [Loop Engineering](/blog/loop-engineering-em-ia).

Podemos visualizar o loop da seguinte forma:

```text
          +-------------------------+
    +---->|  Pensar sobre o         |
    |     |  próximo passo          |
    |     +-------------------------+
    |                  |
    |                  v
    |     +-------------------------+
    |     |  Usar uma ferramenta    |
    |     |  (ler / editar / rodar) |
    |     +-------------------------+
    |                  |
    |                  v
    |     +-------------------------+
    |     |  Analisar o resultado   |
    +-----|  Tarefa não concluída?  |
    (loop)+-------------------------+
                       |
                       v  Tarefa concluída!
          +-------------------------+
          |  Parar e mostrar o      |
          |  resultado final        |
          +-------------------------+
```

Aqui, podemos ver que a IA não faz tudo de uma só vez. Ela trabalha um pequeno passo de cada vez e verifica o resultado após cada passo.

Aqui, ainda estamos no controle. O Cursor pode nos pedir permissão antes de fazer algo arriscado, como executar um comando. Podemos revisar cada alteração antes de aceitá-la.

Assim, o modo Agente transforma o Cursor de um assistente que conversa em um assistente que trabalha. Essa é a beleza do Cursor.

Se quisermos nos aprofundar em Agentes de IA e uso de ferramentas, podemos construir um Agente de Código de IA do zero em nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como o Cursor aplica as alterações?

Agora, a próxima pergunta é: quando a IA escreve código novo, como ele vai parar nos nossos arquivos?

Digamos que a IA queira alterar dez linhas em um arquivo grande de quinhentas linhas. Enviar o arquivo inteiro reescrito toda vez seria lento e um desperdício.

Então, o Cursor é inteligente aqui. O grande modelo de IA não reescreve o arquivo inteiro. Ele apenas descreve a alteração. Diz algo como: "Nesta função, substitua estas linhas por estas novas linhas."

Em seguida, o Cursor usa outro modelo pequeno e rápido, chamado modelo Apply (modelo de aplicação). A única função desse modelo é pegar essa alteração descrita e mesclá-la de forma limpa no nosso arquivo real.

Depois disso, o Cursor nos mostra a alteração como um diff. Um diff é uma visualização simples que mostra as linhas antigas em vermelho e as linhas novas em verde. Assim, podemos ver claramente o que exatamente vai mudar.

Olhamos o diff. Se gostarmos, clicamos em Aceitar (Accept) e a alteração se torna real. Se não gostarmos, clicamos em Rejeitar (Reject) e nada muda.

É assim que o Cursor aplica as alterações. Sempre mantemos o controle, porque nada muda até que aceitemos.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Por que o Cursor usa modelos diferentes?

A esta altura, já notamos algo importante. O Cursor não usa apenas um modelo de IA. Ele usa modelos diferentes para tarefas diferentes. Essa é uma escolha inteligente.

O motivo é simples. Um modelo grande e pesado é muito inteligente, mas é lento e caro. Um modelo pequeno e rápido é ágil, mas não é tão inteligente. Portanto, o Cursor usa o modelo certo para o trabalho certo.

Vamos organizar esses modelos em uma tabela para facilitar o entendimento e deixar o panorama completo bem claro.

| Tarefa | Modelo usado | Motivo |
| --- | --- | --- |
| Autocompletar Tab | Um modelo pequeno e rápido | A sugestão precisa aparecer instantaneamente enquanto digitamos. |
| Chat e Agente | Um modelo grande e inteligente | O raciocínio profundo e a escrita de código exigem o modelo mais capaz. |
| Aplicar a alteração | Um modelo Apply pequeno e rápido | Mesclar uma alteração descrita em um arquivo é uma tarefa simples e rápida. |

Aqui, podemos ver que cada modelo tem uma função clara. O modelo grande faz o pensamento profundo. Os modelos pequenos lidam com as tarefas rápidas. Essa combinação torna o Cursor inteligente e rápido ao mesmo tempo.

## Como o Cursor mantém nosso código privado?

Nosso código é importante, então surge uma pergunta natural: nosso código está seguro?

O Cursor possui uma configuração chamada Privacy Mode (Modo de Privacidade). Quando o Privacy Mode está ativado, nosso código não é armazenado pelo Cursor após a conclusão da nossa solicitação. O código é usado apenas para responder à nossa pergunta e depois não é mantido.

Aqui, precisamos entender uma coisa com clareza. Para responder à nossa pergunta, o Cursor precisa enviar alguns trechos do nosso código para o modelo de IA no servidor. Isso é necessário porque a IA vive no servidor, e não no nosso computador. Mas, com o Privacy Mode, esse código não fica salvo para depois.

Além disso, como aprendemos, o índice da base de código armazena principalmente números — os embeddings — e não o texto completo do nosso código. Isso adiciona mais uma camada de segurança.

Assim, o Cursor nos entrega o poder da IA enquanto continua tentando proteger nosso código.

## O fluxo completo do Cursor

Agora que aprendemos sobre todas as partes, vamos juntar todo o fluxo em passos simples.

- **Primeiro,** o Cursor lê nosso projeto uma vez, transforma-o em números — os embeddings — e os armazena. Isso é a indexação.
- **Depois,** quando digitamos, o modelo rápido do Tab prevê nossa próxima edição e mostra uma sugestão em cinza.
- **Em seguida,** quando fazemos uma pergunta no Chat, o Cursor pesquisa no índice, encontra os chunks de código certos e monta um prompt.
- **Depois,** ele envia o prompt para o grande modelo de IA no servidor e nos mostra a resposta.
- **No modo Agente,** a IA usa ferramentas para ler, editar e executar código em um loop até que a tarefa seja concluída.
- **Por fim,** o modelo Apply mescla as alterações da IA nos nossos arquivos, e nós aceitamos ou rejeitamos cada mudança por meio de um diff.

Portanto, o Cursor é uma ponte entre o nosso código e um modelo de IA poderoso. Ele é muito bom em escolher as partes certas do nosso código, enviá-las para a IA e colocar a resposta de volta nos nossos arquivos.

Essa é a beleza do Cursor. Ele facilita nossa vida eliminando o trabalho entediante, enquanto nos mantém totalmente no controle de cada alteração.

Agora você já deve ter entendido como o Cursor funciona.

## Perguntas Frequentes

### O Cursor é diferente do VS Code?

O Cursor é construído sobre o VS Code, então a sensação de uso é a mesma. O explorador de arquivos, as abas e os botões são todos familiares. A diferença é que o Cursor conecta o editor a modelos de IA poderosos, que podem ler nosso código, responder perguntas sobre ele e escrever código novo para nós.

### O modelo de IA roda no nosso próprio computador no Cursor?

Não. O modelo de IA vive em um servidor, não dentro do Cursor. O Cursor funciona como uma ponte: ele coleta as partes certas do nosso código, envia-as com a nossa pergunta para o modelo de IA e coloca a resposta de volta no nosso código.

### O Cursor envia o projeto inteiro para o modelo de IA?

Não. Enviar mil arquivos seria lento e muito caro. O Cursor indexa nossa base de código em embeddings e faz buscas por significado, conseguindo encontrar apenas os poucos chunks de código que importam para a nossa pergunta. Depois, envia somente esses trechos como contexto.

### Qual é a diferença entre o Chat e o modo Agente no Cursor?

No Chat, a IA apenas conversa conosco e responde às nossas perguntas. No modo Agente, a IA faz o trabalho sozinha. Ela usa ferramentas para ler arquivos, pesquisar na base de código, editar arquivos e executar comandos em um loop até que toda a tarefa seja concluída.

### O Cursor pode alterar nosso código sem nossa aprovação?

Não. O Cursor mostra cada alteração como um diff, com linhas antigas em vermelho e novas em verde. Se gostarmos, clicamos em Aceitar; caso contrário, clicamos em Rejeitar e nada muda. No modo Agente, o Cursor também pode pedir permissão antes de ações arriscadas, como executar um comando.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-cursor-work).
