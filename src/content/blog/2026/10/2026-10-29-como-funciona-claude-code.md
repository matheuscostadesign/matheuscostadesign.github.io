---
title: "Claude Code: como funciona a arquitetura do agente de codificação no terminal"
description: "Entenda como o Claude Code funciona no terminal: loop de agente, ferramentas de leitura e edição, busca em projetos grandes, verificação e controle."
slug: como-funciona-claude-code
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/how-does-claude-code-work.webp
imageCaption: "Fluxo de trabalho do Claude Code no terminal ilustrando o loop de agente, ferramentas de código e verificação automática"
comments: true
---

Claude Code é um agente de codificação da Anthropic que roda no terminal. Nós damos a ele uma tarefa em linguagem natural, e ele conclui a tarefa lendo nosso código, editando arquivos, executando comandos e verificando o próprio trabalho.

Neste artigo, vamos aprender como o Claude Code funciona. Também veremos o que é o Claude Code, por que um chatbot de IA comum não é suficiente, como o loop de agente o conduz, quais ferramentas dão a ele olhos e mãos, como ele busca em um projeto grande e verifica o próprio trabalho, e como CLAUDE.md, permissões, modo de planejamento, subagentes e hooks se encaixam.

Vamos cobrir os seguintes tópicos:

- O que é Claude Code?
- O problema com um chatbot de IA comum
- O loop de agente
- As ferramentas do Claude Code
- Exemplo: Claude Code corrigindo um bug
- Como o Claude Code busca em um projeto grande?
- Como o Claude Code verifica o próprio trabalho?
- CLAUDE.md: A memória do projeto
- Permissões: Como mantemos o controle
- Modo de planejamento, subagentes e hooks
- Juntando todas as peças

## O que é Claude Code?

**Claude Code é um agente de codificação da Anthropic que roda no terminal. Nós damos a ele uma tarefa em linguagem natural, e ele conclui a tarefa lendo nosso código, editando arquivos, executando comandos e verificando o próprio trabalho.**

Antes de avançarmos, precisamos entender duas palavras usadas acima: terminal e agente.

O **terminal** é a janela de texto no nosso computador onde digitamos comandos. Não há botões nem ícones. Digitamos um comando, pressionamos Enter, e o computador executa o trabalho e exibe o resultado como texto.

Um **[agente](/blog/o-que-e-agente-de-ia-como-funciona)** é um programa que não apenas responde à nossa pergunta — ele toma ações por conta própria para concluir um objetivo.

Em palavras simples, o Claude Code é como um desenvolvedor sentado dentro do nosso computador. Dizemos a ele o que queremos em português ou inglês comum, e ele faz o trabalho real: abre arquivos, lê código, faz alterações, executa o código e confirma que tudo funciona.

Digamos que contratamos um novo desenvolvedor para a nossa equipe. No primeiro dia, dizemos ao desenvolvedor: "Há um bug na página de login, por favor corrija." O desenvolvedor não pede para copiarmos e colarmos cada arquivo para ele. Ele abre o projeto, procura o código de login, lê, corrige, executa os testes e nos avisa que está pronto. O Claude Code funciona exatamente como esse desenvolvedor.

No centro do Claude Code está o **Claude**, um modelo de IA criado pela Anthropic, treinado em uma enorme quantidade de texto e código, de modo que consegue ler e escrever ambos. Mas um modelo sozinho só consegue conversar. Para entender por que isso é um problema, vamos observar como usamos um chatbot de IA comum.

## O problema com um chatbot de IA comum

Suponha que temos um bug no nosso projeto e pedimos ajuda a um chatbot de IA comum.

Primeiro, copiamos o código do nosso projeto e colamos no chat. Depois, o chatbot responde com o código corrigido. Em seguida, copiamos o código corrigido de volta para o nosso projeto. Por fim, executamos os testes nós mesmos para ver se a correção funciona.

Se a correção não funcionar, copiamos o erro, colamos no chat e repetimos todo o ciclo novamente.

Aqui, o chatbot tem três grandes limitações:

- Ele não consegue ver o nosso projeto. Um projeto real tem centenas ou milhares de arquivos, e o chatbot vê apenas o pequeno trecho que colamos.
- Ele não consegue fazer nada. Ele só consegue produzir texto. Precisamos aplicar cada alteração com as nossas próprias mãos.
- Ele não consegue verificar a própria resposta. Ele nunca sabe se o código que sugeriu realmente funciona.

Acabamos trabalhando como mensageiros entre o chatbot e o nosso computador. Isso é lento e cansativo.

A situação inteira se parece com o diagrama abaixo:

```text
+---------------+  copiar e colar  +-------+  copiar e colar  +-----------------+
| Chatbot de IA | <--------------> |  Nós  | <--------------> | Nosso computador|
|  só conversa  |                  |       |                  |  executa código |
+---------------+                  +-------+                  +-----------------+
```

Aqui, podemos ver que estamos no meio. O chatbot não consegue alcançar o nosso computador, e o nosso computador não consegue alcançar o chatbot. Tudo passa pelas nossas mãos, um copiar e colar de cada vez.

É aí que entra o Claude Code para resolver o problema.

O Claude Code dá ao modelo de IA as duas coisas que ele nunca teve: olhos e mãos. Esses olhos e mãos são chamados de **ferramentas (tools)**. O modelo é o cérebro que decide o que fazer, e as ferramentas são o que realmente executam a ação. Não se preocupe, vamos aprender sobre cada ferramenta em detalhes.

## O loop de agente

O coração do Claude Code é o **[loop de agente](/blog/loop-de-agente-de-ia)**.

Quando damos uma tarefa ao Claude Code, ele trabalha em três fases: **coletar contexto**, **agir** e **verificar resultados**. E ele repete essas fases várias vezes até que a tarefa esteja concluída.

O loop de agente funciona conforme abaixo:

```text
              +---------------------+
              |   Sua solicitação   |
              +---------------------+
                         |
                         v
              +---------------------+
    +-------->|   Coletar contexto  |
    |         +---------------------+
    |                    |
    |                    v
    |         +---------------------+
    |         |        Agir         |
    |         +---------------------+
    |                    |
    |                    v
    |         +---------------------+
    |         | Verificar resultados|
    |         +---------------------+
    |                    |
    +--- não terminou ---+
                         | terminou
                         v
              +---------------------+
              |  Tarefa concluída   |
              +---------------------+
```

Aqui, podemos ver as três fases do loop:

- **Coletar contexto:** O Claude Code pesquisa e lê os arquivos do nosso projeto para entender o código antes de mexer nele.
- **Agir:** Ele edita arquivos, cria novos arquivos e executa comandos para realizar a alteração.
- **Verificar resultados:** Ele executa os testes ou o programa para checar se a alteração realmente funciona.

Se a verificação falhar, ele não para. Ele volta, lê o erro e tenta novamente. O loop continua até o trabalho estar concluído. Moldar esse loop deliberadamente — o orçamento de etapas, a mensagem de erro devolvida e as condições de saída — é o que chamamos de [Loop Engineering](/blog/loop-engineering-em-ia).

Mais uma coisa a observar: nós também fazemos parte desse loop. Podemos interromper o Claude Code em qualquer momento, corrigi-lo ou fornecer mais informações. Ele trabalha por conta própria, mas sempre nos escuta.

Se quisermos nos aprofundar em como agentes como este funcionam por baixo dos panos — o loop de agente, Arquitetura de Agentes e o Padrão ReAct — construímos um AI Coding Agent do zero no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora que entendemos o loop, é hora de aprender sobre as ferramentas que impulsionam cada fase.

## As ferramentas do Claude Code

Uma **ferramenta (tool)** é uma pequena capacidade que o Claude Code oferece ao modelo. O modelo não pode tocar diretamente no nosso computador. Ele só pode solicitar uma ferramenta, a ferramenta executa o trabalho e o resultado volta para o modelo. Então, o modelo decide o próximo passo com base nesse resultado. Esse mecanismo de solicitação e resposta, em que o modelo pede uma ferramenta e o resultado retorna, é chamado de function calling. Temos um artigo detalhado sobre [como o Function Calling funciona em LLMs](/blog/function-calling-em-llms-como-funciona) que explica isso em profundidade.

O Claude Code possui muitas ferramentas, mas seis delas fazem a maior parte do trabalho. Veja a tabela abaixo com uma comparação do mundo real para facilitar o entendimento:

| Ferramenta | O que ela faz | Como um desenvolvedor... |
| --- | --- | --- |
| `Read` | Lê um arquivo e retorna seu conteúdo | Abrindo um arquivo para ler o código |
| `Grep` | Procura uma palavra ou padrão dentro de todos os arquivos | Usando "Localizar em todos os arquivos" em um editor |
| `Glob` | Encontra arquivos cujos nomes correspondem a um padrão | Procurando um arquivo pelo nome |
| `Edit` | Altera uma parte específica de um arquivo | Editando algumas linhas de código |
| `Write` | Cria um novo arquivo ou substitui um arquivo | Criando um novo arquivo no projeto |
| `Bash` | Executa qualquer comando de terminal | Executando testes, compilando a aplicação |

Aqui, `Grep` e `Glob` podem parecer estranhos, então vamos explicá-los em palavras simples.

`Grep` é uma busca de texto. Se pedirmos para ele procurar pela palavra `loginUser`, ele olha dentro de todos os arquivos do projeto e nos diz quais arquivos contêm essa palavra e em quais linhas. É como pressionar Ctrl+F, mas para o projeto inteiro de uma só vez.

`Glob` é uma busca por nome de arquivo. Um padrão como `*.js` significa "todos os arquivos cujos nomes terminam com .js". Assim, `Glob` responde a perguntas como "quais arquivos de teste existem neste projeto?" sem precisar abrir um único arquivo.

E `Bash` é a ferramenta mais poderosa. Ela pode executar qualquer comando que nós mesmos digitaríamos no terminal: rodar testes, instalar pacotes, usar git, iniciar um servidor e assim por diante. Essa única ferramenta é o que permite ao Claude Code verificar o próprio trabalho.

**Planejando sua transição para IA?**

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para esse caminho.

A melhor maneira de aprender como essas ferramentas trabalham juntas é usando um exemplo.

## Exemplo: Claude Code corrigindo um bug

Digamos que um teste no nosso projeto está falhando. Abrimos o terminal na pasta do nosso projeto e digitamos conforme abaixo:

```text
claude
> Fix the failing login test
```

Aqui, a primeira linha inicia o Claude Code, e a segunda linha é a nossa solicitação em linguagem natural ("Corrija o teste de login que está falhando"). Perceba que não dissemos a ele qual arquivo tem o bug. Nem nós mesmos sabemos isso.

Agora, vamos observar o que o Claude Code faz, passo a passo.

**Passo 1:** Ele usa `Bash` para executar o comando de testes do projeto, por exemplo `npm test`. A saída informa que um teste falhou: "loginUser should return a token".

**Passo 2:** Ele usa `Grep` para procurar por `loginUser` em todo o projeto. A busca encontra a função dentro de um arquivo chamado `auth.js`.

**Passo 3:** Ele usa `Read` para abrir `auth.js`. Agora, o modelo consegue ver o código real e entender o bug. Digamos que o código esquece de retornar um valor em um dos casos.

**Passo 4:** Ele usa `Edit` para corrigir essas linhas em `auth.js`.

**Passo 5:** Ele usa `Bash` para rodar `npm test` novamente. Todos os testes passam.

A jornada completa se parece com o diagrama abaixo:

```text
Nossa solicitação: "Corrija o teste de login que está falhando"
                            |
                            v
+---------------------------------------------------------+
| Bash: roda os testes       --> um teste falhou          |
| Grep: busca "loginUser"    --> encontrado em auth.js    |
| Read: auth.js              --> entende o código         |
| Edit: auth.js              --> corrige o bug            |
| Bash: roda os testes       --> todos os testes passaram |
+---------------------------------------------------------+
                            |
                            v
                     Tarefa concluída
```

Aqui, podemos ver que o resultado de cada ferramenta alimenta a decisão seguinte. O teste que falhou indicou o que procurar. A busca indicou o que ler. A leitura indicou o que editar. E a execução final dos testes provou que a correção funciona.

Funciona perfeitamente.

Esse é o loop de agente em ação: coletar contexto com `Bash`, `Grep` e `Read`, agir com `Edit` e verificar resultados com `Bash` novamente.

Para aprender como um modelo transforma linguagem natural em ações reais como essas — Uso de Ferramentas em Agentes e Arquitetura de Agentes — abordamos isso no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o Claude Code busca em um projeto grande?

Agora, a pergunta é: por que o Claude Code busca primeiro em vez de ler tudo?

A resposta é a **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**. A janela de contexto é a memória de trabalho do modelo de IA. Ela só consegue armazenar uma quantidade limitada de texto por vez. Tudo o que o modelo sabe sobre nossa conversa, nossos arquivos e nossos comandos precisa caber dentro dela.

Suponha que a janela de contexto seja um quadro branco de tamanho fixo. Cada arquivo que lemos é escrito no quadro branco. Quando o quadro branco fica cheio, coisas antigas precisam ser apagadas para abrir espaço para coisas novas.

Um projeto real pode ter milhares de arquivos. Se o Claude Code tentasse ler todos eles, o quadro branco transbordaria imediatamente. Por isso, ele faz o que um desenvolvedor experiente faz: ele busca primeiro e lê apenas o que importa.

Decidir o que entra nesse quadro branco e o que fica de fora é chamado de engenharia de contexto. Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que cobre isso de ponta a ponta.

É por isso que `Grep` e `Glob` entram em cena. Eles são buscas de texto simples e rápidas. Eles varrem milhares de arquivos em um instante e retornam apenas uma pequena lista de arquivos e linhas correspondentes. Essa pequena lista ocupa pouquíssimo espaço no quadro branco. Em seguida, o Claude Code lê apenas os dois ou três arquivos que realmente importam.

A busca funciona como um funil, conforme abaixo:

```text
+-----------------------------------+
| Milhares de arquivos              |
+-----------------------------------+
                  |
                  |  Grep e Glob fazem a busca
                  v
+-----------------------------------+
| Poucos arquivos correspondentes   |
+-----------------------------------+
                  |
                  |  Read abre apenas estes
                  v
+-----------------------------------+
| Apenas o código que importa       |
| fica no quadro branco             |
+-----------------------------------+
```

Aqui, podemos ver que o projeto vai sendo afunilado a cada passo. Milhares de arquivos se tornam poucos arquivos, e poucos arquivos se tornam uma pequena quantidade de código no quadro branco. O quadro branco nunca transborda.

Não existe nenhum banco de dados mágico e nenhum índice especial do nosso código. O Claude Code encontra seu caminho por um projeto usando as mesmas buscas de texto simples que desenvolvedores utilizam há décadas. A inteligência não está na ferramenta de busca. A inteligência está no modelo decidindo o que procurar.

## Como o Claude Code verifica o próprio trabalho?

Esta é, possivelmente, a parte mais importante do Claude Code.

A maior fraqueza de um chatbot de IA comum é que ele não consegue checar a própria resposta. Ele escreve código que parece correto, e parecer correto não é o mesmo que estar correto.

O Claude Code fecha essa lacuna executando o código. Depois de fazer uma alteração, ele pode:

- Executar os testes do projeto e ler os resultados.
- Executar o compilador ou o build e ler os erros.
- Executar o próprio programa e verificar a saída.

Se algo falhar, a mensagem de erro volta diretamente para o loop. O modelo lê o erro, entende o que deu errado e corrige. Isso pode se repetir várias vezes sem que precisemos fazer nada.

Esse padrão, em que um agente inspeciona a própria saída e se autocorrige, é chamado de reflexão. Temos um artigo detalhado sobre o [Reflection Agent (Agente de Reflexão)](/blog/reflection-agent-agente-de-reflexao) que explica isso passo a passo.

O loop de verificação funciona conforme abaixo:

```text
          +---------------------+
          | Fazer uma alteração |
          +---------------------+
                     |
                     v
          +---------------------+
+-------->|   Rodar os testes   |
|         +---------------------+
|                    |
|         +----------+----------+
|         |                     |
|      falhou                passou
|         |                     |
|         v                     v
|    ler o erro         trabalho concluído
| e corrigir o código
|         |
+---------+
```

Aqui, podemos ver que um teste que falha não encerra o trabalho. O erro volta para o loop, o código é corrigido e os testes rodam novamente. O loop só termina quando os testes passam.

É exatamente assim que um bom desenvolvedor trabalha. Nunca dizemos "o bug está corrigido" sem executar o código. O Claude Code segue a mesma disciplina.

E podemos ajudá-lo nisso. Se dermos ao Claude Code [algo contra o qual ele possa verificar](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done), o desempenho dele melhora muito. Por exemplo, podemos dizer: "Escreva primeiro um teste que falhe, depois corrija o código e então rode os testes." Agora ele tem um alvo claro e continuará no loop até atingir esse alvo.

## CLAUDE.md: A memória do projeto

Toda nova sessão do Claude Code começa com uma janela de contexto nova e vazia. Lembra do quadro branco? Cada sessão começa com um quadro branco limpo.

Mas aqui está o detalhe. Nosso projeto tem regras que nunca mudam: qual linguagem usamos, como rodar os testes, quais pastas não devem ser tocadas. Explicar essas regras novamente em toda sessão seria trabalhoso.

É aqui que entra o **CLAUDE.md**.

O CLAUDE.md é um arquivo de texto simples que mantemos na pasta do nosso projeto. O Claude Code lê esse arquivo automaticamente no início de cada sessão. Tudo o que escrevemos nele se torna instruções permanentes para o Claude Code.

Um pequeno arquivo CLAUDE.md pode se parecer com o exemplo abaixo:

```text
Notas do Projeto

- Usamos Kotlin para todo código novo.
- Execute os testes com: ./gradlew test
- Não edite arquivos dentro da pasta generated/.
```

Aqui, escrevemos a linguagem do projeto, o comando exato de testes e uma pasta que nunca deve ser tocada. Agora, o Claude Code sabe de tudo isso em todas as sessões sem precisarmos repetir.

Suponha que um novo desenvolvedor entra na nossa equipe e entregamos a ele uma nota de uma página: "É assim que nossa equipe trabalha." O CLAUDE.md é exatamente essa nota, escrita para o Claude Code. Quando uma dessas regras cresce e se torna um procedimento completo com suas próprias etapas e arquivos, nós a tiramos dessa nota carregada sempre e a escrevemos como uma [Agent Skill](/blog/o-que-sao-agent-skills), que o Claude Code carrega apenas quando uma tarefa realmente precisa dela.

Para dominar como agentes lembram e gerenciam o que sabem — Memória em Agentes e Engenharia de Contexto — o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School cobre esses fundamentos do zero.

## Permissões: Como mantemos o controle

Agora, a próxima grande pergunta é: um agente que pode editar arquivos e executar comandos é poderoso, então como nos mantemos seguros?

A resposta é **permissões (permissions)**. Por padrão, o Claude Code pede nossa aprovação antes de editar um arquivo ou executar um comando que altera alguma coisa. Vemos um prompt semelhante ao abaixo:

```text
Claude wants to run: npm test
Do you want to allow this?
> 1. Yes
  2. Yes, and do not ask again for this command
  3. No, and tell Claude what to do differently
```

Esta é uma versão simplificada do prompt, apenas para fins de entendimento. Nada muda no nosso computador até dizermos sim. E, se confiarmos em um comando como `npm test`, podemos permiti-lo permanentemente para que o Claude Code nunca mais pergunte sobre ele.

O Claude Code também possui diferentes **modos de permissão** entre os quais podemos alternar:

- **Manual:** O Claude Code pergunta antes de cada edição de arquivo e cada comando. Este é o padrão.
- **Accept edits (Aceitar edições):** Edições de arquivos são aprovadas automaticamente, mas outros comandos ainda precisam da nossa aprovação. Usamos isso quando já confiamos na direção do trabalho.
- **Plan (Planejamento):** O Claude Code só pode ler e pensar. Ele não pode editar nada. Vamos aprender sobre este modo na próxima seção.
- **Auto (Automático):** O Claude Code trabalha sem perguntar, com verificações de segurança rodando em segundo plano. Isso é voltado para configurações automatizadas onde nenhum humano está sentado ao teclado.

Existe mais uma rede de segurança: **checkpoints**. Antes de o Claude Code editar qualquer arquivo, ele salva um instantâneo (snapshot) daquele arquivo. Se não gostarmos do resultado, podemos reverter tudo para como estava antes. Toda edição de arquivo é reversível.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Modo de planejamento, subagentes e hooks

Até agora, aprendemos o núcleo do Claude Code. Agora, vamos conhecer três recursos que o tornam ainda mais útil.

### Modo de planejamento (Plan mode)

No **modo de planejamento (plan mode)**, o Claude Code fica em modo somente leitura. Ele explora o projeto, analisa e apresenta um plano: "Aqui está o que vou alterar e por quê." Ele não toca em um único arquivo.

Nós lemos o plano, corrigimos por meio de conversa e somente então liberamos a implementação. É como aprovar a planta de uma casa antes de iniciar qualquer obra. Para mudanças grandes, essa abordagem em duas fases gera resultados muito melhores do que pular direto para o código.

### Subagentes

Lembra do problema do quadro branco? Tarefas longas enchem a janela de contexto rapidamente. Uma grande exploração sozinha pode preencher o quadro branco inteiro.

É aí que entra o **subagente** para resolver o problema.

Um [subagente](/blog/subagentes-de-ia-como-funcionam) é um agente auxiliar com sua própria janela de contexto limpa, o que significa seu próprio quadro branco separado. O agente principal dá a ele uma tarefa focada, o subagente faz toda a exploração pesada no próprio quadro branco e depois devolve apenas um resumo curto.

```text
               +----------------------+
               |   Agente principal   |
               +----------------------+
                    |            |
           +--------+            +-------+
           |                             |
           v                             v
+----------------------+      +----------------------+
|     Subagente 1      |      |     Subagente 2      |
| Explora o projeto    |      | Lê todos os arquivos |
| inteiro em detalhes  |      | de teste em detalhes |
+----------------------+      +----------------------+
           |                             |
           v                             v
    envia de volta um             envia de volta um
      resumo curto                  resumo curto
```

Aqui, os dois subagentes leem uma quantidade enorme de código, mas o agente principal recebe apenas dois resumos curtos. O quadro branco principal continua limpo, e os subagentes podem até trabalhar ao mesmo tempo.

Subagentes são uma forma de manter o quadro branco limpo. Outra forma é resumir o histórico mais antigo no próprio local para que ele continue cabendo — temos um artigo detalhado sobre [como funciona a compactação de contexto](/blog/compactacao-de-contexto-llms) que cobre isso de ponta a ponta.

### Hooks

Um **hook** é um pequeno script que é executado automaticamente quando um evento específico acontece dentro do Claude Code. Por exemplo: após cada edição de arquivo, executar o formatador de código.

A diferença importante é esta: uma instrução no CLAUDE.md é um pedido que o modelo segue, mas um hook é uma regra que o sistema impõe. Um hook é executado absolutamente todas as vezes, sem exceção. Usamos hooks quando algo precisa acontecer sempre.

## Juntando todas as peças

Vamos recapitular o panorama completo.

O Claude Code é um cérebro somado a um corpo. O cérebro é o modelo Claude, que lê, raciocina e decide. O corpo é o conjunto de ferramentas: `Read`, `Grep`, `Glob`, `Edit`, `Write` e `Bash`. O loop de agente conecta os dois: coletar contexto, agir, verificar resultados e repetir até concluir.

O CLAUDE.md fornece memória sobre o nosso projeto. Permissões e checkpoints nos mantêm no controle. O modo de planejamento separa o pensar do fazer. Subagentes mantêm a memória de trabalho limpa. Hooks garantem o cumprimento das regras que nunca podem ser puladas.

Agora ficou claro como o Claude Code funciona. Na próxima vez em que o virmos corrigir um bug a partir de uma única frase em linguagem natural, saberemos que não há mágica por dentro. Existe um loop simples — o mesmo loop que todo bom desenvolvedor segue: entender o código, alterar o código e provar que a alteração funciona.

## Perguntas Frequentes

### Qual é a diferença entre o Claude Code e um chatbot de IA comum?

Um chatbot de IA comum só consegue produzir texto, enquanto o Claude Code consegue agir no nosso projeto. O chatbot não consegue ver nosso projeto, não consegue fazer alterações e não consegue verificar a própria resposta. O Claude Code dá ao modelo ferramentas para ler arquivos, editar código, executar comandos e checar o próprio trabalho.

### O Claude Code constrói um índice especial da nossa base de código?

Não. Não existe nenhum banco de dados mágico e nenhum índice especial do nosso código. O Claude Code usa buscas de texto simples como `Grep` e `Glob` para encontrar os poucos arquivos que importam. A inteligência não está na ferramenta de busca, mas no modelo decidindo o que procurar.

### O Claude Code pode alterar arquivos sem a nossa aprovação?

Não por padrão. O Claude Code pede nossa aprovação antes de editar um arquivo ou executar um comando que altera algo. Podemos alternar entre modos, por exemplo para aprovar edições de arquivos automaticamente. Antes de qualquer edição de arquivo, ele também salva um checkpoint, de modo que toda edição é reversível.

### Qual é a diferença entre uma instrução no CLAUDE.md e um hook?

Uma instrução no CLAUDE.md é um pedido que o modelo segue, enquanto um hook é uma regra que o sistema impõe. Um hook é um pequeno script que roda absolutamente todas as vezes que um evento específico acontece, sem exceção. Usamos hooks quando algo precisa acontecer sempre.

### Quando devemos usar o modo de planejamento (plan mode) no Claude Code?

Devemos usar o modo de planejamento para mudanças grandes. No modo de planejamento, o Claude Code fica em modo somente leitura. Ele explora o projeto e apresenta um plano sem tocar em um único arquivo. Nós corrigimos o plano por meio de conversa e somente então liberamos a implementação, o que gera resultados muito melhores do que pular direto para o código.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-claude-code-work).
