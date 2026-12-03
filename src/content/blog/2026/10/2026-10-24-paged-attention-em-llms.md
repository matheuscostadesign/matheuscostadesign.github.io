---
title: "PagedAttention em LLMs: como eliminar desperdício de memória no KV Cache"
description: "PagedAttention divide a memória do KV Cache em pequenos blocos de tamanho fixo chamados páginas, eliminando desperdício e atendendo mais usuários."
slug: paged-attention-em-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/paged-attention-in-llms.webp
imageCaption: "Ilustração do PagedAttention dividindo o KV Cache em blocos de tamanho fixo com tabela de blocos para eliminar desperdício de VRAM."
comments: true
---

PagedAttention é uma técnica que gerencia a memória do KV Cache de forma mais eficiente, dividindo-a em pequenos blocos de tamanho fixo chamados páginas. Isso elimina o desperdício de memória e permite que LLMs atendam muito mais usuários ao mesmo tempo.

Neste artigo, vamos aprender sobre **PagedAttention**, uma técnica que resolve o problema de desperdício de memória do KV Cache, possibilitando que LLMs sirvam um número muito maior de usuários simultaneamente.

Vamos começar com uma rápida recapitulação do [KV Cache](/blog/kv-cache-em-llms), entender o problema de memória que ele cria, ver por meio de um exemplo como a alocação tradicional desperdiça espaço e, em seguida, percorrer passo a passo como o PagedAttention resolve esse problema pegando emprestada uma ideia de como os computadores gerenciam memória.

## Recapitulação rápida: KV Cache

Quando um LLM gera texto, ele prevê um token por vez. Um token é um pequeno pedaço de texto — pode ser uma palavra, parte de uma palavra ou até mesmo um único caractere.

A cada passo, o modelo calcula uma Key e um Value para o novo token e precisa das Keys e dos Values de todos os tokens anteriores.

Sem KV Cache, o modelo recalcularia a Key e o Value de cada token anterior em todos os passos, desperdiçando computação. O KV Cache resolve isso armazenando a Key e o Value de cada token logo após serem calculados, permitindo que sejam reutilizados nos passos seguintes.

O KV Cache torna a geração de texto muito mais rápida. Porém, ele traz um trade-off: consome memória para guardar todas essas Keys e esses Values.

Agora vamos entender o problema de memória que isso cria.

## O problema: desperdício de memória no KV Cache

Quando um usuário envia uma requisição para um LLM, o sistema precisa reservar memória para o KV Cache daquela requisição. Mas existe um grande desafio: **o sistema não sabe antecipadamente qual será o tamanho da resposta**.

Um usuário pode fazer uma pergunta simples que gera uma resposta de 20 tokens, ou uma pergunta complexa que gera uma resposta de 2.000 tokens. O sistema não tem como saber isso de antemão.

Na abordagem tradicional, o sistema reserva um único grande bloco de memória para cada requisição — com todos os slots posicionados lado a lado de forma contígua — grande o suficiente para suportar o comprimento máximo possível da resposta. Isso significa reservar memória para, digamos, 2.048 tokens, mesmo que a resposta real acabe tendo apenas 50 tokens.

Vamos entender isso com uma analogia.

### A analogia do hotel

Imagine um hotel onde os hóspedes fazem check-in, mas não sabem quantas noites vão ficar. Alguns ficarão 1 noite, enquanto outros ficarão 30 noites.

**Abordagem tradicional:** Quando um hóspede faz check-in, o hotel reserva 30 quartos em sequência no mesmo andar, por precaução, caso ele fique 30 noites. Mesmo que o hóspede fique apenas 2 noites, todos os 30 quartos permanecem reservados e não podem ser oferecidos a mais ninguém.

Agora imagine que 10 hóspedes façam check-in. O hotel reserva 30 × 10 = 300 quartos em sequência. Mas, se a maioria dos hóspedes ficar apenas poucas noites, centenas de quartos ficam vazios e desperdiçados.

É exatamente isso o que acontece com a memória do KV Cache na abordagem tradicional.

**O desperdício aparece de duas formas:**

1. **Desperdício interno (fragmentação interna):** A memória é reservada, mas nunca utilizada. Se uma requisição gera apenas 50 tokens, mas teve memória reservada para 2.048 tokens, o espaço restante para 1.998 tokens é desperdiçado.
2. **Desperdício externo (fragmentação externa):** Como a memória precisa ser alocada em um único bloco grande com todos os slots contíguos, pequenas lacunas de memória livre espalhadas pelo espaço não podem ser aproveitadas, mesmo que somadas fossem suficientes para atender uma nova requisição.

Esse desperdício de memória é um problema sério. Uma grande parcela da memória reservada nunca chega a ser usada de fato.

Como a memória é limitada, esse desperdício faz com que o sistema consiga atender menos usuários ao mesmo tempo. Se o sistema utilizasse a memória de maneira mais eficiente, poderia lidar com muito mais requisições simultaneamente.

É exatamente esse o problema que o PagedAttention resolve.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para essa jornada.

## O que é PagedAttention?

**PagedAttention** é uma técnica que gerencia a memória do KV Cache de forma mais eficiente dividindo-a em pequenos blocos de tamanho fixo chamados **páginas (pages)**. Essas páginas não precisam ficar lado a lado na memória.

O termo "Paged" vem de um conceito clássico de sistemas operacionais. Um sistema operacional gerencia a memória para todos os programas que rodam no computador.

Em vez de entregar a cada programa um único grande bloco de memória com todos os slots contíguos, o sistema operacional divide a memória em pequenas peças de tamanho fixo chamadas **páginas**. Cada programa recebe quantas páginas precisar, e essas páginas podem ficar espalhadas em qualquer lugar da memória. O sistema operacional rastreia onde cada página está usando uma **tabela de páginas (page table)**, uma lista simples que mapeia cada página de um programa para sua localização real na memória.

O PagedAttention aplica exatamente a mesma ideia ao KV Cache.

Vamos voltar à nossa analogia do hotel para entender como isso funciona.

### A analogia do hotel: abordagem paginada

**Abordagem paginada:** Em vez de reservar 30 quartos em sequência para cada hóspede, o hotel libera quartos **um de cada vez, conforme a necessidade**. Quando um hóspede faz check-in, ele recebe 1 quarto. Quando precisa de mais uma noite, recebe outro quarto onde houver disponibilidade — não precisa ser ao lado do primeiro quarto. O hotel mantém uma lista que registra quais quartos pertencem a cada hóspede.

Agora, se um hóspede fica apenas 2 noites, apenas 2 quartos são utilizados. Os quartos restantes ficam livres para outros hóspedes. Sem desperdício.

Se 10 hóspedes fazem check-in, cada um usa apenas os quartos de que realmente precisa. O hotel consegue atender muito mais hóspedes com a mesma quantidade de quartos.

É assim que o PagedAttention funciona com o KV Cache.

## Como o PagedAttention funciona

No PagedAttention, a memória do KV Cache é dividida em pequenos blocos de tamanho fixo. Cada bloco consegue armazenar a Key e o Value de um número fixo de tokens. Por exemplo, se o tamanho do bloco for 4, cada bloco armazena a Key e o Value de 4 tokens.

Vamos acompanhar um exemplo passo a passo.

Suponha que um usuário envie uma requisição e o modelo esteja gerando a resposta: **"I love teaching AI and Machine Learning at Outcome School"**.

### Sem PagedAttention (abordagem tradicional)

O sistema reserva antecipadamente um único bloco grande de memória para, digamos, 16 tokens:

```text
Memória: [__ __ __ __ __ __ __ __ __ __ __ __ __ __ __ __]
          Reservado para esta requisição (16 slots)
```

À medida que o modelo gera tokens, ele preenche os slots um por um:

```text
Memória: [I  love  teaching  AI  and  Machine  Learning  at  Outcome  School  __  __  __  __  __  __]
          Usados: 10 tokens                                                    Desperdiçados: 6 slots
```

Os 6 slots restantes foram reservados, mas nunca utilizados — memória desperdiçada.

### Com PagedAttention

O sistema aloca memória em pequenos blocos de 4 tokens cada, somente quando necessário:

**Passo 1:** O modelo começa a gerar. O sistema aloca o **Bloco 1** em qualquer espaço disponível na memória:

```text
Bloco 1: [I  love  teaching  AI]
```

**Passo 2:** O Bloco 1 encheu. O sistema aloca o **Bloco 2**. Ele não precisa ficar ao lado do Bloco 1:

```text
Bloco 1: [I  love  teaching  AI]
Bloco 2: [and  Machine  Learning  at]
```

**Passo 3:** O Bloco 2 encheu. O sistema aloca o **Bloco 3**:

```text
Bloco 1: [I  love  teaching  AI]
Bloco 2: [and  Machine  Learning  at]
Bloco 3: [Outcome  School  __  __]
```

Apenas 2 slots ficam ociosos no Bloco 3, em comparação com 6 na abordagem tradicional. E nenhuma memória foi reservada antecipadamente sem uso.

### A tabela de blocos (Block Table)

Mas se os blocos estão espalhados pela memória, como o modelo consegue encontrá-los?

O sistema acompanha quais blocos pertencem a cada requisição usando uma **tabela de blocos (block table)**, exatamente como um sistema operacional usa uma tabela de páginas.

```text
Tabela de Blocos da Requisição 1:
  Bloco 0 → Posição 5 na memória
  Bloco 1 → Posição 12 na memória
  Bloco 2 → Posição 3 na memória
```

Os blocos são numerados em ordem (0, 1, 2) e cada um aponta para sua posição real na memória. Quando o modelo precisa ler a Key e o Value de um token anterior, ele consulta a tabela de blocos para localizar o bloco correto.

É assim que o modelo consegue acessar a Key e o Value de qualquer token anterior, mesmo com os blocos espalhados pela memória.

Para aprender PagedAttention, KV Cache, vLLM e infraestrutura de inferência de ponta a ponta, conheça o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que o PagedAttention é tão eficaz

O PagedAttention resolve os dois tipos de desperdício de memória que discutimos antes:

1. **O desperdício interno é praticamente eliminado.** A memória é alocada apenas conforme necessário, bloco por bloco. O único espaço ocioso ocorre no último bloco, que nem sempre estará completamente cheio. No nosso exemplo, apenas 2 de 4 slots ficaram livres no último bloco, contra 6 de 16 na abordagem tradicional.
2. **O desperdício externo é eliminado.** Como os blocos não precisam ficar contíguos na memória, qualquer bloco livre em qualquer posição pode ser usado. Não existem mais lacunas inutilizáveis.

O resultado é que o PagedAttention aproveita a memória com muito mais eficiência. Isso significa que o sistema pode atender significativamente mais requisições ao mesmo tempo com a mesma quantidade de memória.

Vale notar que o PagedAttention não torna o KV Cache em si menor — ele apenas impede que a memória ao redor dele seja desperdiçada. Encolher o tamanho do cache em si é papel do [KV Cache Compression](https://outcomeschool.com/blog/kv-cache-compression).

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Compartilhamento de memória entre requisições

O PagedAttention também viabiliza uma otimização importante: **compartilhamento de memória (memory sharing)**.

Suponha que dois usuários façam a mesma pergunta. Os tokens de entrada (a pergunta) são idênticos nas duas requisições. Com o PagedAttention, ambas as requisições podem compartilhar os mesmos blocos para os tokens de entrada, já que a Key e o Value desses tokens serão idênticos.

Em vez de armazenar duas cópias, o sistema guarda apenas uma cópia e faz as tabelas de blocos das duas requisições apontarem para os mesmos blocos. Isso economiza ainda mais memória.

Isso é especialmente útil em cenários como:

- **Parallel sampling:** Às vezes queremos que o modelo gere várias respostas diferentes para a mesma pergunta, para escolhermos a melhor. Como a pergunta é igual para todas as respostas, os blocos de entrada podem ser compartilhados por todas elas.
- **[Beam search](/blog/greedy-decoding-vs-beam-search):** Às vezes o modelo explora múltiplos caminhos possíveis de continuação ao mesmo tempo para encontrar o melhor resultado. Novamente, a entrada compartilhada pode ser armazenada uma única vez e reutilizada em todas as sequências paralelas.

Nesses casos, o compartilhamento de memória reduz drasticamente a memória total necessária.

Essa ideia de compartilhar prefixos idênticos é levada ainda mais longe pelo [SGLang](/blog/como-funciona-sglang), que organiza textos compartilhados em uma árvore radix (*radix tree*) para identificar prefixos em comum com ainda mais precisão.

O PagedAttention é a ideia central por trás do vLLM, o popular motor de inferência de alto throughput. Temos um artigo detalhado sobre [vLLM](/blog/como-funciona-vllm) que explica como ele funciona. A mesma abordagem baseada em blocos também aparece no motor da NVIDIA com o nome de *paged KV cache*, e temos um artigo detalhado sobre [como o TensorRT-LLM funciona](/blog/como-funciona-tensorrt-llm) que aborda isso de ponta a ponta.

Agora você entende o que é PagedAttention e como ele pega emprestada a ideia de paginação dos sistemas operacionais para gerenciar a memória do KV Cache com eficiência, eliminar desperdícios e atender mais usuários ao mesmo tempo.

No próximo artigo, vamos aprender sobre **[Continuous Batching](/blog/continuous-batching-em-llms)**, que trabalha em conjunto com o PagedAttention para manter a GPU sempre ocupada, adicionando novas requisições ao lote no instante em que qualquer requisição anterior termina.

## Perguntas Frequentes

### O PagedAttention diminui o tamanho do KV Cache?

Não. O PagedAttention não diminui o tamanho do KV Cache em si. Ele apenas evita que a memória ao redor seja desperdiçada por fragmentação e pré-alocação excessiva. Reduzir o tamanho do cache propriamente dito é função das técnicas de KV Cache Compression.

### Por que o sistema não pode reservar exatamente a memória necessária para cada requisição?

Porque o sistema não sabe antecipadamente qual será o tamanho da resposta. Uma pergunta simples pode gerar uma resposta de 20 tokens, enquanto uma pergunta complexa pode gerar 2.000 tokens. Por isso, a abordagem tradicional reserva memória para o comprimento máximo possível, fazendo com que grande parte desse espaço fique sem uso.

### O PagedAttention elimina todo o desperdício de memória?

Quase todo. O desperdício externo é completamente eliminado, pois os blocos não precisam ficar contíguos e qualquer bloco livre pode ser utilizado. O desperdício interno é praticamente eliminado, já que a memória é alocada bloco por bloco. O único desperdício restante ocorre no último bloco, que nem sempre fica totalmente preenchido.

### PagedAttention é a mesma coisa que vLLM?

Não. PagedAttention é uma técnica, enquanto o vLLM é um popular motor de serving de alto throughput construído sobre ela. O PagedAttention é a ideia central do vLLM. A mesma ideia baseada em blocos também aparece no TensorRT-LLM da NVIDIA sob o nome de *paged KV cache*.

### Como o PagedAttention trabalha junto com o Continuous Batching?

O Continuous Batching atua em conjunto com o PagedAttention para manter a GPU ocupada. Ele insere novas requisições no lote no exato momento em que alguma requisição anterior termina. O PagedAttention abre espaço para essas requisições extras ao utilizar a memória com muito mais eficiência.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/paged-attention-in-llms).
