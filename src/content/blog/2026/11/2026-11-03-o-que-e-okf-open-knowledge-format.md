---
title: "OKF (Open Knowledge Format): o que é e como estrutura conhecimento para agentes"
description: "OKF (Open Knowledge Format) é um padrão aberto para registrar o conhecimento de uma organização sobre seus dados em arquivos Markdown que qualquer agente de IA lê."
slug: o-que-e-okf-open-knowledge-format
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/what-is-okf-open-knowledge-format.webp
imageCaption: "Diagrama ilustrativo do OKF (Open Knowledge Format) estruturando conhecimento organizacional em arquivos Markdown para agentes de IA."
comments: true
---

**OKF (Open Knowledge Format)** é um padrão aberto para registrar aquilo que uma organização sabe sobre seus dados e sistemas, na forma de uma pasta de arquivos Markdown simples, para que qualquer agente de IA ou ferramenta consiga ler esse conhecimento.

Neste artigo, vamos aprender o que é o OKF (Open Knowledge Format). Também veremos por que o conhecimento sobre nossos dados costuma ficar espalhado em vários lugares, como o OKF registra esse conhecimento em uma pasta de arquivos Markdown simples que qualquer agente de IA ou ferramenta pode ler e onde ele se encaixa ao lado de [MCP](/blog/o-que-e-mcp-model-context-protocol) e [Agent Skills](/blog/o-que-sao-agent-skills) no mundo real.

Vamos cobrir os seguintes tópicos:

- O problema: nosso conhecimento está espalhado
- O que é OKF?
- OKF = Open + Knowledge + Format
- O que existe dentro de um bundle OKF?
- O frontmatter e o único campo obrigatório
- Links cruzados transformam arquivos em um grafo
- Por que arquivos Markdown simples?
- Como um agente realmente utiliza o OKF
- OKF, MCP e Agent Skills
- O que acompanha o OKF hoje
- Resumo
- Perguntas Frequentes

## O problema: nosso conhecimento está espalhado

Antes de mergulhar no OKF, precisamos entender o problema que ele resolve.

Imagine que trabalhamos em uma empresa que vende produtos online. Todos os dados do nosso negócio ficam em tabelas, e uma dessas tabelas se chama `orders`.

Agora, uma nova pessoa entra na equipe. Ela é uma boa engenheira e sabe consultar tabelas. Depois de algumas semanas, ela recebe uma tarefa simples:

"Me diga quantas vendas fizemos na semana passada."

Parece fácil. A tabela está bem ali e não está escondida de ninguém. Ela tem uma coluna `status`, uma coluna `amount` e uma coluna `country`, e a ferramenta que lista nossas tabelas mostra esses nomes e para por aí.

Mas, antes que esse número esteja correto, existem cinco regras separadas que precisam ser conhecidas, e cada uma delas foi registrada em um lugar diferente.

```text
   apenas pedidos concluídos contam     ->  um engenheiro sênior sabe disso
   pedidos de teste devem ser removidos ->  uma página de wiki de dois anos atrás
   estorno é uma linha com sinal negativo -> um comentário dentro do código
   um país é contado em duplicidade     ->  uma planilha feita no ano passado
   dados antes de março não servem      ->  o mesmo engenheiro sênior
```

Aqui vemos o problema com clareza. Cada uma dessas regras é real, cada uma delas altera o número final e nenhum lugar único reúne as cinco. O conhecimento existe, mas está disperso, e ninguém o escreveu em um só lugar porque cada regra foi descoberta em um dia diferente por uma pessoa diferente. Assim, a pessoa recém-chegada sai perguntando pelos corredores e, mesmo assim, só aprende as regras que alguém se lembra de mencionar.

Isso sempre foi incômodo. Porém, algo mudou e tornou o cenário muito pior.

Hoje temos agentes de IA. Um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é uma IA que executa ações passo a passo para concluir um trabalho para nós. Pedimos a um agente que monte um relatório de vendas, e ele vai consultar a tabela `orders`.

O agente enfrenta exatamente o mesmo problema da pessoa nova — e está em uma posição ainda pior, porque não pode ir até a mesa do engenheiro sênior perguntar. Ele vê nomes de colunas e nada além disso. Então ele chuta. E um chute confiante sobre o significado dos nossos dados é exatamente a forma como terminamos com um relatório cheio de números errados. Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que explica como entregar ao agente o contexto certo para trabalhar.

Poderíamos pensar que a resposta é simples: basta escrever tudo isso corretamente dentro de uma única ferramenta.

Mas existe um obstáculo. Cada ferramenta armazena esse conhecimento no seu próprio formato privado, atrás da sua própria maneira de consultá-lo. Se escrevermos tudo na ferramenta A, a ferramenta B não consegue ler, e nosso agente precisa primeiro aprender a linguagem privada da ferramenta A. Se mudarmos de ferramenta no ano que vem, todo o trabalho precisará ser refeito.

Portanto, precisamos de um formato comum para registrar o que sabemos, que toda ferramenta e todo agente consigam ler sem tratamento especial.

Precisávamos de uma solução para isso. E é aí que entra o OKF.

## O que é OKF?

**OKF, sigla para Open Knowledge Format, é um padrão aberto para registrar o que uma organização sabe sobre seus dados e sistemas como uma pasta de arquivos Markdown simples, de modo que qualquer agente de IA ou ferramenta possa ler esse conhecimento sem trabalho customizado.**

Ele foi publicado pela equipe Google Cloud Data Cloud em 13 de junho de 2026, na versão 0.1.

Em palavras simples, o OKF é uma forma padronizada de escrever o conhecimento da nossa empresa em arquivos de texto comuns, para que tanto pessoas quanto máquinas consigam ler o mesmo arquivo.

Essa ideia não surgiu do nada. Há algum tempo, equipes já vinham mantendo uma pasta de anotações escritas especialmente para suas IAs lerem, algo que passaram a chamar de "LLM wiki". O hábito funcionava bem, mas cada equipe inventava a própria organização, impedindo que as anotações de um time fossem aproveitadas por outro. O OKF pega esse hábito e estabelece regras claras para ele, de modo que as anotações mantidas por um time possam ser lidas pelo agente de outro time.

Vamos deixar clara a decisão de design mais importante, pois ela explica todo o resto.

> OKF é apenas Markdown. Apenas arquivos. Apenas frontmatter YAML.

Não há software para instalar. Não há servidor para rodar. Não há nenhum programa especial necessário para lê-lo. Vamos entender o que cada uma dessas palavras significa ao longo do artigo.

Veja a mudança que ele traz:

```text
   Sem um formato comum:

     Ferramenta de catálogo  ->  formato A  ->  exige um leitor criado só para o formato A
     Wiki da empresa         ->  formato B  ->  exige um leitor criado só para o formato B
     Comentário no código    ->  formato C  ->  exige um leitor criado só para o formato C

     3 fontes, 3 formatos diferentes, 3 leitores para construir e manter

   Com OKF:

     Ferramenta de catálogo  --+
     Wiki da empresa         --+-->  os mesmos arquivos OKF  ->  um único leitor para todos
     Comentário no código    --+

     3 fontes, 1 formato, 0 leitores para construir
```

Nesse diagrama, "formato" significa a estrutura que cada ferramenta usa para guardar o conhecimento, e "leitor" é o código extra que nosso agente precisa para conseguir entender aquela estrutura específica.

Aqui fica evidente o valor de um padrão. No primeiro cenário, adicionar mais uma fonte significa construir mais um leitor, fazendo o trabalho crescer para sempre. No segundo cenário, todo mundo escreve no mesmo formato uma única vez, e um único leitor entende tudo, inclusive as fontes que adicionarmos no ano que vem. Quem escreve o conhecimento e as ferramentas que o leem não precisam mais se conhecer diretamente.

Para aprender Agentes de IA, uso de ferramentas em agentes e Engenharia de Contexto em profundidade — e construir um AI Coding Agent do zero — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## OKF = Open + Knowledge + Format

O nome faz exatamente o que diz, então vamos dividi-lo em partes.

> OKF = Open + Knowledge + Format

- **Open (Aberto)** significa que as regras são publicadas para todo mundo. Qualquer pessoa pode escrever esses arquivos e qualquer pessoa pode lê-los.
- **Knowledge (Conhecimento)** significa a parte que não é o dado em si. Não são as linhas da tabela, mas o que a tabela significa, por que ela existe, para que servem suas colunas e com o que devemos ter cuidado.
- **Format (Formato)** significa uma estrutura combinada para registrar isso, de modo que todos escrevam da mesma maneira.

Ou seja, o OKF é uma estrutura combinada e publicada abertamente para registrar o que sabemos.

Vamos deixar bem clara essa palavra do meio, porque é o ponto que muitas pessoas interpretam errado. O OKF não armazena nossos dados. Ele armazena o entendimento que envolve nossos dados.

Veja a diferença lado a lado:

```text
   OS DADOS vivem na tabela:

     order_id | amount | status    | country
     ---------+--------+-----------+--------
     1001     | 250    | complete  | IN
     1002     | 90     | cancelled | IN
     1003     | 410    | complete  | US
     ...      | ...    | ...       | ...       (um milhão de linhas a mais)

   O CONHECIMENTO vive no arquivo OKF:

     "Uma linha por pedido. Apenas pedidos concluídos contam como venda."
```

Aqui fica cristalino. A tabela guarda um milhão de linhas e nunca se explica sozinha. O arquivo OKF guarda uma frase curta, e essa frase é o que nos diz que a linha cancelada não deve ser contabilizada. O dado é o "o quê". O conhecimento é o significado.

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

## O que existe dentro de um bundle OKF?

Agora vamos abrir um deles. Uma coleção de arquivos OKF chama-se **bundle** (pacote), e um bundle é simplesmente uma pasta no computador.

Veja um exemplo real:

```text
   sales/
   ├── index.md
   ├── datasets/
   │   ├── index.md
   │   └── orders_db.md
   ├── tables/
   │   ├── index.md
   │   ├── orders.md
   │   └── customers.md
   └── metrics/
       ├── index.md
       └── weekly_active_users.md
```

Aqui vemos toda a ideia de relance. São pastas e arquivos, exatamente como as pastas do nosso próprio notebook. Nada além disso.

A regra é simples: **um arquivo por conceito.** A tabela `orders` ganha um arquivo. A tabela `customers` ganha o próprio arquivo. A métrica de usuários ativos semanais (`weekly_active_users`) também ganha o seu arquivo.

Todo arquivo termina em `.md`, o que significa que é um arquivo **Markdown**. Markdown é simplesmente texto puro com uma formatação bem leve, do tipo que já usamos em arquivos README. Podemos abri-lo em qualquer editor de texto.

Existe mais um detalhe inteligente aqui. A localização do arquivo é o nome do conceito. A tabela `orders` fica em `tables/orders.md`, então sua identidade é esse caminho. Ninguém precisa inventar um sistema separado de identificadores, porque a própria estrutura de pastas já fornece um.

**Nota:** os arquivos `index.md` são opcionais. Eles funcionam como a capa de cada pasta, oferecendo uma visão geral curta para que o leitor entenda o que há ali sem precisar abrir todos os arquivos. Também existe um `log.md` opcional, que mantém um histórico datado do que mudou.

## O frontmatter e o único campo obrigatório

Agora vamos olhar para dentro de um único arquivo. Cada arquivo tem duas partes.

A parte superior fica entre duas linhas de traços e chama-se **frontmatter**. Ela guarda os fatos rotulados sobre aquele conceito. É escrita em um estilo chamado YAML, que consiste simplesmente em `rótulo: valor` em cada linha.

A parte inferior é o corpo, escrito em Markdown comum, onde explicamos tudo em frases normais.

Vamos ver um arquivo inteiro de uma só vez, para que as duas partes fiquem bem claras:

```text
   tables/orders.md
   +----------------------------------------------------+
   |  ---                                               |
   |  type: BigQuery Table                              |   <- frontmatter
   |  title: Orders                                     |      (fatos rotulados,
   |  description: Uma linha por pedido ...             |       lidos por máquinas)
   |  ---                                               |
   |                                                    |
   |  # Orders                                          |   <- corpo
   |                                                    |      (frases simples,
   |  Esta tabela é carregada toda noite às 2h.         |       lidas por pessoas)
   |  Pedidos cancelados nunca contam como vendas.      |
   +----------------------------------------------------+
```

Aqui vemos as duas metades juntas. A metade superior guarda fatos curtos e rotulados, que uma máquina consegue ordenar e filtrar. A metade inferior guarda tudo o que uma pessoa diria em voz alta, o tipo de detalhe que nunca cabe em um rótulo. Ambas vivem no mesmo arquivo, então nunca se desencontram.

Agora vamos observar de perto o topo de um arquivo real:

```text
---
type: BigQuery Table
title: Orders
description: Uma linha por pedido. Apenas os concluídos contam como venda.
resource: https://console.cloud.google.com/bigquery?p=acme&d=sales&t=orders
tags: [sales, revenue]
timestamp: 2026-05-28T14:30:00Z
---
```

Aqui conseguimos ler cada linha sem precisar saber nada técnico.

- `type` diz que tipo de coisa é essa. Neste caso, uma tabela dentro do BigQuery, que é o serviço do Google para armazenar grandes volumes de dados.
- `title` é o nome legível para humanos.
- `description` é a explicação em uma linha. Repare em quanto essa única linha resolve: a primeira regra que nossa pessoa nova precisou caçar — de que apenas pedidos concluídos contam como vendas — já está respondida bem aqui.
- `resource` é o link para o recurso real, para que possamos acessá-lo diretamente.
- `tags` são rótulos para agrupamento, escritos como uma lista.
- `timestamp` registra quando aquela informação foi verificada pela última vez, em um formato padrão de data e hora.

Agora vem a parte que surpreende muita gente. **De todos esses campos, apenas `type` é obrigatório.** Todo o restante é opcional.

Por que um padrão pediria tão pouco? Porque um padrão que exige vinte campos é um padrão que ninguém preenche. Ao exigir quase nada, o OKF facilita começar com uma única linha e adicionar mais detalhes depois. Os outros campos são apenas os nomes combinados para quando quisermos usá-los, evitando que um time escreva `description` e outro escreva `desc`.

E os próprios tipos são deliberadamente flexíveis. `BigQuery Table` é apenas um exemplo. `Dataset`, `Metric`, `API`, `Runbook`, `Playbook` — todos esses são perfeitamente válidos. O OKF não impõe uma lista fechada para escolhermos.

## Links cruzados transformam arquivos em um grafo

Agora vamos aprender a parte que faz um bundle ser muito mais do que uma pilha de arquivos.

No mundo real, conceitos apontam uns para os outros. A tabela `orders` tem uma coluna que se refere a um cliente, e os clientes moram em outra tabela. Como registramos essa conexão?

Usamos um link Markdown comum, exatamente do mesmo tipo que escreveríamos em qualquer documento.

```text
| `customer_id` | STRING | FK para [customers](/tables/customers.md). |
```

Aqui vemos uma linha de uma tabela descritiva dentro do arquivo `orders.md`. Ela informa que existe uma coluna chamada `customer_id` e que ela guarda texto. Já `FK` é abreviação de *foreign key* (chave estrangeira), que simplesmente indica que o valor dessa coluna identifica uma linha presente em outra tabela. E note como essa conexão foi registrada: é um link clicável comum apontando para o outro arquivo.

Por que isso importa tanto? Porque, a partir do momento em que cada arquivo pode apontar para outros arquivos, o bundle inteiro deixa de ser uma lista plana e se transforma em um **grafo**, isto é, um conjunto de elementos ligados por conexões.

```text
   orders.md  ---- aponta para ---->  customers.md
       |
       +---------- aponta para ---->  orders_db.md
```

Veja o que isso entrega a um agente. Ele começa no arquivo `orders`, descobre que clientes importam e segue o link para ler sobre eles. Ele consegue caminhar pelo nosso conhecimento da mesma forma que navegamos por páginas conectadas, um passo de cada vez, aprendendo apenas o que precisa.

## Por que arquivos Markdown simples?

Agora surge a seguinte pergunta: por que escolheram algo tão simples quanto arquivos de texto, quando existem opções muito mais sofisticadas?

A simplicidade é justamente o objetivo. Veja o que ganhamos de graça por causa disso:

- **Humanos conseguem ler.** O mesmo arquivo que o agente lê é o arquivo que nós lemos. Não existe uma versão separada para pessoas, então as duas nunca ficam dessincronizadas.
- **Renderiza em qualquer lugar.** Coloque o bundle em um repositório de código e ele aparece como páginas formatadas e organizadas. Ferramentas de busca conseguem indexá-lo.
- **Viaja com facilidade.** Como é uma pasta, podemos compactá-la em ZIP, compartilhá-la ou copiá-la para outra máquina.
- **Versiona junto com nosso código.** Como são arquivos, podemos mantê-los ao lado do código e rastrear cada mudança ao longo do tempo, exatamente como fazemos com o software.
- **Não precisa instalar nada.** Nenhum programa para comprar, nenhum serviço para manter rodando, nenhuma biblioteca para adicionar ao projeto.

## Como um agente realmente utiliza o OKF

Agora vamos acompanhar uma solicitação real do início ao fim, para que tudo fique concreto.

Suponha que façamos ao nosso agente de IA o mesmo pedido que demos à pessoa nova no começo: "quantas vendas fizemos na semana passada?"

**Passo 1:** antes de tocar em qualquer dado, o agente olha para o bundle OKF. Ele lê `index.md` para ver o que existe.

**Passo 2:** ele vê uma pasta `tables` e abre `tables/orders.md`.

**Passo 3:** ele lê o frontmatter e aprende imediatamente a frase crucial: uma linha é um pedido, e apenas os pedidos **concluídos** contam como venda. Agora ele sabe que não pode somar pedidos cancelados ou ainda em andamento.

**Passo 4:** ele lê o corpo, vê a coluna `customer_id` e segue o link para `customers.md` se precisar.

**Passo 5:** ele usa o link em `resource` para encontrar onde a tabela real está hospedada.

**Passo 6:** somente agora ele executa a consulta real e entrega o número correto.

Podemos visualizar o fluxo inteiro assim:

```text
   nossa pergunta
        |
        v
   ler o bundle OKF PRIMEIRO              <-  este é o novo passo
        |
        v
   aprender a regra: "apenas concluídos"
        |
        v
   agora ir até a tabela real
        |
        v
   a resposta correta
```

Veja que apenas um passo foi adicionado, e ele foi colocado bem no início. Todo o restante permanece igual. Esse único passo é a diferença entre uma resposta confiável e um chute.

Note o ponto mais importante: o agente não ficou mais inteligente. Ele simplesmente parou de adivinhar. Todo o conhecimento de que ele precisava foi escrito uma vez, por alguém que sabia, em um arquivo que o agente consegue ler.

Dessa forma, podemos usar o OKF para resolver o problema de entregar nosso próprio contexto a um agente sem precisar ensiná-lo a operar nenhuma ferramenta proprietária.

**Fique atualizado:** assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## OKF, MCP e Agent Skills

Existem outros dois padrões abertos que costumam aparecer na mesma conversa, e ajuda muito enxergar como os três se diferenciam. Eles não competem entre si — cada um responde a uma pergunta diferente.

- **MCP** (Model Context Protocol) conecta um agente a ferramentas e dados externos. Ele responde: "o que o agente consegue alcançar?"
- **Agent Skills** são pastas de instruções que ensinam ao agente a nossa maneira de executar um trabalho. Elas respondem: "como o agente deve fazer isso?"
- **OKF** registra o que nossos dados e sistemas realmente significam. Ele responde: "o que é esta coisa?"

As Agent Skills já estão em uso hoje. Um agente de código aprende o modo de trabalhar do nosso time a partir de um arquivo Markdown simples guardado dentro do projeto, exatamente nesse formato. Temos um artigo detalhado sobre [como o Claude Code funciona](/blog/como-funciona-claude-code) que explica isso passo a passo.

Veja na tabela abaixo as diferenças entre os três padrões para decidir qual usar de acordo com cada caso:

| Ponto | OKF | Agent Skills | MCP |
| --- | --- | --- | --- |
| O que carrega | Conhecimento sobre nossos ativos | Know-how, nossos passos e formato | Alcance, uma conexão ativa |
| Pergunta que responde | O que é esta coisa? | Como isso deve ser feito? | O que o agente consegue alcançar? |
| Do que é feito | Uma pasta de arquivos Markdown | Uma pasta de arquivos Markdown | Um programa em execução |
| Precisa de algo rodando | Não | Não | Sim |
| Melhor para | Significado de dados, definições, contexto | Procedimentos, checklists, estilo | Bancos de dados, apps, ações em tempo real |

Eles resolvem problemas diferentes e, no trabalho real, se encaixam perfeitamente. O MCP conecta o agente ao nosso banco de dados, o OKF explica o que significam as tabelas naquele banco e uma Skill orienta como o nosso time quer que o relatório seja escrito.

**Nota:** podemos observar na tabela que o OKF e as Agent Skills são construídos praticamente da mesma maneira — como uma pasta de arquivos Markdown com frontmatter no topo.

Se quiser se aprofundar em Model Context Protocol (MCP), uso de ferramentas em agentes e Arquitetura de Agentes, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que acompanha o OKF hoje

Um padrão sozinho é apenas um documento. Então vamos ver o que realmente foi lançado junto com ele.

**Um agente de enriquecimento (enrichment agent).** Ele percorre os dados existentes de uma empresa e rascunha os arquivos OKF automaticamente. Isso importa mais do que parece, porque escrever centenas de arquivos manualmente costuma ser o motivo pelo qual iniciativas desse tipo morrem. Aqui, um primeiro rascunho é gerado para nós, e as pessoas entram para corrigi-lo e aprimorá-lo.

**Um visualizador (visualizer).** Ele transforma qualquer bundle em uma única página web mostrando o grafo de conceitos e seus links, permitindo explorar visualmente o nosso conhecimento em vez de navegar apenas por pastas.

## Resumo

Vamos recapitular rapidamente o que aprendemos.

- O conhecimento sobre nossos dados fica espalhado por catálogos, wikis, comentários no código e na cabeça das pessoas — e um agente de IA não pode ir perguntar a um colega.
- Cada ferramenta guarda esse conhecimento no seu próprio formato privado, dificultando o compartilhamento e a portabilidade.
- OKF é um padrão aberto para registrar esse conhecimento, publicado pela equipe Google Cloud Data Cloud em 13 de junho de 2026 na versão 0.1.
- Ele formaliza um hábito que equipes já praticavam — manter uma pasta de anotações para a IA, conhecida como LLM wiki — e define regras para que essas anotações possam ser compartilhadas.
- OKF = Open + Knowledge + Format. Ele registra o que nossos dados significam, e nunca os dados em si.
- Um bundle é uma pasta comum de arquivos Markdown, com um arquivo por conceito, onde o caminho do arquivo define a identidade do conceito.
- Cada arquivo tem um frontmatter YAML no topo, sendo `type` o único campo obrigatório, enquanto `title`, `description`, `resource`, `tags` e `timestamp` são os campos opcionais padronizados.
- Os arquivos se conectam por links Markdown comuns, transformando o bundle em um grafo pelo qual o agente consegue navegar.
- Ele é propositalmente simples, dispensando instalação de software, oferecendo a mesma leitura para pessoas e máquinas e permitindo versionamento junto com o código.
- O agente lê o bundle antes de executar o trabalho real, deixando de adivinhar o significado dos dados.
- O MCP entrega alcance, Agent Skills entregam *know-how* e o OKF entrega conhecimento. Os três trabalham juntos.

É isso que é o OKF: uma maneira simples e aberta de registrar o que sabemos, para que nossos agentes finalmente entendam nossos dados em vez de chutarem o que eles significam.

## Perguntas Frequentes

### Quem criou o OKF?

O OKF foi publicado pela equipe Google Cloud Data Cloud em 13 de junho de 2026, na versão 0.1. Trata-se de um padrão aberto, o que significa que suas regras são públicas para todos. Qualquer pessoa pode escrever arquivos OKF, e qualquer agente de IA ou ferramenta consegue lê-los sem integrações customizadas.

### O OKF armazena nossos dados?

Não. O OKF não armazena os dados em si. Ele armazena o entendimento ao redor dos dados, como o significado de uma tabela, a finalidade de suas colunas e as regras de atenção. As linhas permanecem na tabela, enquanto o arquivo OKF guarda o significado — por exemplo, quais pedidos contam como venda.

### OKF é a mesma coisa que uma LLM wiki?

Não exatamente. Uma LLM wiki é uma pasta de anotações que equipes mantinham especialmente para suas IAs lerem, mas cada equipe inventava a própria organização, impedindo que as notas fossem compartilhadas entre times ou ferramentas. O OKF adota esse hábito e define regras padronizadas para que as anotações de um time possam ser lidas pelo agente de outro time.

### O OKF serve apenas para descrever tabelas de banco de dados?

Não. Os tipos no OKF são propositalmente flexíveis e não há uma lista fixa para escolher. `Dataset`, `Metric`, `API`, `Runbook` ou `Playbook` são todos tipos válidos. Apenas o campo `type` é obrigatório, e todo o restante é opcional.

### O OKF substitui o MCP?

Não. OKF e MCP respondem a perguntas diferentes e trabalham juntos. O MCP conecta o agente a ferramentas e dados externos, como nosso banco de dados, fornecendo alcance. O OKF registra o que nossos dados e sistemas realmente significam, explicando ao agente o sentido das tabelas presentes naquele banco.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-is-okf-open-knowledge-format).
