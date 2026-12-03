---
title: "Agentes de Voz Ativos (Outbound): arquitetura para realizar ligações automatizadas"
description: "Descubra como funciona um agente de voz ativo (outbound): da discagem via telefonia e detecção de caixa postal até a condução da chamada e registro do resultado."
slug: agentes-de-voz-ativos-outbound
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/outbound-calling-voice-agent.webp
imageCaption: "Arquitetura de ponta a ponta de um agente de voz ativo (outbound), cobrindo discador, telefonia, AMD, pipeline de voz e registro do desfecho."
comments: true
---

Um agente de voz ativo (outbound) é um agente de voz em IA que disca um número de telefone por conta própria, conversa com a pessoa que atende e salva o resultado da ligação. Em vez de esperar que as pessoas liguem, ele mesmo inicia a chamada.

Neste artigo, vamos aprender como funciona um agente de voz ativo. Também veremos como ele difere de uma ligação receptiva (inbound), como decide para quem ligar e quando, como uma chamada chega até um telefone, como ele sabe se quem atendeu foi um humano ou uma caixa postal, como cada ligação termina com um resultado salvo e um plano para a próxima tentativa, e onde essa tecnologia é utilizada.

Vamos abordar os seguintes tópicos:

- O que é um agente de voz ativo (outbound)?
- Ligações Inbound vs Outbound
- A visão geral de uma ligação outbound
- Passo 1: Decidindo para quem ligar e quando
- Passo 2: Realizando a chamada pela rede telefônica
- Passo 3: Chamando, ocupado ou sem resposta
- Passo 4: Humano ou caixa postal?
- Passo 5: Iniciando a conversa
- Passo 6: Conduzindo a conversa
- Passo 7: Encerrando a ligação e salvando o resultado
- Onde agentes de voz ativos são utilizados

## O que é um agente de voz ativo (outbound)?

**Um agente de voz ativo (outbound) é um agente de voz em IA que realiza ligações telefônicas por conta própria, mantém uma conversa falada com a pessoa que atende e salva o resultado de cada chamada.**

Digamos que uma clínica tenha 500 pacientes com consultas marcadas para amanhã. Alguém precisa ligar para cada paciente e perguntar: "Você pode confirmar sua consulta para amanhã?" Uma equipe pequena de humanos pode levar o dia inteiro para fazer isso.

Um agente de voz ativo pode fazer o mesmo trabalho. Ele seleciona um paciente da lista, disca o número, espera o paciente atender, faz a pergunta, entende a resposta, marca a consulta como confirmada ou cancelada e passa para o próximo paciente. Ele também pode executar muitas ligações desse tipo ao mesmo tempo.

## Ligações Inbound vs Outbound

Antes de mergulhar em como ele funciona, precisamos saber como uma ligação outbound é diferente de uma ligação inbound.

Em uma ligação **inbound** (receptiva), o cliente liga para nós. O cliente já sabe por que está ligando e espera que alguém atenda.

Em uma ligação **outbound** (ativa), nós ligamos para o cliente. A pessoa não sabe quem está ligando nem o motivo, então o agente precisa explicar rapidamente. Além disso, o telefone pode tocar sem resposta, a linha pode estar ocupada ou uma caixa postal pode atender no lugar de um humano.

Vamos organizar em uma tabela as diferenças entre ligações inbound e outbound para facilitar o entendimento.

| Ponto | Ligação Inbound | Ligação Outbound |
| --- | --- | --- |
| Quem inicia a ligação | O cliente | O agente |
| Quem fala primeiro | O agente cumprimenta quem ligou | Normalmente a pessoa diz "Alô?" |
| Caixa postal possível | Não | Sim |
| Ligações não atendidas | Não precisa de nova tentativa | Precisa tentar novamente depois |
| Escolha do horário | O cliente escolhe | Nós precisamos escolher um bom horário |

Portanto, a parte da conversa em si é quase igual. O trabalho extra está em tudo o que acontece ao redor: discar, esperar, detectar caixa postal e reagendar tentativas.

Temos um artigo detalhado sobre [como um agente de voz em IA atende uma ligação telefônica](/blog/chamadas-telefonicas-agentes-de-voz) que explica o lado inbound passo a passo.

## A visão geral de uma ligação outbound

Vamos primeiro visualizar a jornada completa de uma ligação outbound em um diagrama.

```text
+---------------------------------------+
| Passo 1: Escolher contato e horário   |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 2: Realizar a chamada           |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 3: Chamando, ocupado, sem resp. |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 4: Humano ou caixa postal?      |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 5: Iniciar a conversa           |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 6: Conduzir a conversa          |
+---------------------------------------+
                    ↓
+---------------------------------------+
| Passo 7: Salvar resultado e retentar  |
+---------------------------------------+
```

Agora, vamos entender cada passo um por um.

## Passo 1: Decidindo para quem ligar e quando

Todo sistema de chamadas ativas começa com uma lista de pessoas para ligar. Essa lista é chamada de **campanha**. Uma campanha tem um objetivo, por exemplo "confirmar as consultas de amanhã", e uma lista de contatos com seus números de telefone e alguns detalhes sobre cada um.

A parte do sistema que escolhe o próximo contato e inicia a chamada é chamada de **discador (dialer)**. Antes de discar, o discador verifica alguns pontos:

- **É um bom horário para essa pessoa?** O discador verifica o fuso horário da pessoa e só liga dentro do horário permitido. Por exemplo, ele não liga para ninguém às 6h da manhã no horário local dela.
- **Essa pessoa pode receber ligações?** Muitos países possuem regras sobre chamadas telefônicas. Por exemplo, pessoas podem adicionar seu número a uma lista de "Não Perturbe" (Do Not Call), e certas chamadas exigem consentimento prévio. O discador precisa pular qualquer pessoa que não deva receber ligações.
- **Quantas chamadas podemos rodar ao mesmo tempo?** Cada chamada ao vivo precisa de seu próprio reconhecimento de fala, LLM e síntese de voz rodando simultaneamente, e a conta de telefonia costuma ter um limite de [quantas ligações podem ocorrer em paralelo](/blog/escalando-agentes-de-voz-concorrencia). Assim, o discador controla quantas chamadas rodam ao mesmo tempo.
- **Já tentamos falar com essa pessoa antes?** Se já ligamos três vezes hoje para essa pessoa, não devemos ligar novamente agora.

Assim que um contato passa por todas essas verificações, o discador prepara os detalhes para essa ligação, como o nome do paciente, o horário da consulta e o nome da clínica. Esses detalhes vão para [as instruções do LLM](/blog/system-prompt-para-agentes-de-voz), para que o agente possa cumprimentar o paciente pelo nome, por exemplo Rahul, e falar sobre sua consulta exata.

Agora, o discador está pronto para realizar a chamada.

## Passo 2: Realizando a chamada pela rede telefônica

Um agente de IA roda em um servidor. Um telefone está no bolso de alguém. Então, como uma ligação vinda de um servidor chega a um telefone? A resposta é um **provedor de telefonia**.

Um provedor de telefonia é uma empresa que conecta a internet à rede telefônica. A rede telefônica usada por todos os telefones comuns é chamada de **PSTN**, sigla para Public Switched Telephone Network (Rede Telefônica Pública Comutada).

O fluxo funciona assim:

```text
+---------------------------+
| Servidor do agente de voz |
+---------------------------+
              ↓
+---------------------------+
| Provedor de telefonia     |
+---------------------------+
              ↓
+---------------------------+
| PSTN (rede telefônica)    |
+---------------------------+
              ↓
+---------------------------+
| Telefone da pessoa        |
+---------------------------+
```

Nosso servidor pede ao provedor de telefonia para ligar para um número. Essa solicitação geralmente é feita por meio de uma API web ou por um protocolo chamado **[SIP](/blog/protocolos-sip-e-rtp-agentes-voz)**.

**SIP** significa Session Initiation Protocol (Protocolo de Iniciação de Sessão). É o conjunto padrão de mensagens usado para iniciar e encerrar chamadas telefônicas pela internet. Quando uma chamada começa, uma mensagem `INVITE` é enviada, o que significa "quero ligar para este número". O outro lado responde com mensagens que nos informam o que está acontecendo com a chamada.

A chamada também precisa de um **identificador de chamadas (caller ID)**, o número que aparece na tela da pessoa. Sistemas outbound usam um número telefônico real pertencente à empresa, para que a pessoa possa retornar a ligação se precisar.

Assim que a chamada é conectada, o áudio viaja nos dois sentidos. A voz da pessoa chega ao nosso servidor, e a voz do nosso agente vai para o telefone da pessoa. Muitos provedores de telefonia fazem streaming desse áudio para o nosso servidor por meio de uma conexão [WebSocket](/blog/webrtc-vs-websocket-agentes-de-voz). O áudio telefônico normalmente é [amostrado em 8 kHz](https://outcomeschool.com/blog/sample-rates-for-voice-agents), que tem qualidade inferior aos 16 kHz ou mais usados na maioria dos aplicativos, portanto o modelo de reconhecimento de fala precisa [funcionar bem com áudio telefônico](https://outcomeschool.com/blog/phone-audio-and-speech-recognition).

**Planejando sua transição para IA?**

Independentemente do domínio de tecnologia em que você trabalha hoje, com esforço, você pode migrar para essas funções:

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

## Passo 3: Chamando, ocupado ou sem resposta

Depois que a chamada é disparada, o telefone não é atendido na hora. Várias coisas diferentes podem acontecer, e o sistema precisa lidar com cada uma delas.

O provedor de telefonia continua enviando atualizações sobre a chamada. Essas atualizações são chamadas de eventos de **progresso de chamada (call progress)**. Com SIP, eles chegam como mensagens de resposta com códigos, como abaixo:

- `180 Ringing` significa que o telefone está tocando.
- `200 OK` significa que alguém ou alguma coisa atendeu a chamada.
- `486 Busy Here` significa que a linha está ocupada.
- Se ninguém atender por um tempo determinado, por exemplo 30 segundos, a chamada é tratada como **sem resposta (no answer)** e encerrada.
- O número também pode estar inválido ou desconectado, e a rede nos informa isso também, por exemplo com `404 Not Found`.

Aqui, precisamos notar que `200 OK` apenas nos diz que a ligação foi atendida. Ele não nos diz **quem** atendeu. Pode ser um humano ou pode ser um sistema de caixa postal. Ambos parecem exatamente iguais nesse momento.

Então, como o agente sabe quem atendeu? Vamos ver o próximo passo.

## Passo 4: Humano ou caixa postal?

Esta etapa é chamada de **[Detecção de Secretária Eletrônica (Answering Machine Detection)](/blog/deteccao-de-caixa-postal-amd-voz)**, ou **AMD**.

Digamos que o agente comece a falar no instante em que a ligação é atendida. Se uma caixa postal tiver atendido, o agente fala por cima da saudação da caixa postal, e apenas metade da mensagem acaba sendo gravada. Por outro lado, se o agente ficar em silêncio por tempo demais para ter certeza, um humano vai dizer "Alô? Alô?" e desligar.

Por isso, o sistema precisa decidir rapidamente. A melhor maneira de aprender isso é com um exemplo.

Quando um humano atende, o áudio normalmente soa assim:

```text
"Alô?"  ... (silêncio, esperando que a gente fale)
```

Quando uma caixa postal atende, o áudio normalmente soa assim:

```text
"Oi, você ligou para Rahul. Não estou disponível no momento.
 Por favor, deixe um recado após o bipe."  ... (bipe)
```

Aqui podemos notar a diferença:

- Uma saudação humana é curta, geralmente uma ou duas palavras, seguida de silêncio.
- Uma saudação de caixa postal é longa e contínua, e frequentemente termina com um bipe.

Assim, o AMD escuta os primeiros segundos de áudio e observa esses padrões: quanto tempo dura a primeira fala, quanto tempo dura o silêncio depois dela e se existe um bipe. Alguns sistemas também convertem a saudação em texto e procuram frases como "deixe um recado" ou "não está disponível".

Com base nisso, o AMD retorna um dos seguintes resultados:

- **Humano (Human)**: o agente inicia a conversa.
- **Máquina (Machine)**: o agente aguarda o fim da saudação, com um bipe ou silêncio, e então deixa uma mensagem curta previamente escrita, ou desliga e tenta novamente mais tarde. Deixar uma mensagem gravada dessa forma é chamado de **voicemail drop**.
- **Desconhecido (Unknown)**: o sistema segue uma regra padrão que definimos, por exemplo, tratando o atendimento como humano.

O AMD nunca é perfeito. Ele envolve um trade-off entre velocidade e precisão, e o resultado também varia de uma rede telefônica para outra. Se decidir rápido demais, comete mais erros. Se esperar tempo demais, o humano desliga. Portanto, precisamos calibrar o tempo de espera de acordo com o nosso caso de uso.

## Passo 5: Iniciando a conversa

Agora, um humano atendeu. Aqui surge uma questão própria das chamadas outbound: [quem fala primeiro](/blog/turn-taking-em-agentes-de-voz)?

Em uma chamada inbound, o agente cumprimenta quem ligou. Em uma chamada outbound, a pessoa que atende geralmente diz "Alô?" primeiro. Essa é a mesma saudação curta que o AMD usou no Passo 4 para detectar um humano. Logo, uma regra comum é a seguinte:

- Assim que o AMD indica humano, o agente fala sua frase de abertura imediatamente.
- Se a pessoa permanecer em silêncio por um curto período, o agente fala primeiro de qualquer maneira.

A frase de abertura importa muito em uma ligação outbound, porque a pessoa não sabe quem está ligando. Uma boa abertura responde a três perguntas em poucos segundos: quem está ligando, de onde e por quê.

Por exemplo:

```text
"Olá, estou falando com o Rahul? Aqui é um assistente de IA ligando
 da Clínica City sobre a sua consulta amanhã às 10h."
```

Aqui podemos ver que o agente:

- Confirma se está falando com a pessoa certa.
- Informa que é um assistente de IA. Alguns lugares exigem isso por lei, e isso também gera confiança.
- Diz o motivo da ligação imediatamente.

Para tornar a abertura rápida, essa primeira frase pode ser gerada e convertida em áudio antes mesmo de a chamada conectar. Assim, no instante em que o AMD confirma humano, o agente pode começar a falar sem atraso.

## Passo 6: Conduzindo a conversa

A partir daqui, a ligação funciona como qualquer outra conversa de [agente de voz](/blog/system-design-agente-de-voz-tempo-real). O áudio percorre o pipeline de voz conforme abaixo:

```text
+--------------------------------+
| Pessoa fala no telefone        |
+--------------------------------+
                ↓
+--------------------------------+
| Speech-to-Text (STT)           |
+--------------------------------+
                ↓
+--------------------------------+
| LLM decide a resposta          |
+--------------------------------+
                ↓
+--------------------------------+
| Text-to-Speech (TTS)           |
+--------------------------------+
                ↓
+--------------------------------+
| Voz do agente no telefone      |
+--------------------------------+
```

Aqui, temos:

- **Speech-to-Text (STT)**: transforma a voz da pessoa em texto.
- **LLM (Large Language Model)**: lê o texto, junto com as instruções e os detalhes do contato do Passo 1, e decide o que dizer a seguir.
- **Text-to-Speech (TTS)**: transforma a resposta em voz e a envia pela linha telefônica.

Alguns sistemas substituem essas três partes por um único [modelo speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech), e o restante do fluxo da chamada permanece o mesmo.

O agente também precisa de ferramentas para realizar trabalho real. Por exemplo, se o paciente diz "Posso mudar para sexta-feira?", o LLM [recomenda chamar uma ferramenta](/blog/function-calling-em-llms-como-funciona) como `reschedule_appointment` com o novo dia, e o nosso código a executa no sistema de agendamentos da clínica. Depois, o agente informa o resultado ao paciente.

Algumas situações acontecem com frequência em ligações outbound, e o agente precisa saber lidar com elas:

- **Pessoa errada**: "O Rahul não está em casa." O agente pode perguntar qual o melhor horário para retornar a ligação.
- **Sem interesse**: o agente deve [encerrar a ligação educadamente](/blog/encerramento-de-chamada-agentes-de-voz) e marcar a pessoa para que não liguemos novamente.
- **Interrupções**: as pessoas frequentemente interrompem dizendo "Sim, sim, eu já sei." O agente deve [parar de falar e ouvir](/blog/parar-fala-instantaneamente-agentes-voz).
- **Transferência para um humano**: se a pessoa pedir para falar com um atendente real, ou se o problema for complexo demais, o agente transfere a ligação para um membro humano da equipe. Quando o humano recebe primeiro um resumo curto da chamada antes de ser conectado, isso é chamado de **[warm transfer (transferência assistida)](/blog/transferencia-chamada-com-contexto-voz)**, para que a pessoa não precise repetir tudo.

Para aprender sobre uso de ferramentas em Agentes, Arquitetura de Agentes, como Projetar um Agente de Voz em IA em Tempo Real e construir um Agente de Código em IA do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Passo 7: Encerrando a ligação e salvando o resultado

Toda ligação deve terminar com um resultado salvo. Esse resultado é chamado de **desfecho da chamada (call outcome)** ou **disposição (disposition)**.

Alguns desfechos comuns são:

- `confirmed`: o paciente confirmou a consulta.
- `rescheduled`: a consulta foi remarcada para um novo horário.
- `not_interested`: a pessoa disse não.
- `callback_requested`: a pessoa pediu para ligarmos em outro horário.
- `voicemail_left`: uma caixa postal atendeu e deixamos um recado.
- `no_answer` ou `busy`: ninguém conversou conosco.
- `transferred`: a chamada foi transferida para um humano.

Para `no_answer`, `busy` e `voicemail_left`, o resultado vem diretamente do Passo 3 e do Passo 4. Para uma conversa real, costuma-se pedir ao LLM no final da chamada que leia toda a transcrição e escolha um desfecho de uma lista fixa. Ele também extrai detalhes úteis, como abaixo:

```text
{ "outcome": "rescheduled", "new_time": "Friday 11 AM", "notes": "Prefers mornings" }
```

Aqui podemos ver que o resultado está em um formato fixo que nosso código consegue ler e salvar no sistema da clínica.

Agora, o resultado decide o que o discador faz a seguir:

- Para `no_answer`, `busy` ou `voicemail_left`, o discador agenda uma **nova tentativa (retry)**, geralmente algumas horas depois ou em outro dia, até um número máximo de tentativas.
- Para `callback_requested`, o discador agenda uma chamada no horário que a pessoa pediu.
- Para `confirmed`, `rescheduled` ou `not_interested`, o contato é marcado como concluído e não recebe mais ligações nessa campanha.

O sistema também salva a gravação e a transcrição, que as equipes usam para auditar a qualidade das chamadas e melhorar as instruções do agente.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde agentes de voz ativos são utilizados

Agentes de voz ativos são usados sempre que uma empresa precisa fazer muitas ligações telefônicas semelhantes. Alguns casos de uso comuns são:

- **Lembretes de consultas e agendamentos**: clínicas, salões e centros de serviço confirmando ou remarcando horários.
- **Lembretes de pagamento**: lembrar clientes sobre uma fatura a vencer e enviar um link para pagamento.
- **Atualizações de entrega**: confirmar um endereço ou uma janela de horário para entrega.
- **Acompanhamento de leads**: ligar para pessoas que preencheram um formulário em um site e pediram contato.
- **Pesquisas e feedback**: fazer algumas perguntas após uma compra ou um atendimento.

Agora já entendemos o que é um agente de voz ativo (outbound), como ele decide para quem ligar, como a chamada chega a um telefone, como ele distingue um humano de uma caixa postal, como conduz a conversa e como cada chamada termina com um resultado salvo e um plano de novas tentativas.

## Perguntas Frequentes

### Um agente de voz ativo informa às pessoas que é uma IA?

Sim, um bom agente faz isso. Sua frase de abertura informa quem está ligando, de onde e por quê, e deixa claro que é um assistente de IA. Alguns lugares exigem isso por lei, e isso também gera confiança com quem atendeu a ligação.

### Quantas chamadas um agente de voz ativo consegue rodar ao mesmo tempo?

Ele consegue rodar muitas ligações simultaneamente, mas o discador limita quantas executam em paralelo. Cada chamada ativa precisa do seu próprio reconhecimento de fala, LLM e síntese de voz funcionando ao mesmo tempo, e a conta de telefonia normalmente possui um limite de chamadas simultâneas.

### O que é um voicemail drop?

Um voicemail drop é uma mensagem curta, previamente preparada, que o agente deixa quando uma caixa postal atende. O agente aguarda o término da saudação da caixa postal, com um bipe ou silêncio, e então reproduz a mensagem para que o recado completo seja gravado.

### Um agente de voz ativo pode transferir a chamada para um humano?

Sim. Se a pessoa pedir para falar com um humano ou o problema for complexo demais, o agente transfere a ligação para um membro da equipe humana. Em um warm transfer (transferência assistida), o atendente humano recebe primeiro um breve resumo da chamada para que a pessoa não precise repetir tudo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/outbound-calling-voice-agent).
