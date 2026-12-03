---
title: "Agent Skills: o que são habilidades modulares para agentes de IA"
description: "Uma Agent Skill é uma pasta de instruções e scripts opcionais que um agente de IA carrega sozinho apenas quando a tarefa precisa. Veja como funciona."
slug: o-que-sao-agent-skills
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/what-are-agent-skills.webp
imageCaption: "Ilustração conceitual sobre Agent Skills e o carregamento sob demanda de habilidades modulares em agentes de IA."
comments: true
---

Uma **Agent Skill** é uma pasta de instruções — e, opcionalmente, scripts e arquivos de referência — que um agente de IA carrega por conta própria somente quando a tarefa realmente precisa dela.

Neste artigo, vamos aprender o que são Agent Skills. Também veremos por que precisamos delas, o que existe dentro de uma Skill, como a descrição faz o agente escolher a Skill certa sozinho, como a divulgação progressiva (*progressive disclosure*) mantém a janela de contexto livre, como Agent Skills se diferenciam do MCP e como podemos criar nossa própria Skill.

Vamos cobrir os seguintes tópicos:

- O problema antes das Agent Skills
- O que são Agent Skills?
- O que existe dentro de uma Skill?
- A descrição é o gatilho
- Divulgação progressiva, a ideia principal
- Uma Skill pode carregar código real
- Onde as Skills ficam armazenadas
- Como criamos nossa própria Skill?
- Agent Skills vs. MCP
- Um exemplo real
- A importância das Agent Skills
- Cuidados que precisamos ter
- Resumo
- Perguntas Frequentes

## O problema antes das Agent Skills

Antes de mergulhar em Agent Skills, precisamos entender o problema que elas resolvem.

Um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é uma IA que executa ações passo a passo para concluir um trabalho para nós. Ele consegue ler arquivos, executar comandos e usar ferramentas.

Agora, um agente é muito capaz de forma geral, mas ele não sabe como o nosso time trabalha. Ele não conhece o formato de relatório da nossa empresa. Ele não conhece os passos exatos que nossa equipe segue para publicar um software. Ele não sabe que a nossa marca nunca usa determinada palavra.

Então, o que fazemos? Digitamos tudo isso no chat, todas as vezes.

Você certamente já passou por isso. Explicamos os mesmos oito passos na segunda-feira. Explicamos de novo na quarta-feira. Explicamos mais uma vez na semana seguinte para um colega de equipe. O conhecimento mora na nossa cabeça, e continuamos pagando o custo de digitá-lo repetidamente.

```text
   Segunda-feira:   digitamos os 8 passos de novo
   Quarta-feira:    digitamos os 8 passos de novo
   Semana seguinte: nosso colega digita os 8 passos de novo
```

Aqui conseguimos ver claramente o desperdício. O conhecimento é estável, mas o esforço se repete para sempre.

Podemos pensar que a resposta é simples: vamos escrever tudo isso em um único arquivo gigante de instruções e manter esse arquivo carregado o tempo todo.

Mas há um porém. Isso também não funciona, e precisamos entender o porquê.

Um agente lê tudo através de um espaço limitado chamado **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**. Pense nela como a mesa de trabalho do agente. Apenas uma certa quantidade de páginas cabe sobre essa mesa ao mesmo tempo. Cada instrução que mantemos carregada ocupa esse espaço na mesa permanentemente, mesmo quando não tem nada a ver com a tarefa atual. Carregue vinte procedimentos e o agente estará lendo dezenove procedimentos irrelevantes enquanto tenta executar o vigésimo.

Decidir o que merece ocupar esse espaço limitado é uma disciplina própria. Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que cobre isso de ponta a ponta.

Portanto, precisamos de uma forma de dar conhecimento profundo ao agente sem manter tudo sobre a mesa o tempo todo.

Precisávamos de uma solução para isso. E é aí que entram as Agent Skills.

## O que são Agent Skills?

**Uma Agent Skill é uma pasta de instruções — e, opcionalmente, scripts e arquivos de referência — que um agente de IA carrega sozinho apenas quando a tarefa realmente precisa dela.**

As Agent Skills foram introduzidas pela Anthropic em outubro de 2025, e o formato é aberto, de modo que qualquer pessoa pode escrever uma e qualquer pessoa pode usar uma.

Em palavras simples, uma Skill é um conjunto de instruções escritas que ensina a um agente como fazer um trabalho específico bem feito. Nós a escrevemos uma vez, e o agente a utiliza por conta própria sempre que esse trabalho aparece.

Vamos decompor o termo para facilitar o entendimento.

> Agent Skills = Agent + Skills

O **agente** é a IA que faz o trabalho. Uma **skill** (habilidade) é uma capacidade específica que ele aprendeu. Assim, Agent Skills são simplesmente as habilidades específicas que entregamos ao nosso agente.

Pense em um novo funcionário entrando no nosso time. Ele já é inteligente e já domina a própria profissão. Mas ainda não conhece o nosso escritório. Por isso, não o treinamos do zero. Nós entregamos a ele o manual da nossa equipe. Dentro desse manual existem capítulos separados: um capítulo para registrar despesas, um capítulo para publicar software, um capítulo para escrever relatórios.

O novo funcionário não lê o manual inteiro toda manhã. Ele abre um capítulo somente quando se depara com aquela tarefa específica.

Uma Skill é exatamente um capítulo como esse. E o agente é inteligente o suficiente para abrir o capítulo certo por conta própria.

## O que existe dentro de uma Skill?

Agora vamos abrir uma Skill e ver o que há lá dentro. Uma Skill é apenas uma pasta no computador, o que significa que podemos lê-la, editá-la e compartilhá-la como qualquer outra pasta.

Dentro dessa pasta existe um arquivo obrigatório chamado `SKILL.md`. A extensão `.md` significa que é um arquivo Markdown, que é simplesmente um arquivo de texto puro com formatação leve. **Nota:** não há nada de especial ou secreto nele. Podemos abri-lo em qualquer editor de texto.

Um arquivo `SKILL.md` tem duas partes.

A primeira parte fica bem no topo, entre duas linhas de traços. Essa parte superior é chamada de **frontmatter** e guarda os rótulos que descrevem a Skill. Os dois rótulos importantes são `name` e `description`.

A segunda parte é o corpo, que é tudo o que vem abaixo do frontmatter. O corpo contém as instruções reais, escritas em linguagem natural.

Vamos ver um exemplo pequeno abaixo:

```text
---
name: weekly-report
description: Cria o relatório semanal da equipe no formato da nossa empresa. Use sempre que o usuário pedir um relatório semanal ou uma atualização do time.
---

# Relatório semanal

Siga estes passos.

Primeiro, colete todas as tarefas concluídas nos últimos sete dias.
Em seguida, agrupe-as sob três títulos: Entregues, Em Andamento e Bloqueadas.
Depois disso, escreva uma linha curta para cada tarefa. Nunca escreva mais de uma linha.
Por fim, coloque a contagem total no topo.

Nunca inclua números de chamados internos no relatório final.
```

Aqui podemos ver a ideia inteira em um arquivo pequeno. A parte superior diz ao agente o que é essa Skill e quando recorrer a ela. O corpo diz ao agente exatamente como realizar o trabalho. Ambas as partes estão em texto simples, e não escrevemos uma única linha de código de programação.

**Nota:** o `name` deve ser escrito em letras minúsculas, com hífens no lugar de espaços, como `weekly-report`. A `description` é escrita em texto simples, e devemos mantê-la curta o suficiente para ser lida de uma só vez.

Uma pasta de Skill também pode conter outros arquivos ao lado do `SKILL.md`, como um documento de referência, um template ou um script. Chegaremos neles em breve.

## A descrição é o gatilho

Agora, a pergunta mais importante é: como o agente sabe quando usar a nossa Skill?

A resposta está na `description`.

O agente lê o `name` e a `description` de todas as Skills disponíveis. Depois, quando pedimos algo, ele compara nossa solicitação com essas descrições e decide qual Skill se encaixa.

Portanto, a `description` não é decoração. Ela é o gatilho. Uma descrição vaga faz com que a Skill fique sem uso. Uma descrição clara faz com que a Skill seja acionada no momento certo.

Vamos comparar duas descrições.

```text
   Fraca:   "Assistente de relatórios."
            O agente não consegue saber quando isso se aplica. Ela fica sem uso.

   Forte:   "Cria o relatório semanal da equipe no formato da nossa empresa.
             Use sempre que o usuário pedir um relatório semanal
             ou uma atualização do time."
            O agente sabe exatamente o que ela faz e quando usá-la.
```

Aqui conseguimos ver a diferença com clareza. A versão forte diz o que a Skill faz e quando usá-la. Essas são as duas informações de que o agente precisa.

**Nota:** devemos escrever a descrição para o agente ler, não para um humano admirar.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalha hoje, com esforço você pode migrar para papéis como:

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

## Divulgação progressiva, a ideia principal

Agora chegamos ao coração das Agent Skills. Essa única ideia é o que as faz funcionar, então vamos com calma.

Lembre-se do nosso problema: a mesa do agente é pequena e não podemos manter tudo sobre ela.

As Agent Skills resolvem isso com algo chamado **divulgação progressiva (progressive disclosure)**. O termo parece pesado, mas a ideia é simples: significa revelar informações em etapas, e apenas na quantidade necessária naquele momento.

Isso funciona em três níveis.

**Nível 1.** No início, o agente carrega apenas o `name` e a `description` de cada Skill. Isso representa apenas algumas linhas por Skill. Assim, mesmo cinquenta Skills custam quase nada sobre a mesa. Nesse momento, o agente sabe apenas que a Skill existe, e nada mais sobre ela.

**Nível 2.** Nós pedimos algo. O agente compara nosso pedido com uma descrição e decide que essa Skill é necessária. Só então ele lê o corpo completo do `SKILL.md`. As instruções detalhadas chegam exatamente quando se tornam úteis.

**Nível 3.** Se o corpo apontar para outro arquivo dentro da pasta, como um documento longo de referência, o agente abre esse arquivo apenas se realmente precisar dele.

```text
   Nível 1  ->  apenas name + description         (sempre carregado, minúsculo)
   Nível 2  ->  instruções completas do SKILL.md  (carregado quando há correspondência)
   Nível 3  ->  arquivos extras na pasta          (carregado apenas se necessário)
```

Vamos colocar alguns números reais nisso, porque eles mostram por que essa abordagem funciona tão bem.

A unidade com a qual medimos o espaço na mesa chama-se **token**, que corresponde aproximadamente a um pedaço de palavra. O Nível 1 custa apenas cerca de cem tokens por Skill. O Nível 2, o corpo completo, normalmente é mantido abaixo de cinco mil tokens, e nós pagamos esse custo apenas para a única Skill que estamos usando de fato.

Agora compare os dois números, porque a diferença é impressionante. Cinquenta Skills no Nível 1 custam cerca de cinco mil tokens no total. Isso é o mesmo que o corpo de uma única Skill. Ou seja, saber que existem cinquenta procedimentos não custa mais do que ler apenas um deles por completo.

Aqui fica evidente por que essa ideia é tão inteligente. O agente se comporta como se conhecesse cinquenta procedimentos em profundidade, enquanto sua mesa permanece quase vazia. Nada é carregado até provar que merece estar ali.

É exatamente assim que um bom manual funciona. O sumário é curto e está sempre à nossa frente. O capítulo é longo, e nós só o abrimos quando precisamos dele.

## Uma Skill pode carregar código real

Agora vamos aprender mais uma característica que torna as Skills muito poderosas.

Uma pasta de Skill pode conter um script, que é um pequeno programa executável. Quando o trabalho envolve uma operação exata e repetível, colocamos um script na pasta e as instruções orientam o agente a executá-lo.

Mas por que isso importa tanto? Vamos entender a diferença.

Sem um script, o agente precisa escrever o código por conta própria todas as vezes. Ele pensa, escreve, às vezes escreve de forma ligeiramente diferente e enche a mesa com toda essa escrita.

Com um script, o agente executa um arquivo pronto e testado. O resultado é o mesmo todas as vezes, e ocupa quase nada na mesa.

```text
   Sem script:  o agente escreve o código novamente a cada vez
                (mais lento, e o resultado pode variar)

   Com script:  o agente executa um arquivo testado
                (rápido, e o resultado é sempre o mesmo)
```

Aqui vemos uma regra simples. Se a tarefa exige julgamento, escrevemos instruções em linguagem natural e deixamos o agente pensar. Se a tarefa exige exatidão, escrevemos um script e deixamos o agente executá-lo.

## Onde as Skills ficam armazenadas

Agora vamos ver onde guardamos essas pastas. Existem dois lugares comuns, e a diferença importa.

**Skills Pessoais (Personal Skills).** Ficam na nossa própria pasta inicial (*home*), em um caminho como `~/.claude/skills/`. **Nota:** esse símbolo `~` é apenas uma forma curta de representar nossa pasta inicial do usuário. Essas Skills são somente nossas e ficam disponíveis em todos os projetos em que trabalhamos. São ideais para nossos hábitos pessoais de trabalho.

**Skills de Projeto (Project Skills).** Ficam dentro do próprio projeto, em um caminho como `.claude/skills/`. Como moram dentro do projeto, elas viajam junto com ele. Quando um colega clona ou copia o projeto para o próprio computador, recebe todas as Skills automaticamente, sem que ninguém precise avisá-lo.

```text
   ~/.claude/skills/   ->  nossas Skills pessoais, em todos os projetos
   .claude/skills/     ->  as Skills do projeto, compartilhadas com todo o time
```

Aqui percebemos o verdadeiro benefício das Project Skills. O conhecimento do nosso time deixa de morar na cabeça de uma única pessoa e passa a viver dentro do projeto, onde todo mundo passa a tê-lo gratuitamente.

O nome `.claude` nesses caminhos pertence a um agente de código que lê essas pastas no início de uma sessão. Temos um artigo detalhado sobre [como o Claude Code funciona](/blog/como-funciona-claude-code) que explica como ele carrega os arquivos do nosso projeto.

## Como criamos nossa própria Skill?

Agora vamos criar uma nós mesmos. A melhor parte é que não há nada para instalar e nenhum código para escrever.

**Passo 1:** dentro do nosso projeto, crie o caminho de pastas `.claude/skills/`.

**Passo 2:** dentro dele, crie uma pasta com o nome da nossa Skill, como `weekly-report`.

**Passo 3:** dentro dessa pasta, crie um arquivo chamado `SKILL.md`.

**Passo 4:** no topo desse arquivo, escreva o frontmatter com `name` e `description`.

**Passo 5:** abaixo do frontmatter, escreva os passos em linguagem natural, exatamente como você explicaria para um novo colega de equipe.

A estrutura completa ficará assim:

```text
   nosso-projeto/
     .claude/
       skills/
         weekly-report/
           SKILL.md
```

Veja como isso realmente é enxuto. Uma pasta e um arquivo de texto, e nossa Skill está pronta.

Agora, qual é a melhor maneira de escrever o corpo? Devemos imaginar que estamos escrevendo para um novo colega muito capaz — alguém que já domina a profissão, mas ainda não conhece o nosso escritório. Por isso, pulamos tudo o que ele já sabe e registramos apenas o que é específico do nosso contexto. Esse único hábito produz ótimas Skills.

Para dominar Arquitetura de Agentes, Uso de Ferramentas em Agentes e IA Agêntica, você pode construir um AI Coding Agent do zero no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Agent Skills vs. MCP

Agora surge a seguinte pergunta: existe outra tecnologia chamada MCP que também dá novas habilidades a um agente, então qual é a diferença entre as duas?

Primeiro, vamos relembrar o que é MCP. **MCP**, sigla para [Model Context Protocol](/blog/o-que-e-mcp-model-context-protocol), é um padrão comum que permite a uma aplicação de IA se conectar a ferramentas e dados externos, como nosso banco de dados ou nosso GitHub.

Ambos são úteis e não competem entre si. Eles respondem a duas perguntas diferentes.

**MCP** conecta o agente ao mundo externo. Ele responde à pergunta "o que o agente consegue alcançar?" Ele dá mãos ao agente.

**Agent Skills** ensinam ao agente a nossa forma de trabalhar. Elas respondem à pergunta "como o agente deve fazer isso?" Elas dão *know-how* ao agente, para que ele siga nossos passos exatos e nosso formato exato.

Ou seja, um dá alcance e o outro dá *know-how*.

Veja a tabela com as diferenças entre Agent Skills e MCP para facilitar o entendimento:

| Ponto | Agent Skills | MCP |
| --- | --- | --- |
| O que entrega | Know-how, nossos passos e nosso formato | Alcance, uma conexão com sistemas externos |
| Do que é feito | Uma pasta de instruções e, às vezes, scripts | Um programa em execução que oferece ferramentas e dados |
| Pergunta que responde | Como isso deve ser feito? | O que o agente consegue alcançar? |
| Precisa de um servidor rodando | Não | Sim |
| Melhor para | Procedimentos, formatos, estilo, checklists | Bancos de dados, aplicativos, dados em tempo real, ações |

No trabalho real, frequentemente usamos os dois juntos. O MCP conecta o agente ao nosso gerenciador de tarefas ou *issue tracker*, e uma Skill ensina como o nosso time escreve uma *issue*.

Há também uma terceira peça nesse ecossistema, construída de forma quase idêntica a uma Skill. O OKF (Open Knowledge Format) registra o conhecimento sobre nossos dados em uma pasta de arquivos Markdown simples, para que o agente saiba o que nossas tabelas realmente significam. Temos um artigo completo sobre [o que é OKF (Open Knowledge Format)](/blog/o-que-e-okf-open-knowledge-format) explicando onde ele se encaixa ao lado desses dois padrões.

**Fique atualizado:** assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Um exemplo real

A melhor forma de aprender isso é acompanhando um exemplo. Vamos seguir uma solicitação do início ao fim usando a Skill `weekly-report` que vimos antes.

**Passo 1:** a sessão começa. O agente carrega apenas os nomes e descrições das Skills disponíveis. A descrição de `weekly-report` agora é conhecida por ele, mas as instruções ainda não foram carregadas.

**Passo 2:** nós digitamos: "prepare a atualização semanal do time desta semana."

**Passo 3:** o agente compara nossa frase com as descrições que possui. Nossa descrição menciona "um relatório semanal ou uma atualização do time", então ocorre uma correspondência.

**Passo 4:** agora o agente lê o corpo completo de `SKILL.md`. Nesse instante, ele aprende os três títulos, a regra de uma linha por tarefa, a contagem total no topo e a regra de nunca incluir números de chamados internos.

**Passo 5:** ele segue esses passos e gera o relatório exatamente no nosso formato.

Aqui percebemos a melhor parte. Nunca mencionamos o formato. Nunca mencionamos os títulos. Nunca o lembramos sobre os números de chamados. Escrevemos tudo isso uma única vez, semanas atrás, e o agente aplicou sozinho no momento exato.

Dessa forma, usamos Agent Skills para resolver o problema de ensinar permanentemente nossa forma de trabalhar a um agente, sem precisarmos nos repetir.

Para aprender sobre Agentes de IA, Engenharia de Contexto e Model Context Protocol (MCP) em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A importância das Agent Skills

Agora que entendemos como as Agent Skills funcionam, vamos ver por que elas são tão importantes.

- **Escreva uma vez, use para sempre.** Paramos de repetir as mesmas instruções em cada conversa.
- **A mesa permanece limpa.** Graças à divulgação progressiva, o conhecimento aprofundado custa quase nada até o momento em que é utilizado.
- **O conhecimento da equipe se torna compartilhado.** Uma Project Skill transforma a experiência de uma pessoa em algo que o time inteiro recebe automaticamente.
- **Não exige programação.** Uma Skill é texto simples em um arquivo de texto comum. Qualquer pessoa que saiba escrever passos claros consegue criar uma.
- **Elas são portáteis.** Como o formato é aberto e consiste apenas em uma pasta, a mesma Skill funciona em diferentes ferramentas que oferecem suporte ao padrão.
- **Elas se compõem.** O agente pode combinar mais de uma Skill em uma única tarefa, usando uma para o formato e outra para as verificações.

## Cuidados que precisamos ter

Skills alteram a forma como um agente se comporta, então precisamos usá-las com cautela.

**Uma Skill pode executar código.** Se uma pasta de Skill contiver um script, o agente pode executá-lo. Isso é exatamente como instalar qualquer programa no nosso computador. Portanto, devemos usar Skills apenas de fontes confiáveis, e sempre ler uma Skill antes de utilizá-la.

**Uma descrição vaga é uma Skill desperdiçada.** Esse é o erro mais comum. Escrevemos boas instruções, mas a descrição não deixa claro quando usá-las, então a Skill nunca é acionada. Se uma Skill parece estar sendo ignorada, a descrição é quase sempre o motivo.

**Longa demais é tão ruim quanto vaga demais.** O corpo deve conter apenas aquilo que o agente não consegue deduzir sozinho — ou seja, nossos passos, nosso formato e nossas regras. Ele não deve explicar conhecimentos gerais que o agente já domina. Uma Skill enxuta supera uma longa.

**Uma Skill, um trabalho.** É tentador colocar tudo em uma única Skill gigante. Não devemos fazer isso. Várias Skills pequenas e focadas fazem correspondências melhores e carregam menos tokens.

A regra é simples: mantenha cada Skill pequena e específica, escreva a descrição pensando no agente e confie apenas nas Skills que você leu.

## Resumo

Vamos recapitular rapidamente o que aprendemos.

- Um agente não conhece os procedimentos, formatos e regras da nossa equipe, o que nos faz digitá-los repetidamente.
- Não podemos simplesmente manter tudo carregado, porque a janela de contexto do agente é limitada.
- Uma Agent Skill é uma pasta de instruções — e, opcionalmente, scripts e arquivos — que o agente carrega por conta própria apenas quando a tarefa exige.
- A pasta precisa de um arquivo chamado `SKILL.md`, que traz um frontmatter com `name` e `description`, além de um corpo com as instruções.
- A `description` é o gatilho. O agente a usa para decidir quando a Skill se aplica.
- A divulgação progressiva funciona em três níveis: nomes e descrições sempre carregados, instruções completas quando há correspondência e arquivos extras apenas se necessário.
- Uma Skill pode incluir um script, garantindo que trabalhos exatos e repetíveis rodem sempre da mesma forma.
- Skills pessoais ficam na nossa pasta inicial, enquanto Skills de projeto vivem dentro do projeto e acompanham toda a equipe.
- Criar uma Skill não exige instalação nem código: uma pasta e um arquivo `SKILL.md` já formam uma Skill completa.
- A melhor forma de escrever uma Skill é pensar em um novo colega capaz, pulando o que ele já sabe e registrando apenas o que é específico do nosso time.
- O MCP dá alcance ao agente, enquanto Skills dão *know-how*. Na prática, usamos os dois juntos.

É isso que são Agent Skills: uma pasta simples que transforma nossa própria maneira de trabalhar em algo que o agente conhece e aplica sozinho.

## Perguntas Frequentes

### Quem criou as Agent Skills?

As Agent Skills foram introduzidas pela Anthropic em outubro de 2025. O formato é aberto, o que significa que qualquer pessoa pode escrever uma Skill e qualquer pessoa pode usar uma. Como uma Skill é apenas uma pasta com um arquivo `SKILL.md`, a mesma Skill funciona em diferentes ferramentas que suportam o formato.

### Por que minha Agent Skill não está sendo usada pelo agente?

O motivo é quase sempre uma descrição vaga. O agente decide quando usar uma Skill comparando nossa solicitação com a descrição de cada Skill disponível. Se a descrição não disser claramente o que a Skill faz e quando usá-la, ela nunca será acionada, mesmo que suas instruções internas sejam excelentes.

### Adicionar muitas Skills lota a janela de contexto?

Não. No início, o agente carrega apenas o nome e a descrição de cada Skill, o que custa cerca de cem tokens por Skill. Assim, cinquenta Skills custam aproximadamente cinco mil tokens no total. As instruções completas de uma Skill só são carregadas quando uma solicitação corresponde a ela.

### Um agente pode usar mais de uma Skill em uma única tarefa?

Sim. As Skills são composáveis, permitindo que o agente combine mais de uma Skill em um único trabalho. Por exemplo, ele pode usar uma Skill para definir o formato de entrega e outra Skill para realizar verificações. Além disso, várias Skills pequenas e focadas correspondem melhor e consomem menos contexto do que uma única Skill gigante.

### É seguro usar Agent Skills da internet?

Somente se confiarmos na fonte. Uma pasta de Skill pode conter um script, e o agente pode executá-lo, o que equivale a instalar um programa no nosso computador. Por isso, devemos usar Skills apenas de fontes confiáveis e sempre revisar o conteúdo da Skill antes de colocá-la em uso.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-are-agent-skills).
