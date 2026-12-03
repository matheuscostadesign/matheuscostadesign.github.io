---
title: "Mixture of Experts (MoE): o que é e como funciona essa arquitetura de IA"
description: "Mixture of Experts (MoE) usa várias redes especialistas menores e um roteador que ativa apenas algumas por entrada, tornando grandes modelos rápidos e baratos."
slug: mixture-of-experts-moe-ia
author: Matheus Costa
categories: "Modelos de IA"
image: /assets/images/posts/2026/12/fde/mixture-of-experts.webp
imageCaption: "Diagrama da arquitetura Mixture of Experts (MoE) mostrando o roteador ativando redes especialistas selecionadas por token."
comments: true
---

Mixture of Experts (MoE) é uma arquitetura de rede neural que possui diversas redes menores chamadas especialistas (*experts*) e um roteador (*router*) que ativa apenas algumas delas para cada entrada. Isso torna modelos de grande porte mais rápidos e mais baratos de executar.

Neste artigo, vamos aprender sobre a arquitetura Mixture of Experts (MoE) — entendendo o que são os especialistas, como o roteador os escolhe, por que o MoE torna modelos grandes mais rápidos e econômicos, e por que ele impulsiona muitos dos Large Language Models (LLMs) mais poderosos da atualidade.

Quando ouvimos "Mixture of Experts", parece algo complexo. Mas não se preocupe. Se dividirmos a arquitetura em suas partes individuais, cada peça é simples. Nosso objetivo é explicar essa arquitetura com tanta clareza que, ao final, você conseguirá explicar como o Mixture of Experts funciona para qualquer pessoa.

Vamos abordar os seguintes tópicos:

- Por que o Mixture of Experts foi necessário
- O que realmente significa um "especialista"
- O roteador e como ele seleciona os especialistas
- Onde o MoE fica posicionado dentro de um Transformer
- Ativação esparsa (*sparse activation*) e por que ela economiza computação
- Balanceamento de carga (*load balancing*) entre os especialistas
- Vantagens e desafios do MoE
- Por que o MoE impulsiona muitos LLMs modernos

## A Visão Geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

Um modelo **Mixture of Experts** é um tipo especial de rede neural em que, em vez de usar uma única rede gigante para todas as entradas, o modelo possui **muitas redes menores chamadas especialistas** e ativa apenas **algumas delas** para cada entrada. Um pequeno componente chamado **roteador** decide quais especialistas usar para cada entrada.

Em palavras simples: **Mixture of Experts = Muitas pequenas redes especialistas + Um roteador que escolhe quais usar.**

Pense nisso como um hospital. Um hospital não tem um único médico que atende todos os pacientes. Ele conta com vários especialistas — um cardiologista, um dermatologista, um neurologista, e assim por diante. Quando um paciente entra, a recepção (o roteador) o encaminha para o especialista certo (o *expert*). O paciente não precisa passar por todos os médicos do hospital. Ele se consulta apenas com aqueles que são relevantes para o seu problema.

É exatamente assim que o Mixture of Experts funciona dentro de um LLM.

## Por Que o Mixture of Experts Foi Necessário?

Antes do MoE, os grandes modelos de linguagem eram **densos** (*dense*). Denso significa que cada token utiliza absolutamente todos os parâmetros do modelo. Se um modelo possui 100 bilhões de parâmetros, cada token usa todos os 100 bilhões de parâmetros durante a inferência.

Isso trazia dois grandes problemas:

**Problema 1: Custo computacional.** [À medida que os modelos cresciam para ficarem mais inteligentes](/blog/evolucao-arquitetura-llm), o custo de computação crescia junto com eles. Um modelo maior significava inferência mais lenta e contas de GPU mais altas para cada token processado.

**Problema 2: Capacidade desperdiçada.** Nem toda entrada precisa de todas as partes do modelo. Entradas diferentes se beneficiam de sub-redes diferentes, mas em um modelo denso toda entrada é forçada a passar por todos os parâmetros, precisando deles ou não.

É aí que o **Mixture of Experts** entra em cena para resolver o problema. Ele nos permite construir um modelo com um número total gigantesco de parâmetros usando apenas uma pequena fração deles para cada entrada. Obtemos os benefícios de um modelo massivo sem pagar o custo computacional completo.

## O Que É um Especialista?

Um **especialista** (*expert*) é simplesmente uma pequena rede neural. Na maioria dos LLMs modernos, cada especialista é uma pequena **[rede feed-forward](https://outcomeschool.com/blog/feed-forward-networks-in-llms)** — exatamente o mesmo tipo de rede feed-forward que já conhecemos da [arquitetura Transformer](/blog/arquitetura-transformer-como-funciona).

Uma camada Transformer em um modelo MoE pode ter **8 especialistas**, **64 especialistas** ou até **128 especialistas** posicionados lado a lado. Cada especialista é uma rede feed-forward completa e independente.

**Nota:** A palavra "especialista" pode enganar. Um especialista não é treinado especificamente em matemática ou física. O próprio modelo aprende sozinho quais especialistas devem lidar com quais tipos de entradas durante o treinamento. Na prática, os especialistas costumam se especializar em padrões de baixo nível, como pontuação, classes de palavras ou formatos de tokens, e não em tópicos de alto nível. Não existe rotulagem manual.

## O Roteador

Agora que temos vários especialistas posicionados lado a lado, a próxima pergunta é: **como o modelo decide qual especialista usar para cada entrada?**

É aqui que entra o **roteador** (*router*). O roteador é uma rede neural minúscula que analisa cada token de entrada e decide quais especialistas devem processá-lo. Na prática, o roteador geralmente é apenas uma **camada linear seguida de uma função softmax**, e não uma rede profunda.

O roteador funciona em três passos simples.

Primeiro, o roteador examina o token de entrada e produz uma pontuação (*score*) para cada especialista. Se houver 8 especialistas, o roteador produz 8 pontuações. A matemática por trás disso é simples: **Router(x) = Softmax(x * W_router)**, onde `x` é o token de entrada e `W_router` é a matriz de pesos aprendida do roteador. O [**softmax**](/blog/funcao-softmax-machine-learning) é apenas uma função que transforma pontuações brutas em probabilidades cuja soma é igual a 1.

Em seguida, o roteador escolhe os **`top-k` especialistas** com as maiores pontuações. Na maioria dos modelos MoE, **`k` = 2**, o que significa que apenas os `top-2` especialistas são selecionados para cada token. Alguns modelos, como o **Switch Transformer**, usam `k = 1`.

Por fim, o token é enviado apenas para esses `top-k` especialistas. Os demais especialistas são completamente ignorados para esse token.

Veja uma representação visual simples do roteador escolhendo os especialistas. Suponha que, neste exemplo, o roteador selecione **E3** e **E5**:

```text
                          Token
                            |
                         Roteador
                            |
         +------+------+----+----+------+------+
         |      |      |         |      |      |
         v      v      v         v      v      v
        E1     E2   [ E3 ]      E4   [ E5 ]   ... E8
                      |                |
                      v                v
                    Out_3            Out_5
                       \             /
                        \           /
                         \         /
                       Soma Ponderada
                        (Combinada)
                             |
                             v
                           Saída
```

Apenas os especialistas selecionados são executados. O restante permanece ocioso para este token. É assim que o MoE funciona em sua essência.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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
- Engenheiro de Machine Learning (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Onde o MoE Fica Posicionado Dentro de um Transformer?

Antes de avançarmos, vamos relembrar rapidamente a estrutura de uma camada [Transformer](/blog/arquitetura-transformer-como-funciona). Cada camada Transformer possui duas subcamadas principais:

- Uma subcamada de **[atenção multi-cabeça (multi-head attention)](https://outcomeschool.com/blog/multi-head-attention-in-transformers)**
- Uma subcamada **feed-forward**

Em um Transformer normal (denso), a subcamada feed-forward é uma única rede grande pela qual todos os tokens passam.

Em um Transformer MoE, **a subcamada feed-forward é substituída por um Mixture of Experts**. A subcamada de multi-head attention permanece a mesma. Apenas a parte feed-forward é substituída.

Veja uma representação visual simples:

```text
       Entrada na Camada Transformer
                  |
                  v
       Multi-Head Attention
                  |
                  v
               Roteador              (escolhe top-k especialistas)
                  |
       +----+----+----+----+----+----+----+
       |    |    |    |    |    |    |    |
       v    v    v    v    v    v    v    v
       E1   E2 [E3]   E4 [E5]   E6   E7   E8     (apenas top-k rodam)
                  |
                  v
                Saída
```

Portanto, o MoE não substitui o Transformer inteiro. Ele substitui apenas a subcamada feed-forward dentro de cada camada Transformer. Todo o resto permanece igual.

**Nota:** Nem toda camada precisa ser uma camada MoE. Alguns modelos MoE alternam entre camadas densas e camadas MoE. Essa é uma escolha de projeto arquitetural.

Para aprender sobre Mixture of Experts, Arquitetura Transformer e Multi-Head Attention, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Ativação Esparsa (Sparse Activation)

É aqui que o MoE se torna poderoso. Como apenas alguns especialistas são executados para cada token, dizemos que o modelo possui **ativação esparsa** (*sparsely activated*).

Vamos pegar um exemplo. Suponha que tenhamos um modelo MoE com **8 especialistas** em cada camada, e o roteador escolha os **2 melhores especialistas** para cada token. Isso significa que apenas **2 de 8** especialistas são executados para cada token. Os outros 6 permanecem inativos.

**Nota:** Cada camada MoE possui seu próprio roteador com seus próprios pesos aprendidos. Portanto, se um modelo tiver 32 camadas MoE, ele terá 32 roteadores separados — um para cada camada. Os roteadores não são compartilhados entre as camadas, porque cada camada aprende sua própria maneira de despachar tokens para o seu próprio conjunto de especialistas.

Veja uma ilustração simples mostrando um roteador por camada MoE:

```text
                          Token
                            |
                            v
              +-------------------------+
              |  Camada Transformer 1   |
              |                         |
              |   Multi-Head Attention  |
              |            |            |
              |        Roteador 1       |
              |            |            |
              |   E1 ..  [E3]  .. E8    |
              +------------|------------+
                           v
              +-------------------------+
              |  Camada Transformer 2   |
              |                         |
              |   Multi-Head Attention  |
              |            |            |
              |        Roteador 2       |
              |            |            |
              |   E1 ..  [E5]  .. E8    |
              +------------|------------+
                           v
                          ...
                           |
                           v
              +-------------------------+
              |  Camada Transformer 32  |
              |                         |
              |   Multi-Head Attention  |
              |            |            |
              |        Roteador 32      |
              |            |            |
              |   E1 ..  [E2]  .. E8    |
              +------------|------------+
                           v
                         Saída
```

Cada camada MoE possui seu **próprio** roteador e seu **próprio** conjunto de especialistas. Os especialistas escolhidos podem ser diferentes em cada camada.

Assim, mesmo que o modelo possua o total de parâmetros de todos os 8 especialistas, a computação efetivamente utilizada por token corresponde apenas à computação de 2 especialistas. Essa é uma economia enorme.

Agora, vamos voltar ao nosso tema.

## Parâmetros Ativos vs. Parâmetros Totais

Modelos MoE costumam ser descritos em termos de **"parâmetros totais"** e **"parâmetros ativos"**. Os parâmetros totais correspondem ao tamanho completo do modelo. Os parâmetros ativos são aqueles efetivamente utilizados por token.

Digamos que cada especialista tenha 10 bilhões de parâmetros. O modelo tem um total de **80 bilhões de parâmetros** somando todos os 8 especialistas. Mas, para cada token, apenas **20 bilhões de parâmetros** são realmente usados. O modelo se comporta como um modelo de 20 bilhões de parâmetros em termos de computação, mas carrega o conhecimento de um modelo de 80 bilhões de parâmetros.

Por exemplo, o **Mixtral 8x7B** possui **8 especialistas** e é construído sobre uma base de 7 bilhões de parâmetros. O tamanho total gira em torno de 47 bilhões de parâmetros, mas apenas cerca de 13 bilhões ficam ativos por token. O modelo é rápido como um modelo de 13 bilhões de parâmetros, mas inteligente como um modelo de 47 bilhões de parâmetros.

**Nota:** Uma dúvida comum é: "8 x 7 = 56, então por que o Mixtral tem 47B e não 56B?". O motivo é que **apenas a subcamada feed-forward é replicada entre os especialistas**. As camadas de atenção, os embeddings e as camadas de normalização são **compartilhados** entre todos os especialistas. Portanto, o total de parâmetros não é simplesmente (número de especialistas) x (tamanho do especialista).

Em palavras simples: **um cérebro gigante com uma conta pequena**.

## Balanceamento de Carga (Load Balancing)

Agora, aqui está o detalhe crítico. E se o roteador continuar escolhendo sempre os mesmos 2 especialistas para todos os tokens? Nesse caso, os outros 6 especialistas nunca aprendem nada, e o modelo desperdiça sua capacidade.

Esse é um problema real no treinamento de MoE e é chamado de **problema de desbalanceamento de carga** (*load imbalance problem*).

Para resolver isso, os modelos MoE utilizam uma técnica especial chamada **balanceamento de carga** (*load balancing*). Durante o treinamento, um sinal extra chamado **perda auxiliar de balanceamento de carga** (*auxiliary load balancing loss*, introduzido em artigos como Switch Transformer e GShard) é somado à função de perda principal. Essa perda extra incentiva o roteador a distribuir os tokens de forma mais uniforme entre todos os especialistas. Dessa maneira, cada especialista recebe uma parcela justa de tokens para aprender.

Pense nisso como um gerente em um escritório. Se apenas dois funcionários recebem todo o trabalho enquanto o resto fica parado, a equipe está desbalanceada. Um bom gerente garante que o trabalho seja distribuído de maneira justa entre todo o time. A perda de balanceamento de carga faz exatamente esse papel de gerente para o roteador.

Sem balanceamento de carga, os modelos MoE entram em colapso — apenas poucos especialistas são usados e os demais viram peso morto. Com o balanceamento de carga, todos os especialistas aprendem habilidades úteis e o modelo utiliza toda a sua capacidade.

Há ainda mais um detalhe prático chamado **capacidade do especialista** (*expert capacity*). Cada especialista só consegue processar um número fixo de tokens por lote (*batch*). Se tokens demais forem encaminhados para o mesmo especialista, os tokens excedentes são descartados (*dropped*) ou enviados para o próximo melhor especialista. Esse limite de capacidade é o que torna o balanceamento de carga crítico em sistemas reais.

## Como as Saídas São Combinadas

Quando o roteador escolhe os `top-k` especialistas para um token, cada especialista escolhido produz sua própria saída. Então, como o modelo combina essas saídas em um único resultado?

O roteador não escolhe apenas os `top-k` especialistas. Ele também produz **pesos** para eles — números que indicam o quanto devemos confiar em cada especialista selecionado. A saída final é uma **soma ponderada** (*weighted sum*) das saídas dos especialistas escolhidos.

Em palavras simples: **saída final = peso_1 * Especialista_1(entrada) + peso_2 * Especialista_2(entrada)** (para `top-2` especialistas).

Os pesos vêm de uma função softmax aplicada **apenas sobre as pontuações dos especialistas escolhidos** (e não sobre todos os especialistas), de modo que os pesos dos especialistas selecionados somem 1.

Vamos acompanhar um exemplo concreto. Suponha que um token entre em uma camada MoE com 8 especialistas:

- **Passo 1:** O roteador atribui pontuações a todos os 8 especialistas. Digamos que os top-2 sejam o Especialista 3 com peso `0.7` e o Especialista 5 com peso `0.3`.
- **Passo 2:** Apenas o Especialista 3 e o Especialista 5 são executados. O Especialista 3 produz um vetor de saída `Out_3`. O Especialista 5 produz um vetor de saída `Out_5`.
- **Passo 3:** O modelo combina ambos como: **saída final = 0.7 * Out_3 + 0.3 * Out_5**.
- **Passo 4:** Essa saída final é repassada para a próxima camada Transformer.

Assim, a saída do Especialista 3 tem mais peso do que a saída do Especialista 5 porque sua pontuação no roteador foi maior. Dessa forma, o modelo obtém uma resposta suave e combinada dos melhores especialistas, em vez de uma resposta brusca vinda de um único especialista.

Se você quiser se aprofundar de ponta a ponta em Mixture of Experts, funcionamento interno de LLMs e Redes Feed-Forward, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Vantagens do Mixture of Experts

Vamos entender por que o MoE se tornou tão popular:

**Escala massiva por uma fração do custo:** Podemos construir modelos com centenas de bilhões ou até trilhões de parâmetros totais mantendo a quantidade de parâmetros ativos por token muito menor. Essa é a única forma prática de levar o tamanho dos modelos ao extremo.

**Inferência mais rápida:** Como apenas alguns especialistas rodam por token, o processamento real por token é pequeno. Isso significa respostas mais rápidas e custos menores de GPU em produção.

**Especialização:** Diferentes especialistas aprendem naturalmente a lidar com diferentes tipos de entradas. O roteador aprende qual especialista é bom em cada coisa sem que ninguém precise instruí-lo manualmente. Isso confere ao modelo um conhecimento rico e especializado.

**Melhor escalabilidade de treinamento:** Pesquisas demonstraram que modelos MoE frequentemente atingem a mesma qualidade de modelos densos consumindo muito menos computação durante o treinamento.

## Desafios do Mixture of Experts

O MoE não vem de graça. Ele traz seu próprio conjunto de desafios:

**Custo de memória:** Embora apenas alguns especialistas rodem por token, **todos os especialistas precisam estar carregados na memória**. Portanto, um modelo MoE de 80 bilhões de parâmetros ainda precisa de [memória de GPU (VRAM)](/blog/memoria-de-gpu-em-llms-vram) suficiente para armazenar 80 bilhões de parâmetros, mesmo que utilize apenas 20 bilhões por token.

**O balanceamento de carga é delicado:** Sem um treinamento cuidadoso, o roteador colapsa em apenas alguns especialistas. Os engenheiros precisam adicionar perdas auxiliares de balanceamento de carga e ajustá-las com precisão.

**Custo de comunicação:** Em grandes modelos MoE, os especialistas frequentemente ficam distribuídos em diferentes GPUs. Enviar tokens para a GPU certa e receber os resultados de volta adiciona sobrecarga de comunicação em rede. Motores de inferência como o [SGLang](/blog/como-funciona-sglang) são projetados para distribuir esses especialistas entre várias máquinas mantendo essa sobrecarga baixa.

**Mais difícil de fazer fine-tuning:** Fazer [fine-tuning](/blog/como-funciona-fine-tuning-llms) em modelos MoE é mais complexo do que em modelos densos porque o comportamento do roteador pode desestabilizar durante o ajuste fino.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Por Que o MoE Impulsiona Muitos LLMs Modernos

Muitos dos LLMs mais poderosos da atualidade utilizam Mixture of Experts nos bastidores. **Mixtral**, **DeepSeek-V2**, **DeepSeek-V3** e diversos outros modelos de fronteira são todos baseados em MoE. Também existem fortes indícios de que muitos dos principais modelos proprietários de código fechado utilizam MoE internamente.

O motivo é simples. À medida que os modelos continuam crescendo, os modelos densos esbarram em um limite físico e financeiro. Treinar e servir um modelo denso com centenas de bilhões de parâmetros é extremamente caro. O MoE rompe essa barreira ao nos permitir aumentar o tamanho total do modelo sem aumentar a computação por token na mesma proporção.

Em resumo, o MoE é a resposta para a pergunta: **como continuamos tornando os modelos mais inteligentes sem torná-los mais lentos e mais caros?**

## Resumo

Vamos recapitular o que aprendemos:

- **Mixture of Experts** é uma arquitetura na qual muitas pequenas redes especialistas ficam lado a lado e um roteador escolhe apenas algumas delas para cada token.
- **Especialistas** são pequenas redes feed-forward. Eles não são especializados manualmente — o modelo aprende por conta própria qual especialista cuida de cada padrão.
- **O roteador** é uma rede minúscula que pontua os especialistas e seleciona os `top-k` para cada token.
- **Ativação esparsa** significa que apenas os especialistas selecionados são executados, o que torna o MoE rápido mesmo quando o número total de parâmetros é imenso.
- **O MoE substitui a subcamada feed-forward** dentro de uma camada Transformer. A camada de atenção permanece igual.
- **O balanceamento de carga** é necessário para garantir que todos os especialistas sejam utilizados durante o treinamento.
- **As saídas são combinadas** como uma soma ponderada com base nas pontuações do roteador.
- O MoE nos entrega **escala massiva por uma fração do custo**, motivo pelo qual ele impulsiona muitos dos LLMs mais poderosos de hoje.

Agora dominamos a arquitetura Mixture of Experts e entendemos exatamente como ela funciona.

## Perguntas Frequentes

### O Mixture of Experts reduz a memória de GPU necessária?

Não. Mesmo que apenas alguns especialistas sejam executados por token, todos os especialistas precisam estar carregados na memória. Assim, um modelo MoE de 80 bilhões de parâmetros ainda exige memória de GPU suficiente para acomodar os 80 bilhões de parâmetros, mesmo usando apenas 20 bilhões por token. O MoE economiza computação, não memória.

### Por que o Mixtral 8x7B tem cerca de 47B de parâmetros e não 56B?

Porque apenas a subcamada feed-forward é replicada entre os especialistas. As camadas de atenção, os embeddings e as camadas de normalização são compartilhados entre todos os especialistas. Logo, o total de parâmetros não é simplesmente o número de especialistas multiplicado pelo tamanho do modelo base. Apenas cerca de 13 bilhões de parâmetros ficam ativos por token.

### Cada especialista é treinado em um assunto específico, como matemática ou física?

Não. Não há rotulagem manual. O modelo aprende sozinho quais especialistas devem lidar com quais tipos de entradas durante o treinamento. Na prática, os especialistas costumam se especializar em padrões de baixo nível, como pontuação, tipos de palavras ou formatos de tokens, e não em assuntos de alto nível.

### Todas as camadas MoE compartilham o mesmo roteador?

Não. Cada camada MoE possui seu próprio roteador com seus próprios pesos aprendidos. Se um modelo tiver 32 camadas MoE, ele terá 32 roteadores independentes. Cada camada aprende sua própria maneira de encaminhar os tokens para o seu conjunto de especialistas, de modo que os especialistas escolhidos podem variar a cada camada.

### O que acontece se tokens demais forem enviados para o mesmo especialista?

Cada especialista só consegue processar um número fixo de tokens por lote, limite conhecido como capacidade do especialista (*expert capacity*). Se tokens demais forem roteados para o mesmo especialista, os tokens excedentes são descartados ou enviados para o próximo melhor especialista. Esse limite é o que torna o balanceamento de carga essencial em sistemas reais.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/mixture-of-experts).
