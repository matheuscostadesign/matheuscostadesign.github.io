---
title: "Escalabilidade em Agentes de Voz: suportando milhares de chamadas simultâneas"
description: "Aprenda a escalar agentes de voz em IA para milhares de chamadas simultâneas usando workers, dispatcher, autoscaling, draining e limites de STT, LLM e TTS."
slug: escalando-agentes-de-voz-concorrencia
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/scaling-voice-agents.webp
imageCaption: "Arquitetura horizontal de workers e dispatcher para escalar agentes de voz em IA para milhares de chamadas simultâneas"
comments: true
---

Escalamos um agente de voz em IA para milhares de chamadas simultâneas executando vários pequenos **workers**, onde cada um gerencia um número fixo de chamadas, enviando cada nova ligação para um worker com espaço disponível e adicionando ou removendo workers com base na quantidade de chamadas ativas. Também garantimos que todos os serviços dos quais a chamada depende — como as linhas telefônicas, o Speech-to-Text (STT), o LLM e o Text-to-Speech (TTS) — consigam suportar o mesmo volume de chamadas ao mesmo tempo.

Neste artigo, vamos aprender como escalar um agente de voz em IA para milhares de chamadas simultâneas. Veremos também por que uma chamada de voz é diferente de uma requisição web comum, como um worker lida com algumas chamadas, como um dispatcher direciona cada nova chamada para o worker certo, como adicionamos e removemos workers sem derrubar ligações ativas, por que os serviços de STT, LLM e TTS frequentemente se tornam o gargalo e como testamos todo o sistema antes da chegada de usuários reais.

Abordaremos os seguintes tópicos:

- O que são chamadas simultâneas?
- Por que uma chamada de voz é diferente de uma requisição web?
- O bloco fundamental: um worker
- Quantas chamadas um único worker consegue suportar?
- O dispatcher: enviando cada chamada para o worker certo
- Escalando workers para cima e para baixo
- Removendo um worker sem derrubar chamadas ativas
- Os limites de STT, LLM e TTS
- Linhas telefônicas também têm limite
- Mantendo o estado da chamada fora do worker
- Executando em mais de uma região
- Testes de carga antes da chegada de usuários reais

## O que são chamadas simultâneas?

**Chamadas simultâneas (concurrent calls) são as ligações que estão ativas exatamente no mesmo instante.**

Imagine que um banco utiliza um agente de voz que recebe 100.000 chamadas em um único dia. Essas ligações não acontecem todas de uma só vez. Às 10h de uma segunda-feira, 3.000 pessoas estão conversando com o agente ao mesmo tempo. Essas 3.000 ligações são as chamadas simultâneas.

O total de chamadas por dia nos ajuda a entender o custo. Já o número de chamadas simultâneas define o quão grande o nosso sistema precisa ser no seu momento de pico, pois cada um desses usuários precisa receber uma resposta rápida.

Em muitos agentes de voz, cada uma dessas chamadas percorre um [pipeline de três etapas](/blog/arquitetura-cascata-vs-speech-to-speech): o **Speech-to-Text (STT)** transforma o que o usuário disse em texto, um **LLM (Large Language Model)** decide qual será a resposta e o **Text-to-Speech (TTS)** converte essa resposta em voz.

## Por que uma chamada de voz é diferente de uma requisição web?

Quando abrimos um site, o servidor retorna uma página em uma fração de segundo, e a próxima requisição pode ser atendida por qualquer outro servidor.

Uma chamada de voz é diferente:

- **Ela é longa.** Uma chamada pode durar 3 minutos, 10 minutos ou mais. A mesma ligação permanece conectada durante todo esse tempo.
- **Ela acontece em tempo real.** Pequenos trechos de áudio, frequentemente com 20 milissegundos de duração, chegam continuamente. Se o sistema pausar por um segundo sequer, o usuário ouve silêncio ou áudio picotado.
- **Ela tem memória.** O agente precisa [lembrar o que o usuário disse anteriormente na ligação](/blog/estado-da-conversa-agentes-de-voz). Chamamos isso de **estado da chamada (call state)**.
- **Ela utiliza vários serviços ao mesmo tempo.** Cada chamada mantém uma conexão ativa com o STT, envia texto para o LLM e recebe áudio em streaming do TTS.

Por isso, não podemos tratar uma chamada de voz como uma requisição rápida que qualquer servidor pode pegar e soltar. **Uma chamada é uma sessão de longa duração que precisa permanecer no mesmo servidor do início ao fim.**

## O bloco fundamental: um worker

Então, como lidamos com milhares de sessões de longa duração? A resposta é: não construímos um único servidor gigante. Executamos vários **workers** pequenos e idênticos, deixando cada um responsável por um pequeno grupo de chamadas. Um worker é um processo em execução que gerencia todo o ciclo de vida de uma chamada: ele recebe o áudio do usuário, executa a **detecção de atividade de voz (VAD — Voice Activity Detection)** para identificar quando o usuário está falando, se comunica com o STT, o LLM e o TTS e envia de volta o áudio da resposta.

Podemos ver um único worker gerenciando algumas chamadas no diagrama abaixo:

```text
+---------------------------------------------+
|                  Worker 1                   |
|                                             |
|  Chamada A  Chamada B  Chamada C  Chamada D |
+---------------------------------------------+
                       ↓
            Serviços de STT, LLM, TTS
```

Aqui, o Worker 1 está gerenciando 4 chamadas ao mesmo tempo. Cada chamada roda como sua própria sessão dentro do worker.

Agora, se um worker consegue lidar com 4 chamadas, então 1.000 workers conseguem lidar com 4.000 chamadas. Nós não tornamos um worker maior; nós adicionamos mais workers do mesmo tamanho. Isso é chamado de **escalabilidade horizontal (horizontal scaling)**.

## Quantas chamadas um único worker consegue suportar?

O número de chamadas por worker depende de quanto trabalho o próprio worker executa na sua máquina. Se ele apenas trafega áudio e chama serviços externos de STT, LLM e TTS, passa a maior parte do tempo esperando. No entanto, o worker também realiza algum processamento local para cada chamada:

- Decodificar o áudio telefônico que chega e codificar o áudio de resposta que sai.
- Executar o VAD em cada quadro (frame) de áudio.
- Executar um [modelo de detecção de turno](/blog/deteccao-de-turno-silencio-vs-modelo) para decidir quando o usuário terminou de falar.
- Executar [supressão de ruído](/blog/sotaques-e-ruido-agentes-de-voz), caso utilizemos esse recurso.

Tudo isso consome CPU a cada poucos milissegundos, para cada chamada. Se colocarmos chamadas demais em um único worker, a CPU fica sobrecarregada, os quadros de áudio sofrem atraso e o usuário escuta um áudio cortado.

Por isso, descobrimos esse limite por meio de testes. Colocamos 1 chamada em um worker, depois 5, depois 10, depois 20, e acompanhamos dois indicadores:

- O uso de CPU e memória do worker.
- O [atraso entre o momento em que o usuário para de falar e o momento em que o agente começa a responder](/blog/latencia-voice-to-voice-como-medir).

No instante em que o atraso começa a crescer, encontramos o limite. Em seguida, definimos o limite real um pouco abaixo desse ponto. Por exemplo, se um worker começa a ficar lento com 25 chamadas, podemos definir o limite dele em 20 chamadas.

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

## O dispatcher: enviando cada chamada para o worker certo

Quando uma nova chamada chega, quem decide qual worker vai atendê-la? É aqui que entra o **dispatcher**.

**Um dispatcher é um serviço que recebe cada nova chamada e a atribui a um worker que tenha capacidade livre.**

Cada worker informa continuamente ao dispatcher quantas chamadas está atendendo naquele momento.

```text
                Nova chamada
                     ↓
              +--------------+
              |  Dispatcher  |
              +--------------+
                     ↓
        Escolhe um worker com vaga
                     ↓
+------------+ +------------+ +------------+
|  Worker 1  | |  Worker 2  | |  Worker 3  |
|  20 / 20   | |  12 / 20   | |   5 / 20   |
|  (lotado)  | |            | |            |
+------------+ +------------+ +------------+
```

Neste exemplo, o Worker 1 está lotado com 20 de 20 chamadas. Assim, o dispatcher o ignora e envia a nova chamada para o Worker 3, que tem mais espaço disponível.

O dispatcher toma essa decisão apenas uma vez, no início da chamada. Depois disso, todo o áudio dessa ligação segue para o mesmo worker até que ela termine, porque o estado da chamada vive naquele worker. Diferentemente de um balanceador de carga web comum que espalha cada requisição, o dispatcher mantém a chamada **fixada (sticky)** em um único worker.

Veja abaixo uma versão simplificada da lógica de um dispatcher:

```python
def assign_call(call, workers):
    available = [w for w in workers
                 if w.is_healthy and w.active_calls < w.max_calls]

    if not available:
        return reject(call, reason="at capacity")

    worker = min(available, key=lambda w: w.active_calls / w.max_calls)
    worker.start_session(call)
    return worker
```

Nesse trecho, fazemos o seguinte:

- Mantemos apenas os workers que estão saudáveis e não estão lotados. Um worker que travou ou parou de enviar relatórios não é considerado saudável.
- Se nenhum worker tiver capacidade livre, rejeitamos a chamada em vez de sobrecarregar um worker.
- Caso contrário, escolhemos o worker menos carregado e iniciamos a sessão da chamada nele.

## Escalando workers para cima e para baixo

As chamadas não chegam em um ritmo constante. Um banco recebe pouquíssimas ligações às 3h da manhã e um volume enorme às 10h de uma segunda-feira. Se mantivermos workers suficientes para o horário de pico durante o dia inteiro, pagaremos por máquinas ociosas. Se mantivermos poucos, chamadas serão rejeitadas.

Por isso, adicionamos workers quando o volume de chamadas sobe e removemos workers quando ele cai. Isso se chama **autoscaling**.

A questão agora é: qual métrica devemos monitorar? Para um agente de voz, o melhor indicador é o **número de chamadas ativas em relação à capacidade total disponível**, e não apenas o uso de CPU.

Digamos que temos 100 workers e cada um suporta 20 chamadas. Nossa capacidade total é de 2.000 chamadas. Podemos definir uma regra simples, por exemplo:

- Se mais de 70% da capacidade estiver em uso, adicione mais workers.
- Se menos de 40% da capacidade estiver em uso, remova alguns workers.

Com 1.400 chamadas ativas, atingimos 70% e começamos a subir novos workers. Os 30% restantes funcionam como uma margem de segurança para absorver as ligações que chegam enquanto os novos workers ainda estão inicializando.

Um novo worker não fica pronto instantaneamente. Ele precisa iniciar, carregar os modelos de VAD e de detecção de turno na memória e abrir suas conexões. Esse processo pode levar de alguns segundos a alguns minutos.

É por isso que mantemos sempre alguns **warm workers (workers aquecidos)**. Eles são workers que já estão iniciados e aguardando com zero chamadas. Quando ocorre um pico repentino, eles assumem as ligações imediatamente enquanto o autoscaling sobe mais workers.

Se conhecemos os horários de pico com antecedência, como às 10h de toda segunda-feira, também podemos adicionar workers um pouco antes desse horário. Isso se chama **escalonamento agendado (scheduled scaling)**.

## Removendo um worker sem derrubar chamadas ativas

Adicionar workers é simples. Removê-los é onde costumamos cometer erros.

Se simplesmente desligarmos um worker que está atendendo 15 chamadas ativas, essas 15 ligações caem imediatamente.

Por isso, removemos um worker passo a passo. Esse processo se chama **draining (drenagem)**.

**Passo 1:** Avisamos ao dispatcher para parar de enviar novas chamadas para esse worker.

**Passo 2:** O worker continua atendendo suas chamadas atuais até que cada uma delas seja encerrada normalmente.

**Passo 3:** Quando a última chamada termina e o worker chega a zero chamadas, nós o desligamos.

```text
Worker 7: 15 chamadas ativas
              ↓
Marcado como draining (sem novas chamadas)
              ↓
Chamadas terminam com o tempo: 15, 9, 3, 0
              ↓
Worker 7 é desligado
```

Como uma ligação pode durar bastante tempo, também definimos um tempo máximo de espera para o draining, como 30 minutos. Utilizamos esse mesmo processo de draining quando fazemos o deploy de uma nova versão do nosso agente: subimos novos workers com a versão atualizada e drenamos os antigos.

## Os limites de STT, LLM e TTS

Agora, é hora de entender a parte que costuma falhar primeiro.

Toda chamada depende de STT, LLM e TTS. Se temos 3.000 chamadas ativas, então no mesmo instante:

- O STT tem até 3.000 fluxos (streams) de áudio abertos.
- O LLM recebe uma nova requisição cada vez que qualquer um desses 3.000 usuários termina um turno de fala.
- O TTS está gerando voz para cada resposta que o agente está falando.

Por exemplo, se o provedor de STT permite apenas 500 streams simultâneos na nossa conta, a chamada de número 501 fica sem transcrição, não importa quantos workers tenhamos.

Portanto, precisamos verificar os limites de cada provedor que utilizamos:

- **STT:** o número máximo de conexões de streaming simultâneas.
- **LLM:** as requisições por minuto (RPM) e os tokens por minuto (TPM) permitidos para a nossa conta.
- **TTS:** o número máximo de gerações de voz simultâneas.

Precisamos solicitar aos provedores o aumento desses limites com bastante antecedência e manter um **fallback**. Se o provedor principal de STT recusar um novo stream, o worker pode redirecionar aquela chamada para um segundo provedor em vez de deixá-la falhar.

Se [hospedarmos nossos próprios modelos de STT, LLM ou TTS](/blog/model-serving-ia-em-producao) em nossas próprias GPUs, o limite passa a ser a nossa capacidade de GPU. Uma GPU consegue atender várias chamadas ao mesmo tempo [processando suas requisições em grupos](/blog/continuous-batching-em-llms). Isso se chama **batching**. No entanto, lotes maiores podem deixar cada resposta mais lenta. Assim, para um agente de voz, mantemos os lotes pequenos o suficiente para que a latência de resposta permaneça baixa e adicionamos mais GPUs para atender mais chamadas.

**Quando escalamos um agente de voz, os serviços de STT, LLM e TTS geralmente atingem o limite antes dos workers.**

Para aprender Model Deployment e Serving, Continuous Batching e Infraestrutura e Plataforma em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Linhas telefônicas também têm limite

Se o nosso agente [atende ligações telefônicas reais](/blog/chamadas-telefonicas-agentes-de-voz), as chamadas entram por meio de uma operadora telefônica usando uma conexão chamada **SIP trunk (tronco SIP)**. [SIP](/blog/protocolos-sip-e-rtp-agentes-voz) é o protocolo responsável por iniciar e encerrar chamadas telefônicas pela internet.

Todo tronco SIP possui um limite de chamadas que consegue transportar simultaneamente. Cada um desses espaços para ligação é chamado de **canal (channel)**. Se o nosso tronco tem 1.000 canais, a chamada de número 1.001 é rejeitada e quem liga costuma ouvir sinal de ocupado, mesmo que tenhamos workers sobrando e capacidade suficiente de STT, LLM e TTS.

Logo, precisamos contratar canais suficientes para o nosso momento de pico, além de uma folga extra. Muitas equipes também utilizam mais de uma operadora para que um problema em uma delas não derrube todas as chamadas.

Veja a cadeia completa de limites no diagrama abaixo:

```text
Operadora telefônica (canais)
              ↓
Dispatcher (atribui a chamada)
              ↓
Workers (chamadas por worker × workers)
              ↓
STT, LLM, TTS (limites dos provedores)
```

Aqui, cada etapa tem o seu próprio limite. **A quantidade de chamadas simultâneas que nosso sistema consegue suportar é definida pelo menor limite dessa cadeia.** Por isso, todos eles precisam crescer juntos.

## Mantendo o estado da chamada fora do worker

Agora, vamos analisar mais um problema. O que acontece se um worker travar no meio de 20 chamadas? Essas chamadas serão afetadas, mas podemos reduzir o estrago.

O estado da chamada inclui o histórico da conversa até o momento, os dados que o usuário já informou e a etapa atual da tarefa. Se ele viver apenas na memória do worker, tudo se perde quando o worker cai.

Por isso, salvamos o estado importante da chamada em um banco de dados compartilhado e rápido, como o Redis, ao final de cada turno. Assim, se um worker travar e a chamada puder ser reconectada, o dispatcher redireciona a ligação para outro worker, que carrega o estado salvo. O agente pode dizer: "Desculpe, tivemos uma pequena queda na linha. Você estava me informando o número da sua conta", e continuar o atendimento.

Esse mesmo estado compartilhado também ajuda quando precisamos [transferir a chamada para um atendente humano](/blog/transferencia-chamada-com-contexto-voz), que consegue ler tudo o que já aconteceu na conversa.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Executando em mais de uma região

Quando pessoas ligam de diferentes países, a distância física entra em cena. Se o usuário está na Índia e nossos workers estão nos Estados Unidos, cada pacote de áudio percorre uma longa distância, o que [adiciona atraso a cada resposta](/blog/orcamento-de-latencia-agentes-de-voz).

Por isso, executamos nossos workers em mais de uma região do mundo, e o dispatcher envia cada chamada para a região mais próxima que tenha capacidade disponível. Sempre que possível, também utilizamos servidores de STT, LLM e TTS na mesma região do worker.

Essa estratégia também traz resiliência: se uma região enfrentar algum incidente, as chamadas podem ser direcionadas para outra região.

Temos um artigo detalhado sobre [como projetar um Agente de Voz em IA em Tempo Real](/blog/system-design-agente-de-voz-tempo-real) que cobre todo o sistema de ponta a ponta.

## Testes de carga antes da chegada de usuários reais

Como saber se nosso sistema consegue suportar 3.000 chamadas antes que 3.000 usuários reais liguem para nós?

A resposta está nos **testes de carga (load testing)**. Construímos um conjunto de [chamadores simulados](/blog/testes-chamadores-simulados-agentes-voz). Cada chamador simulado é um pequeno programa que:

- Inicia uma ligação para o nosso agente.
- Reproduz uma voz gravada de usuário, como "Quero consultar o saldo da minha conta".
- Mede quanto tempo o agente leva para responder.

Começamos com 100 chamadores simulados, depois 500, depois 1.000, depois 3.000 e, por fim, um pouco acima da nossa meta. Em cada etapa, monitoramos:

- O tempo entre o usuário parar de falar e o agente começar a responder.
- Quantas chamadas falham ou são rejeitadas.
- O consumo de CPU e memória dos workers.
- Erros retornados pelos provedores de STT, LLM e TTS.

Precisamos olhar para as chamadas lentas, não apenas para a média. Se a resposta média leva 800 milissegundos, mas 5 em cada 100 respostas levam 4 segundos, muitos usuários estão tendo uma experiência ruim. É por isso que as equipes acompanham a **[latência p95](/blog/metricas-producao-agentes-de-voz)**, que representa o tempo dentro do qual 95 de cada 100 respostas chegam.

Também testamos picos súbitos (bursts), como 1.000 chamadas chegando no mesmo minuto, para verificar se os warm workers e o autoscaling conseguem absorver a demanda.

Os testes de carga revelam qual limite da cadeia quebra primeiro. Corrigimos esse gargalo e testamos novamente, até que o sistema consiga lidar com a nossa meta de chamadas simultâneas mantendo respostas rápidas.

Agora já entendemos como escalar um agente de voz em IA para milhares de chamadas simultâneas e por que cada elo da cadeia de limites precisa crescer em conjunto.

## Perguntas Frequentes

### Por que uma chamada de voz precisa permanecer no mesmo worker durante toda a ligação?

Porque o estado da chamada vive dentro daquele worker. O dispatcher escolhe um worker apenas uma vez, no início da ligação, e depois disso todo o áudio daquela chamada vai para o mesmo worker até o encerramento. Diferentemente de um balanceador de carga web comum que distribui cada requisição, o dispatcher mantém a chamada fixada (sticky) em um único worker.

### O que são warm workers em um sistema de agentes de voz?

Warm workers (workers aquecidos) são workers que já estão iniciados e aguardando com zero chamadas. Um worker novo não fica pronto instantaneamente, pois precisa iniciar o processo, carregar os modelos de VAD e de detecção de turno na memória e abrir suas conexões. Quando acontece um pico de chamadas, os warm workers assumem essas ligações imediatamente enquanto o autoscaling sobe mais workers.

### O que acontece quando todos os workers estão lotados?

O dispatcher rejeita a nova chamada em vez de sobrecarregar um worker existente. Se colocarmos chamadas demais em um único worker, a CPU fica saturada, os quadros de áudio atrasam e o usuário ouve áudio picotado. Para evitar isso, o autoscaling adiciona workers antes que a capacidade acabe — por exemplo, quando mais de 70% da capacidade total estiver ocupada.

### O que um worker deve fazer se o provedor de STT recusar um novo stream?

Ele deve trocar aquela chamada para um segundo provedor (fallback) em vez de deixá-la falhar. Todo provedor impõe limites, como a quantidade máxima de streams de STT abertos por conta. Por isso, pedimos o aumento desses limites com bastante antecedência e mantemos um provedor de fallback sempre pronto.

### Por que acompanhamos a latência p95 em vez de olhar apenas para a média nos testes de carga?

Porque a média esconde as chamadas lentas. Se a resposta média leva 800 milissegundos, mas 5 em cada 100 respostas levam 4 segundos, muitos usuários estão sofrendo uma experiência ruim. A latência p95 indica o tempo máximo dentro do qual 95 de cada 100 respostas chegam, expondo claramente essas respostas lentas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/scaling-voice-agents).
