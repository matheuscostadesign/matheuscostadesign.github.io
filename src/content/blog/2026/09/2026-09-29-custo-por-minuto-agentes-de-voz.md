---
title: "Custo por Minuto em Agentes de Voz: o que compõe o preço e como otimizar em escala"
description: "Entenda os cinco componentes do custo por minuto de um agente de voz em IA, por que chamadas longas ficam mais caras e como otimizar gastos em produção."
slug: custo-por-minuto-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-agent-cost-per-minute.webp
imageCaption: "Composição detalhada do custo por minuto em agentes de voz em IA entre telefonia, STT, LLM, TTS e orquestração"
comments: true
---

O custo por minuto de um agente de voz em IA é formado por cinco partes que trabalham juntas em cada ligação: a linha telefônica, o modelo de Speech-to-Text (STT), o LLM, o modelo de Text-to-Speech (TTS) e os servidores que conectam tudo isso. A parcela do LLM cresce conforme a ligação se prolonga, fazendo com que uma chamada longa custe mais por minuto do que uma chamada curta.

Neste artigo, vamos aprender o que determina o custo por minuto de um agente de voz em IA. Veremos também como um agente de voz processa uma ligação, como cada uma das cinco partes é cobrada e somada em um minuto, por que uma chamada mais longa custa mais por minuto, quais fatores ocultos aumentam a fatura, como os modelos speech-to-speech são cobrados e como reduzir o custo por minuto.

Abordaremos os seguintes tópicos:

- O que é o custo por minuto de um agente de voz em IA?
- Como um agente de voz em IA processa uma ligação?
- Custo 1: A linha telefônica
- Custo 2: Speech-to-Text
- Custo 3: O LLM
- Custo 4: Text-to-Speech
- Custo 5: Orquestração e hospedagem
- Quanto custa um minuto?
- Por que uma ligação mais longa custa mais por minuto?
- Os fatores ocultos que elevam o custo
- E quanto aos modelos speech-to-speech?
- Como reduzir o custo por minuto

## O que é o custo por minuto de um agente de voz em IA?

Um **agente de voz em IA** é um sistema que conversa com pessoas por meio de uma ligação telefônica ou de um aplicativo de voz. Ele escuta o que a pessoa diz, pensa em uma resposta e fala essa resposta de volta com uma voz natural, semelhante à humana.

**O custo por minuto de um agente de voz em IA é o valor total que pagamos para manter um minuto de conversa entre o agente e uma pessoa.** Isso inclui todos os serviços utilizados durante a chamada, não apenas o modelo de IA.

Empresas usam agentes de voz em IA para atender chamados de suporte, agendar consultas, registrar pedidos e diversas outras tarefas. Normalmente, elas comparam o custo do agente de IA com o de um atendente humano calculando o valor por minuto.

Imagine que uma empresa recebe 10.000 ligações por dia com duração média de 5 minutos cada. Isso totaliza 50.000 minutos diários. Economizar apenas um centavo de dólar por minuto representa uma economia de 500 dólares todos os dias.

## Como um agente de voz em IA processa uma ligação?

Antes de mergulhar nos custos, precisamos entender o que acontece dentro de um agente de voz em IA durante uma ligação.

Suponha que uma pessoa ligue para uma clínica e diga: "Quero agendar uma consulta para amanhã."

O fluxo interno do agente funciona conforme abaixo:

```text
+--------------------------------------------+
|   Pessoa fala ao telefone                  |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
|   Linha telefônica transporta o áudio      |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
|   Speech-to-Text transforma áudio em texto |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
|   LLM lê o texto e escreve uma resposta    |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
|   Text-to-Speech converte texto em áudio   |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
|   Linha telefônica reproduz áudio à pessoa |
+--------------------------------------------+
```

Aqui, vemos que uma única resposta passa por quatro componentes:

- **Linha telefônica**: leva a voz da pessoa até o nosso sistema e transporta a voz do agente de volta.
- **Speech-to-Text (STT)**: também chamado de ASR (Automatic Speech Recognition). Ele escuta o áudio e transcreve as palavras.
- **LLM (Large Language Model)**: lê as palavras e decide o que responder em seguida. Ele também pode acionar o nosso código para consultar a agenda em busca de horários disponíveis.
- **Text-to-Speech (TTS)**: pega o texto da resposta e o transforma em áudio falado.

Existe ainda uma quinta parte que não aparece no diagrama. Algum software precisa conectar todas essas etapas, repassar os dados de uma para a outra e rodar em um servidor durante toda a chamada. Chamamos isso de **orquestração**.

Temos um artigo detalhado sobre [como projetar um agente de voz em IA em tempo real](/blog/system-design-agente-de-voz-tempo-real) que explica esse fluxo de ponta a ponta.

Cada uma dessas partes geralmente é fornecida por uma empresa diferente, e cada uma realiza a cobrança em uma unidade própria. Vamos analisar cada custo individualmente.

## Custo 1: A linha telefônica

Se o nosso agente conversa com pessoas por meio de um número de telefone comum, precisamos de um provedor de telefonia. Um **provedor de telefonia** é a empresa que [conecta nosso software à rede telefônica](/blog/chamadas-telefonicas-agentes-de-voz).

O provedor de telefonia costuma cobrar:

- Uma pequena taxa mensal para cada número de telefone.
- Uma tarifa para cada minuto em que a ligação permanece conectada.

A linha telefônica é cobrada pela duração inteira da chamada, e não apenas quando alguém está falando. Se os dois lados ficarem em silêncio por 20 segundos, continuamos pagando por esses 20 segundos.

**Nota:** alguns provedores de telefonia arredondam a duração da ligação para o próximo minuto cheio — portanto, uma chamada de 2 minutos e 5 segundos é cobrada como 3 minutos. Outros cobram por segundo.

Ligar para outro país ou gravar a chamada também pode gerar taxas adicionais.

Se o agente rodar dentro de um aplicativo web ou mobile em vez de usar uma ligação telefônica tradicional, esse custo cai drasticamente, pois o áudio trafega pela internet.

## Custo 2: Speech-to-Text

O Speech-to-Text geralmente é cobrado **por minuto de áudio** enviado para o serviço. Alguns provedores fazem a cobrança por segundo.

Em uma ligação ao vivo, não sabemos exatamente em qual momento a pessoa vai começar a falar. Por isso, a maioria dos agentes de voz envia o áudio do usuário para o modelo de Speech-to-Text de forma contínua durante toda a chamada. Isso se chama **streaming**.

Ou seja, se a chamada dura 5 minutos, enviamos 5 minutos de áudio, mesmo que a pessoa tenha falado apenas por 2 minutos. E muitos provedores cobram por todo o áudio enviado, incluindo o silêncio.

Logo, o custo de Speech-to-Text acompanha a duração total da chamada, e não a quantidade de palavras faladas.

**Planejando sua transição para IA?**

Independentemente do domínio de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Custo 3: O LLM

O LLM é cobrado **por token**. Um [**token**](/blog/tokenizacao-em-llms) é um pequeno fragmento de texto, normalmente uma palavra ou parte de uma palavra.

O LLM cobra por dois tipos de tokens:

- **Tokens de entrada (input tokens)**: tudo o que enviamos para o LLM ler.
- **Tokens de saída (output tokens)**: tudo o que o LLM gera de volta.

Um **turno (turn)** é uma rodada da conversa: a pessoa fala algo e o agente responde. Em uma ligação normal, ocorrem vários turnos a cada minuto.

Em cada turno, enviamos muito mais do que apenas a última frase da pessoa. Um LLM não se lembra dos turnos anteriores por conta própria. Assim, a cada turno, precisamos reenviar tudo novamente:

- O **system prompt**: as [instruções que definem quem é o agente e como ele deve se comportar](/blog/system-prompt-para-agentes-de-voz), como "Você é recepcionista de uma clínica. Mantenha suas respostas curtas."
- As **descrições de ferramentas (tool descriptions)**: a [definição das ações que o agente pode executar](/blog/function-calling-em-llms-como-funciona), como consultar a agenda ou reservar um horário.
- O **histórico da conversa**: tudo o que a pessoa e o agente disseram até aquele instante.
- A **nova frase** dita pela pessoa.

Note que o system prompt e as descrições de ferramentas são reenviados em absolutamente todos os turnos. Além disso, o [histórico da conversa fica mais longo a cada novo turno](/blog/estado-da-conversa-agentes-de-voz).

Portanto, o custo do LLM depende do tamanho do system prompt e das descrições de ferramentas, da quantidade de turnos por minuto, do comprimento do histórico e do preço do próprio modelo. Um LLM maior costuma custar mais por token do que um modelo menor.

## Custo 4: Text-to-Speech

O Text-to-Speech normalmente é cobrado **por caractere** de texto convertido em voz. Alguns provedores optam por cobrar por minuto de áudio gerado.

Por exemplo, a frase "Seu horário foi confirmado." tem 27 caracteres, contando os espaços e o ponto final.

Assim, o custo de Text-to-Speech depende de quanto o agente fala. Respostas longas custam mais, e respostas curtas custam menos.

A qualidade da voz também influencia o preço. Uma voz natural e muito próxima da humana costuma custar mais por caractere do que uma voz básica.

## Custo 5: Orquestração e hospedagem

O software de orquestração roda em um servidor durante toda a ligação. Ele recebe o áudio, [detecta quando a pessoa parou de falar](/blog/endpointing-em-agentes-de-voz), envia o texto para o LLM, executa as ferramentas solicitadas pelo LLM, encaminha a resposta para o Text-to-Speech e interrompe a fala do agente quando a [pessoa faz uma interrupção (barge-in)](/blog/o-que-e-barge-in-agentes-de-voz).

Pagamos por isso de uma de duas formas:

- Se utilizarmos uma plataforma pronta de agentes de voz, ela cobra uma taxa por minuto somada aos demais custos.
- Se construirmos a arquitetura por conta própria, pagamos pelos servidores, e cada servidor suporta apenas um [número limitado de chamadas simultâneas](/blog/escalando-agentes-de-voz-concorrencia). Quanto mais chamadas um único servidor consegue atender ao mesmo tempo, menor é o custo por minuto.

Também podemos ter custos extras com o armazenamento das gravações e das transcrições.

## Quanto custa um minuto?

Agora que conhecemos todas as cinco partes, vamos juntar tudo em um cálculo prático.

**Muito importante:** os preços abaixo são fictícios e servem apenas para fins didáticos. Os valores reais mudam com frequência e variam entre provedores. O que importa aqui é o método de cálculo, não os números exatos.

Considere os seguintes preços de exemplo (em dólares americanos — USD):

- Linha telefônica: 0,010 USD por minuto.
- Speech-to-Text: 0,010 USD por minuto de áudio.
- LLM: 1 USD por milhão de tokens de entrada e 4 USD por milhão de tokens de saída.
- Text-to-Speech: 0,04 USD a cada 1.000 caracteres.
- Orquestração e hospedagem: 0,010 USD por minuto.

Agora suponha que nossa chamada tenha o seguinte perfil:

- Ocorrem 4 turnos por minuto.
- O system prompt e as descrições de ferramentas somam 2.200 tokens.
- Cada turno adiciona 100 tokens ao histórico da conversa (a fala da pessoa somada à resposta do agente).
- O agente gera 50 tokens de saída em cada resposta.
- O agente fala cerca de 500 caracteres por minuto.

Vamos calcular o custo do primeiro minuto:

**Passo 1:** A linha telefônica custa 0,010 USD pelo minuto.

**Passo 2:** O Speech-to-Text recebe um minuto cheio de áudio, custando 0,010 USD.

**Passo 3:** O LLM processa 4 turnos. No primeiro minuto, o histórico acumulado tem 0, 100, 200 e 300 tokens nos quatro turnos, o que dá uma média de 150 tokens. Assim, cada turno envia em média 2.200 + 150 = 2.350 tokens de entrada. Nos 4 turnos, isso soma 9.400 tokens de entrada, custando 0,0094 USD. A saída é de 4 × 50 = 200 tokens, custando 0,0008 USD. Somando entrada e saída, o LLM custa cerca de 0,010 USD.

**Passo 4:** O Text-to-Speech recebe 500 caracteres, que equivalem à metade de 1.000 caracteres. Portanto, custa 0,04 / 2 = 0,020 USD.

**Passo 5:** A orquestração e a hospedagem custam 0,010 USD.

Veja a tabela consolidada com o custo do primeiro minuto:

| Componente | Forma de cobrança | Custo no minuto 1 |
| --- | --- | --- |
| Linha telefônica | Minuto de chamada | 0,010 USD |
| Speech-to-Text | Minuto de áudio | 0,010 USD |
| LLM | Token | 0,010 USD |
| Text-to-Speech | Caractere falado | 0,020 USD |
| Orquestração e hospedagem | Minuto de chamada | 0,010 USD |
| **Total** | | **0,060 USD** |

Portanto, o primeiro minuto da ligação custa cerca de 6 centavos de dólar.

Nesse cenário, observamos que o Text-to-Speech representa a maior fatia do custo. Já em sistemas com um system prompt muito extenso, o LLM pode facilmente assumir o posto de maior custo.

## Por que uma ligação mais longa custa mais por minuto?

Agora, vamos calcular o décimo minuto dessa mesma chamada.

A linha telefônica, o Speech-to-Text, o Text-to-Speech e a orquestração continuam com o mesmo custo, porque são cobrados por tempo ou pelo volume de texto falado pelo agente. Mas o LLM se comporta de maneira diferente.

No início do décimo minuto, 9 minutos já se passaram. Isso equivale a 9 × 4 = 36 turnos. Como cada turno acrescentou 100 tokens, o histórico já está com 3.600 tokens.

Durante o décimo minuto, os quatro turnos adicionam 0, 100, 200 e 300 tokens extras, ou 150 tokens em média. Assim, cada turno agora envia 2.200 + 3.600 + 150 = 5.950 tokens de entrada. Em 4 turnos, isso totaliza 23.800 tokens de entrada, custando 0,0238 USD. Somando os mesmos 0,0008 USD de saída, o LLM agora custa aproximadamente 0,025 USD.

| Componente | Custo no minuto 1 | Custo no minuto 10 |
| --- | --- | --- |
| Linha telefônica | 0,010 USD | 0,010 USD |
| Speech-to-Text | 0,010 USD | 0,010 USD |
| LLM | 0,010 USD | 0,025 USD |
| Text-to-Speech | 0,020 USD | 0,020 USD |
| Orquestração e hospedagem | 0,010 USD | 0,010 USD |
| **Total** | **0,060 USD** | **0,075 USD** |

Percebemos aqui que o décimo minuto custa cerca de 25% a mais que o primeiro minuto, e o único culpado é o LLM.

Isso acontece porque reenviamos toda a conversa em cada turno. Quanto mais longa a chamada, maior o histórico e mais tokens de entrada pagamos a cada rodada.

Consequentemente, o custo por minuto de um agente de voz em IA não é um número fixo; ele depende da duração das chamadas. **Sempre que alguém informar o custo por minuto de um agente, precisamos perguntar para qual duração de chamada aquele valor foi calculado.**

Se você quiser se aprofundar em Tokenização, Engenharia de Contexto e em como projetar um Agente de Voz em IA em Tempo Real, pode aprender tudo desde os fundamentos no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Os fatores ocultos que elevam o custo

Agora, é hora de conhecer os fatores silenciosos que inflam a fatura no fim do mês.

**Silêncio:** como vimos, a linha telefônica e o Speech-to-Text em streaming também são cobrados durante períodos de silêncio. Se o agente deixa a pessoa em espera ou demora muito tempo para encerrar uma chamada, pagamos por cada segundo disso.

**Interrupções:** suponha que o agente comece a falar uma resposta longa e a pessoa o interrompa após dois segundos. O agente [para de falar](/blog/parar-fala-instantaneamente-agentes-voz). Porém, se já tivermos enviado o texto completo da resposta para o Text-to-Speech, já pagamos por todos os caracteres, mesmo que a pessoa tenha ouvido apenas algumas palavras.

**Chamadas de ferramentas (tool calls):** quando o LLM pede ao nosso código para consultar a agenda, o código executa a ferramenta e devolve o resultado para o LLM. Em seguida, o LLM é chamado novamente para redigir a resposta final. Assim, [um único turno com chamada de ferramenta](/blog/function-calling-em-agentes-de-voz) pode significar duas ou mais chamadas ao LLM — cada uma carregando toda a entrada —, além de o resultado da ferramenta também entrar no histórico.

**Chamadas improdutivas:** números errados, caixa postal e desligamentos precoces continuam gerando custos. Da mesma forma, uma chamada que o agente [transfere para um humano](/blog/transferencia-chamada-com-contexto-voz) custa duas vezes: primeiro pelo tempo do agente de IA e depois pelo atendimento humano.

**Respostas longas:** um agente que fala demais eleva simultaneamente os custos de Text-to-Speech, tokens de saída, crescimento do histórico e minutos de telefonia.

## E quanto aos modelos speech-to-speech?

Existe outra maneira de construir um agente de voz em IA. Em vez de três modelos separados (Speech-to-Text, LLM e Text-to-Speech), podemos usar um único modelo que recebe áudio na entrada e devolve áudio diretamente na saída. Isso é chamado de **modelo speech-to-speech**.

Aqui, a cobrança funciona de forma diferente. Esse tipo de modelo costuma ser tarifado por **token de áudio**. Um token de áudio é um pequeno trecho de som, assim como um token de texto é um pequeno trecho de texto. Em geral, tokens de entrada de áudio e tokens de saída de áudio têm preços mais altos do que tokens de texto.

O mesmo problema do histórico também reaparece aqui. A cada turno, a conversa acumulada até o momento é enviada novamente ao modelo, e as mesmas palavras consomem mais tokens em formato de áudio do que em texto. Portanto, o custo de um agente speech-to-speech também cresce à medida que a ligação fica mais longa. Por isso, devemos [comparar as duas abordagens](/blog/arquitetura-cascata-vs-speech-to-speech) usando nossas próprias ligações reais.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Como reduzir o custo por minuto

Agora que sabemos exatamente o que compõe o preço, podemos otimizar o custo parte por parte.

**Encurte o system prompt:** o system prompt e as descrições de ferramentas são enviados a cada turno. Remover 1.000 tokens desnecessários economiza 1.000 tokens em absolutamente todos os turnos de todas as chamadas.

**Use prompt caching:** muitos provedores de LLM oferecem [**prompt caching**](/blog/prompt-caching-como-funciona). Quando o início da entrada é idêntico ao de uma requisição anterior, o provedor aplica um preço reduzido para essa parte repetida. Como o system prompt e o histórico antigo permanecem iguais de um turno para o outro, o cache pode reduzir drasticamente o custo do LLM.

**Recorte ou resuma o histórico:** em chamadas longas, podemos [substituir a parte antiga da conversa por um resumo curto](/blog/compactacao-de-contexto-llms). Isso impede que os tokens de entrada cresçam sem controle.

**Evite fazer streaming de silêncio:** podemos usar **Voice Activity Detection (VAD)**, um modelo leve que detecta quando alguém está falando, para enviar áudio ao Speech-to-Text majoritariamente quando há fala. É preciso calibrá-lo com cuidado para não cortar o início das frases.

**Escolha o tamanho certo de LLM:** para tarefas simples, como agendar um horário, um LLM menor geralmente entrega a qualidade necessária por uma fração do preço.

**Mantenha as respostas curtas:** podemos instruir o agente no system prompt a dar respostas objetivas. Isso reduz de uma só vez os custos de Text-to-Speech, tokens e telefonia.

**Faça cache de frases recorrentes:** falas como "Olá, obrigado por ligar para a clínica." são repetidas em todas as chamadas. Podemos gerar esse áudio uma única vez, salvá-lo e reproduzi-lo sempre que necessário.

**Envie a resposta ao Text-to-Speech em pequenos blocos:** em vez de mandar o texto inteiro de uma vez, podemos [enviá-lo frase por frase](/blog/sentence-chunking-para-tts). Se a pessoa interromper, paramos de enviar o restante e não pagamos pelas frases que nunca chegaram a ser faladas.

**Encerre a ligação na hora certa:** assim que a tarefa for concluída, o agente deve [se despedir e desligar](/blog/encerramento-de-chamada-agentes-de-voz), em vez de permanecer aguardando em silêncio. Também devemos [detectar caixa postal rapidamente](/blog/agentes-de-voz-ativos-outbound) e encerrar a chamada.

**Meça o custo de cada componente:** precisamos [registrar os minutos, tokens e caracteres de cada ligação](/blog/metricas-producao-agentes-de-voz). Assim descobrimos qual parte pesa mais na conta e atacamos esse gargalo primeiro.

Agora já entendemos o que compõe o custo por minuto de um agente de voz em IA, como cada serviço é tarifado, por que ligações mais longas custam mais por minuto e quais alavancas usar para reduzir esses gastos em escala.

## Perguntas Frequentes

### Qual componente costuma custar mais em um agente de voz em IA?

Depende da arquitetura e do caso de uso. Em um cenário típico, o Text-to-Speech pode ser a maior parcela, pois é cobrado por caractere falado pelo agente. Porém, com um system prompt muito extenso e ligações longas, o LLM pode se tornar o maior custo, já que o volume de tokens de entrada cresce a cada turno.

### Pagamos pelo silêncio durante uma ligação com um agente de voz em IA?

Sim. A linha telefônica é cobrada pela duração integral da chamada, não apenas pelos trechos falados. A maioria dos agentes também envia áudio em streaming para o Speech-to-Text durante toda a ligação, e muitos provedores cobram por todo o áudio enviado, inclusive o silêncio. Usar Voice Activity Detection (VAD) ajuda a mitigar isso enviando áudio principalmente quando há fala.

### O prompt caching realmente reduz o custo de um agente de voz em IA?

Sim. O system prompt, as descrições de ferramentas e o histórico anterior permanecem iguais de um turno para o outro. Com o prompt caching, o provedor cobra um valor bem menor por esse prefixo repetido na entrada. Como a entrada do LLM cresce a cada turno da chamada, o cache consegue cortar significativamente o custo do modelo.

### Uma resposta interrompida pelo usuário ainda gera custo?

Pode gerar. Se o sistema já tiver enviado a resposta inteira para o Text-to-Speech, todos os caracteres já foram cobrados, mesmo que o usuário tenha escutado apenas as primeiras palavras. Enviar o texto para o Text-to-Speech frase por frase (sentence chunking) evita esse desperdício, pois interrompemos o envio das frases seguintes assim que o usuário fala por cima.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-agent-cost-per-minute).
