---
title: "Cache de Embeddings: como acelerar pipelines de RAG e economizar chamadas"
description: "Um Cache de Embeddings armazena embeddings já calculados para reutilizá-los no mesmo texto sem recalcular, economizando tempo e dinheiro."
slug: cache-de-embeddings-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-an-embedding-cache-work.webp
imageCaption: "Fluxo de funcionamento de um Cache de Embeddings reutilizando vetores já calculados para reduzir custos e latência em sistemas de IA."
comments: true
---

Um Cache de Embeddings (Embedding Cache) é um local onde armazenamos os embeddings que já calculamos, para que na próxima vez que precisarmos do embedding para o mesmo texto, possamos reutilizar o valor armazenado em vez de calculá-lo novamente.

Neste artigo, vamos aprender como funciona um Cache de Embeddings. Também veremos o que é um embedding, por que um Cache de Embeddings nos economiza muito dinheiro e tempo, como a chave de cache é construída e onde ele é utilizado em sistemas reais como RAG e busca semântica.

Vamos abordar os seguintes tópicos:

- O que é um embedding?
- Uma rápida revisão de como obtemos um embedding
- O que é um Cache de Embeddings?
- Por que precisamos de um Cache de Embeddings
- A ideia central por trás de um Cache de Embeddings
- A chave de cache: um hash do texto mais o modelo
- O fluxo da requisição: um hit e um miss
- Eviction: LRU e TTL
- Onde o cache vive: memória ou disco
- Os benefícios de um Cache de Embeddings
- Um Cache de Embeddings no mundo real

## O que é um embedding?

Antes de falarmos sobre um Cache de Embeddings, precisamos primeiro entender o que é [um embedding](/blog/o-que-sao-embeddings).

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Em palavras simples, um embedding é a forma como um computador transforma palavras em números, para que consiga entendê-las e compará-las.

Digamos que temos a frase "Eu amo cachorros." Um computador não entende palavras da forma como nós entendemos. Então, passamos essa frase por um modelo especial, e ele nos devolve uma longa lista de números, por exemplo `[0.12, -0.85, 0.33, ...]`. Essa lista de números é o embedding.

A mágica está no que esses números capturam. Dois trechos de texto que significam coisas semelhantes recebem embeddings próximos um do outro. Dois trechos de texto que significam coisas muito diferentes recebem embeddings distantes entre si. Assim, "Eu amo cachorros" e "Eu adoro filhotes" terão embeddings que ficam bem próximos, enquanto "Eu amo cachorros" e "A bolsa de valores despencou" terão embeddings que ficam bem distantes.

Podemos visualizar essa proximidade da seguinte maneira:

```text
   espaço de significado (perto significa semelhante, longe significa diferente)

      "Eu amo cachorros"  *
                           \
                            * "Eu adoro filhotes"   (próximos, significado semelhante)

                                             * "A bolsa de valores despencou"
                                               (distante, significado diferente)
```

Aqui, podemos ver que "Eu amo cachorros" e "Eu adoro filhotes" ficam próximos porque significam coisas parecidas, enquanto "A bolsa de valores despencou" fica bem longe porque significa algo completamente diferente. Quanto mais próximos dois embeddings estão, mais semelhante é o significado deles.

Isso é incrivelmente útil. Uma vez que o texto se torna números, o computador consegue medir o quão semelhantes são dois trechos de texto apenas verificando o quão próximos estão os seus números. Essa é a base dos sistemas de busca que entendem significado, e não apenas palavras exatas.

O motivo pelo qual significados semelhantes ficam próximos e significados diferentes ficam distantes está na forma como o modelo é treinado — há um artigo detalhado sobre [Contrastive Learning](https://outcomeschool.com/blog/contrastive-learning) que explica essa abordagem passo a passo.

Agora, há algo importante a observar. Para obter essa lista de números, precisamos enviar o texto para um modelo e pedir que ele calcule o embedding. Essa etapa não é gratuita. Voltaremos a esse ponto em breve, porque ele é o coração do Cache de Embeddings.

## Uma rápida revisão de como obtemos um embedding

Para entender o Cache de Embeddings, precisamos compreender uma coisa sobre como obtemos um embedding.

Nós não calculamos embeddings manualmente. Usamos um **[modelo de embedding](/blog/modelo-de-embedding-como-funciona)**. Um modelo de embedding é um modelo especial cujo único trabalho é receber texto e retornar seu embedding, aquela lista de números sobre a qual acabamos de falar.

Portanto, o fluxo é simples. Enviamos um texto para o modelo de embedding e ele nos devolve o embedding.

Podemos visualizar isso da seguinte forma:

```text
   "Eu amo cachorros"  -->  [ Modelo de Embedding ]  -->  [0.12, -0.85, 0.33, ...]
         (texto)                (faz o trabalho)               (o embedding)
```

Aqui, podemos ver que o texto entra pela esquerda, o modelo de embedding faz o trabalho no meio e a lista de números sai pela direita.

Agora, este é o ponto-chave para lembrar.

**Pedir ao modelo de embedding para calcular um embedding custa dinheiro real e tempo real.**

A maioria dos modelos de embedding roda em um servidor, e normalmente pagamos com base na quantidade de texto que enviamos. Mesmo que executemos o modelo em nossa própria máquina, calcular um embedding consome poder computacional real e leva tempo real. Portanto, cada embedding que calculamos tem um custo, tanto em dinheiro quanto em atraso.

Logo, se pedirmos ao modelo para calcular o embedding do mesmo texto muitas vezes, pagamos pelo mesmo trabalho repetidamente. Isso é desperdício.

Essa era a base de que precisávamos. Agora estamos prontos para entender o problema.

Para aprender como embeddings funcionam e como impulsionam sistemas modernos de IA, o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School aborda Embeddings desde os fundamentos.

## O que é um Cache de Embeddings?

Agora que sabemos como obtemos um embedding, vamos entender o Cache de Embeddings.

**Um Cache de Embeddings é um local onde armazenamos embeddings que já calculamos, para que na próxima vez que precisarmos do embedding para o mesmo texto, busquemos o valor armazenado em vez de calculá-lo novamente.**

Em palavras simples, um Cache de Embeddings significa: calcule o embedding uma vez e reutilize-o depois.

A palavra "cache" significa simplesmente um lugar onde guardamos algo para poder recuperá-lo rapidamente depois, em vez de produzi-lo do zero novamente.

Vamos conectar isso ao que acabamos de aprender. Calcular um embedding custa dinheiro e tempo. Então, na primeira vez em que calculamos o embedding de um trecho de texto, nós o salvamos no cache. Na próxima vez que precisarmos do embedding exatamente desse mesmo texto, não chamamos o modelo de embedding de forma alguma. Apenas consultamos o cache e retornamos a lista de números salva.

Assim, um Cache de Embeddings serve para nunca pagarmos para calcular o embedding do mesmo texto duas vezes.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School foi estruturado para levar você até lá.

Agora, a pergunta é: por que realmente precisamos disso? Vamos ver.

## Por que precisamos de um Cache de Embeddings

O mesmo texto aparece repetidamente, com muito mais frequência do que imaginaríamos. Vamos entender isso com duas situações comuns.

A primeira situação é a **reingestão (re-ingestion)**. Ingestão significa o processo de pegar nossos documentos, [dividi-los em partes menores](/blog/estrategias-de-chunking-para-rag) e calcular um embedding para cada parte, para que possamos buscá-las depois. Agora, suponha que atualizamos um parágrafo em um documento grande e executamos a ingestão novamente. A maior parte do documento não mudou nada. Mas, se não tivermos cuidado, recalculamos o embedding de absolutamente todas as partes, mesmo daquelas que estão exatamente iguais a antes. Pagamos tudo de novo por um trabalho que já havíamos feito.

Podemos visualizar essa reingestão como abaixo:

```text
   documento dividido em partes e reingerido após editar uma parte

   parte 1   inalterada  -->  reutilizar do cache  (grátis)
   parte 2   inalterada  -->  reutilizar do cache  (grátis)
   parte 3   EDITADA     -->  calcular novamente   (paga uma vez)
   parte 4   inalterada  -->  reutilizar do cache  (grátis)
   parte 5   inalterada  -->  reutilizar do cache  (grátis)
```

Aqui, podemos ver que apenas a parte 3 mudou, então somente a parte 3 precisa de um novo embedding. Com um cache, as quatro partes inalteradas são reutilizadas gratuitamente. Sem um cache, recalcularíamos todas as cinco, pagando por um trabalho já realizado.

A segunda situação são as **consultas repetidas (repeated queries)**. Imagine que temos um sistema de busca usado por milhares de pessoas. Muitas pessoas pesquisam pelas mesmas coisas populares. Centenas de usuários digitam a mesma consulta, como "política de devolução" ou "redefinir minha senha". A cada vez, precisamos do embedding dessa consulta para fazer a busca. Sem um cache, calculamos o embedding para "política de devolução" centenas de vezes, mesmo sendo exatamente o mesmo texto todas as vezes.

Vamos colocar alguns números nisso para facilitar o entendimento. Suponha que:

- Uma consulta popular é pesquisada 1.000 vezes em um dia.
- Sem um cache, calculamos seu embedding 1.000 vezes.
- Com um cache, calculamos uma vez e reutilizamos 999 vezes.

São 999 chamadas economizadas para apenas uma consulta popular.

Isso gera dois problemas reais quando não temos cache:

- **É caro.** Pagamos por cada embedding que calculamos. Recalcular o mesmo embedding repetidas vezes significa pagar pelo mesmo trabalho várias vezes.
- **É lento.** Chamar o modelo de embedding adiciona atraso. Se o modelo roda em um servidor, ainda esperamos pela rede. Fazer isso para textos que já processamos adiciona atraso sem nenhum motivo.

É aí que o Cache de Embeddings entra em cena para resolver o problema.

## A ideia central por trás de um Cache de Embeddings

Vamos entender a ideia central passo a passo.

Aprendemos que calcular um embedding é a parte custosa. O Cache de Embeddings adota uma medida simples, porém poderosa.

**A ideia é armazenar cada embedding que calculamos, pareado com o texto de origem. Antes de calcular um novo embedding, verificamos primeiro o cache. Se o embedding daquele texto já estiver lá, nós o reutilizamos e pulamos o cálculo custoso.**

Vamos percorrer isso com o nosso exemplo.

**Passo 1:** Um usuário pesquisa por "política de devolução". Verificamos o cache. O embedding ainda não está lá, porque esta é a primeira vez. Então, chamamos o modelo de embedding, obtemos o embedding e o salvamos no cache. Em seguida, usamos esse valor na busca.

**Passo 2:** Outro usuário pesquisa por "política de devolução" mais tarde no mesmo dia. Verificamos o cache. Desta vez, o embedding já está lá, porque o salvamos no Passo 1. Portanto, pulamos completamente o modelo de embedding e usamos diretamente o embedding salvo.

Assim, a segunda busca não pagou nenhum custo para calcular o embedding. Ela simplesmente leu o valor salvo.

Vejamos um diagrama simples para deixar isso bem claro:

```text
SEM um cache de embeddings (todas as vezes):

   "política de devolução"  -->  chama o modelo  -->  calcula embedding  (lento, caro, repetido)

COM um cache de embeddings (após a primeira vez):

   "política de devolução"  -->  encontrado no cache  -->  retorna embedding salvo  (rápido, barato)
                                 pula o modelo
```

O problema está resolvido. Agora calculamos o embedding de um trecho de texto apenas uma vez. Assim, para nossa consulta popular pesquisada 1.000 vezes, pagamos por um único cálculo e o reutilizamos nas outras 999 vezes.

## A chave de cache: um hash do texto mais o modelo

Agora, há um detalhe muito importante que precisamos entender, porque é ele que torna o cache confiável.

Para armazenar e encontrar algo em um cache, precisamos de uma **chave (key)**. Uma chave é um rótulo que associamos a um item armazenado, para que possamos encontrá-lo novamente depois. Pense nela como o nome escrito em uma pasta dentro de um arquivo de escritório. Precisamos do nome certo para puxar a pasta certa.

Então, a pergunta é: o que devemos usar como chave para um embedding?

A resposta mais simples seria usar o próprio texto. Mas existem dois problemas em usar o texto bruto diretamente. Primeiro, o texto pode ser muito longo, como um parágrafo inteiro, o que gera uma chave desajeitada. Segundo, e muito mais importante, o mesmo texto pode ser enviado para diferentes modelos de embedding, e cada modelo produz um embedding diferente para o mesmo texto.

Vamos entender isso com clareza. Suponha que temos dois modelos de embedding, um mais antigo e um mais novo. Enviamos "política de devolução" para ambos. Eles retornam listas de números diferentes, porque são modelos diferentes. A mesma coisa acontece se simplesmente atualizarmos um modelo para uma nova versão, pois uma nova versão também produz números diferentes. Se a nossa chave fosse apenas o texto "política de devolução", então ambos os modelos tentariam usar o mesmo espaço no cache. O modelo mais novo leria o embedding do modelo mais antigo e obteria os números errados. Isso é chamado de **colisão (collision)**, que significa duas coisas diferentes caírem acidentalmente na mesma chave.

Portanto, esta é a regra que devemos seguir.

**A chave de cache é construída a partir do texto mais o nome e a versão do modelo. Dessa forma, modelos diferentes nunca colidem.**

Para transformar isso em uma chave curta e organizada, usamos um **hash**. Um hash é uma função que recebe qualquer entrada, não importa o quão longa seja, e a transforma em uma string curta de caracteres com tamanho fixo. A mesma entrada sempre produz o mesmo hash, e até mesmo uma mudança minúscula na entrada produz um hash completamente diferente. Logo, um hash é a maneira perfeita de criar uma chave compacta e única a partir de um trecho longo de texto.

Podemos visualizar a chave como abaixo:

```text
   texto:  "política de devolução"
   modelo: "text-embedding-v3"
                   |
                   v
           combinar os dois
                   |
                   v
            aplicar um hash
                   |
                   v
   chave: "a3f9c1...b27"   (curta, única, específica do modelo)
```

Aqui, podemos ver que pegamos o texto e o nome do modelo juntos e então os passamos por um hash para obter uma chave curta e única. Como o nome do modelo faz parte da chave, o modelo antigo e o modelo novo recebem chaves diferentes para o mesmo texto, portanto nunca leem os embeddings um do outro.

É assim que o cache permanece correto mesmo quando utilizamos mais de um modelo de embedding.

## O fluxo da requisição: um hit e um miss

Agora, vamos juntar tudo e acompanhar exatamente o que acontece em uma única requisição.

Antes disso, precisamos aprender dois termos simples.

**Um cache hit significa que o embedding que estamos procurando já está no cache.** Nós o encontramos, então o reutilizamos.

**Um cache miss significa que o embedding ainda não está no cache.** Não o encontramos, então precisamos calculá-lo.

Vejamos o fluxo completo abaixo:

```text
   requisição: precisa do embedding para algum texto
                   |
                   v
       hash do texto + nome do modelo  -->  obtém a chave
                   |
                   v
          a chave está no cache?
             |              |
            SIM            NÃO
        (cache HIT)    (cache MISS)
             |              |
             v              v
     retorna o embedding   chama o modelo de embedding
           salvo                 e calcula
                                    |
                                    v
                            armazena no cache
                              sob essa chave
                                    |
                                    v
                            retorna o embedding
```

Aqui, podemos ver a jornada completa. Primeiro, pegamos o texto e o nome do modelo e aplicamos o hash para obter a chave. Depois, verificamos se essa chave já está no cache. Se for um hit, retornamos o embedding salvo imediatamente e terminamos, sem precisar chamar o modelo. Se for um miss, chamamos o modelo de embedding, calculamos o embedding, armazenamos no cache sob aquela chave e então o retornamos.

Observe a parte brilhante. Após um miss, armazenamos o resultado. Assim, na próxima vez em que o mesmo texto chegar, ele se torna um hit. A primeira requisição paga o custo, e todas as requisições seguintes para o mesmo texto são rápidas e gratuitas.

O problema está resolvido. Cada trecho de texto é calculado no máximo uma vez.

## Eviction: LRU e TTL

Agora, a próxima pergunta é: o cache continua crescendo para sempre? A resposta é não. Um cache tem espaço limitado, e não podemos armazenar tudo indefinidamente. Portanto, em algum momento, precisamos remover itens antigos para abrir espaço para novos. Essa remoção de itens é chamada de **eviction** (despejo).

Em palavras simples, eviction é o cache descartando alguns itens antigos armazenados para não ficar sem espaço.

Existem duas formas comuns de decidir o que remover. Vamos entender ambas.

A primeira forma é **LRU**, que significa **Least Recently Used** (Menos Recentemente Usado). A ideia é simples. Quando o cache está cheio e precisamos de espaço, removemos o item que não é usado há mais tempo. O raciocínio é que, se não precisamos de um embedding por um longo período, provavelmente não precisaremos dele tão cedo, então ele é o candidato mais seguro para remoção.

Vamos entender o LRU com um pequeno exemplo abaixo:

```text
   O cache está cheio. Precisamos adicionar um novo item.

   item A  -->  usado pela última vez há 1 minuto
   item B  -->  usado pela última vez há 2 minutos
   item C  -->  usado pela última vez há 30 minutos   <-- menos usado recentemente, remover este
```

Aqui, podemos ver que o item C é o que está há mais tempo sem ser usado, então o LRU escolhe esse item para eviction. Removemos o item C e usamos o espaço liberado para o novo item.

A segunda forma é **TTL**, que significa **Time to Live** (Tempo de Vida). O TTL define por quanto tempo um item tem permissão para permanecer no cache antes de expirar e ser removido, independentemente de qualquer outra coisa. Por exemplo, se definirmos um TTL de uma hora, cada embedding armazenado é removido uma hora após ter sido salvo.

O TTL é útil quando nosso texto ou nosso modelo pode mudar ao longo do tempo e não queremos manter embeddings antigos para sempre. A palavra "obsoleto" (*stale*) significa simplesmente antigo e não mais atualizado. Já o LRU é útil quando temos espaço limitado e queremos manter os itens que usamos com mais frequência.

**Nota:** Podemos até usar os dois juntos. Mantemos os itens populares com LRU e ainda permitimos que tudo expire após o TTL, para que nada fique obsoleto para sempre. Escolhemos a estratégia de eviction de acordo com o nosso caso de uso.

Assim, o eviction impede que nosso cache cresça fora de controle, mantendo os itens úteis por perto.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Onde o cache vive: memória ou disco

Agora, vamos entender onde esse cache realmente vive. Existem duas escolhas comuns, e cada uma atende a uma necessidade diferente.

A primeira escolha é **em memória (in-memory)**, frequentemente usando uma ferramenta chamada **Redis**. Em memória significa que o cache vive na memória RAM do computador, que é o espaço de trabalho rápido da máquina. O Redis é uma ferramenta popular que armazena dados em memória e os devolve com extrema rapidez. Consultar um embedding em um cache em memória é muito rápido, muitas vezes levando uma pequena fração de segundo. Isso é excelente para consultas repetidas em um sistema em produção, onde velocidade é o que mais importa.

A segunda escolha é **em disco (on disk)**. Em disco significa que o cache vive em arquivos no disco rígido. O disco é mais lento que a memória, mas pode armazenar muito mais dados, e os dados permanecem lá mesmo se o programa for reiniciado. Isso é ótimo para ingestão, onde podemos calcular embeddings para milhões de partes de documentos e queremos mantê-los disponíveis por muito tempo, inclusive entre reinicializações.

Podemos comparar os dois da seguinte forma:

```text
   EM MEMÓRIA (como Redis)       EM DISCO
   -----------------------       ---------------------------------
   buscas muito rápidas          buscas mais lentas
   espaço limitado               espaço amplo
   perdido ao reiniciar          mantido entre reinicializações
   bom para consultas ao vivo    bom para grandes jobs de ingestão
```

Aqui, podemos ver que o cache em memória é rápido, porém limitado e temporário, enquanto o cache em disco é mais lento, porém espaçoso e duradouro. Muitos sistemas reais usam ambos juntos: um cache rápido em memória na frente e um cache maior em disco atrás dele.

Portanto, escolhemos onde o cache vive com base no nosso caso de uso.

Manter um sistema de IA rápido e econômico em escala — tomando decisões como onde um cache vive e como o servimos — é exatamente do que trata a Engenharia de Inferência de LLMs (*LLM Inference Engineering*), tema coberto de ponta a ponta no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Os benefícios de um Cache de Embeddings

Vamos reunir rapidamente os benefícios, porque eles são a razão pela qual utilizamos essa técnica.

- **Menor custo.** Pagamos para calcular um embedding apenas na primeira vez para qualquer texto dado. Toda repetição é servida a partir do cache gratuitamente. Para consultas populares e para a reingestão de documentos praticamente inalterados, isso economiza uma enorme quantidade de dinheiro.
- **Menor latência.** Latência significa o atraso antes de obtermos um resultado. Ler do cache é muito mais rápido do que chamar o modelo de embedding. Isso importa ainda mais quando o modelo roda em um servidor, pois também eliminamos a espera pela rede. Assim, nosso sistema parece mais rápido.

Em palavras simples, um Cache de Embeddings torna nossa aplicação mais barata e mais rápida ao mesmo tempo, sem alterar a qualidade dos resultados. Os embeddings são exatamente os mesmos números que teríamos calculado. Nós apenas evitamos calculá-los mais de uma vez.

Essa é a beleza de um Cache de Embeddings.

## Um Cache de Embeddings no mundo real

Agora, vamos ver onde um Cache de Embeddings é usado em sistemas reais.

O primeiro lugar é em **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**. RAG significa *Retrieval-Augmented Generation* (Geração Aumentada por Recuperação). Em palavras simples, é um sistema em que primeiro buscamos alguns documentos relevantes e depois os enviamos para um Large Language Model junto com a pergunta do usuário. O RAG depende de embeddings em dois momentos. Durante a ingestão, calculamos um embedding para cada parte de cada documento. Durante uma consulta, calculamos um embedding para a pergunta do usuário a fim de encontrar as partes correspondentes. Um Cache de Embeddings ajuda nos dois momentos: ele salva os embeddings das partes de documentos para que a reingestão não recalcule as partes inalteradas, e salva os embeddings de consultas populares para que não precisemos recalculá-los para cada usuário.

O segundo lugar é na **[busca semântica](/blog/busca-semantica-como-funciona)**. Busca semântica significa buscar pelo significado em vez de palavras exatas. A palavra "semântica" significa simplesmente relacionada ao significado. Na busca semântica, transformamos tanto os documentos quanto a consulta do usuário em embeddings e depois encontramos os documentos cujos embeddings estão mais próximos do embedding da consulta. Encontrar esses embeddings mais próximos rapidamente em meio a milhões de documentos é exatamente o que a [busca Approximate Nearest Neighbor (ANN)](/blog/busca-ann-approximate-nearest-neighbor) faz. Assim como no RAG, os mesmos documentos e as mesmas consultas populares aparecem repetidas vezes. Portanto, um Cache de Embeddings reduz tanto o custo quanto o atraso aqui também.

Assim, em qualquer lugar onde continuamos calculando embeddings para o mesmo texto — seja durante a ingestão de documentos ou em consultas repetidas e populares — um Cache de Embeddings nos ajuda muito.

Os mesmos embeddings também alimentam o [cache semântico](/blog/cache-semantico-semantic-caching), no qual reutilizamos uma resposta anterior sempre que uma nova pergunta significa a mesma coisa que uma pergunta antiga, permitindo pular uma nova chamada ao modelo.

É assim que funciona um Cache de Embeddings. Calculamos o embedding de um trecho de texto uma única vez, armazenamos sob uma chave construída a partir de um hash do texto mais o nome e a versão do modelo e o reutilizamos em todas as requisições seguintes para o mesmo texto, enquanto o eviction com LRU ou TTL impede que o cache cresça para sempre, entregando resultados mais baratos e mais rápidos.

## Perguntas Frequentes

### Um Cache de Embeddings altera a qualidade dos resultados de busca?

Não. Um Cache de Embeddings não altera a qualidade dos resultados. Os embeddings em cache são exatamente os mesmos números que teríamos obtido chamando o modelo novamente. Nós apenas evitamos calculá-los mais de uma vez, o que torna a aplicação mais barata e mais rápida ao mesmo tempo.

### Qual é a diferença entre um Cache de Embeddings e um Cache Semântico?

Um Cache de Embeddings reutiliza o embedding para exatamente o mesmo texto, permitindo pular a chamada ao modelo de embedding. Já o Cache Semântico reutiliza uma resposta anterior sempre que uma nova pergunta significa a mesma coisa que uma antiga, permitindo pular a chamada ao modelo que gera a resposta. Ambos dependem de embeddings, mas economizam trabalhos diferentes.

### Um texto semelhante, porém não idêntico, acerta o Cache de Embeddings?

Não. A chave de cache é um hash do texto mais o nome e a versão do modelo. A mesma entrada sempre produz o mesmo hash, mas até mesmo uma alteração minúscula na entrada gera um hash completamente diferente. Portanto, apenas exatamente o mesmo texto enviado ao mesmo modelo resulta em um cache hit.

### O que acontece com os embeddings em cache quando atualizamos o modelo de embedding?

A nova versão do modelo recebe suas próprias chaves, portanto nunca lê os embeddings do modelo antigo. É por isso que o nome e a versão do modelo fazem parte da chave de cache. Sem eles, o novo modelo poderia ler os embeddings antigos e obter os números errados. Um TTL também ajuda nesse cenário, pois embeddings antigos expiram em vez de ficarem obsoletos para sempre.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-an-embedding-cache-work).
