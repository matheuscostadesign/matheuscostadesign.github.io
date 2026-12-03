---
title: "WebRTC vs WebSocket para Agentes de Voz em IA: qual protocolo escolher"
description: "Compare WebRTC e WebSocket para áudio ao vivo em agentes de voz em IA: entenda como lidam com perda de pacotes, latência, eco e quando usar cada protocolo."
slug: webrtc-vs-websocket-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/webrtc-vs-websocket-for-voice-ai.webp
imageCaption: "Comparativo técnico entre WebRTC sobre UDP e WebSocket sobre TCP no transporte de áudio em tempo real para agentes de voz em IA"
comments: true
---

WebRTC e WebSocket são duas formas de transportar áudio ao vivo entre um usuário e um agente de voz em IA. O WebSocket envia cada pedaço de áudio por uma conexão confiável e espera por qualquer pacote perdido, enquanto o WebRTC é construído para voz ao vivo, ignorando áudio perdido ou atrasado para manter a conversa fluindo.

Neste artigo, vamos aprender como WebRTC e WebSocket se diferenciam para agentes de voz em IA. Também veremos o que um agente de voz em IA precisa da rede, como o WebSocket transporta áudio, como o WebRTC transporta áudio, por que um pacote perdido prejudica muito mais um deles do que o outro, qual trabalho extra o WebRTC faz pela voz e quando usar cada protocolo.

Vamos abordar os seguintes tópicos:

- O que um agente de voz em IA precisa da rede
- Como o áudio viaja pela internet
- O que é WebSocket?
- Como um agente de voz usa WebSocket
- O que é WebRTC?
- Como um agente de voz usa WebRTC
- O que acontece quando um pacote é perdido
- O trabalho extra que o WebRTC faz pela voz
- WebRTC vs WebSocket
- Quando usar cada um

## O que um agente de voz em IA precisa da rede

Um **[agente de voz em IA](/blog/system-design-agente-de-voz-tempo-real)** é um sistema que ouve uma pessoa, entende o que ela disse e responde com uma voz natural. Conversamos com ele da mesma forma que conversamos com uma pessoa em uma ligação telefônica.

Digamos que abrimos um aplicativo e perguntamos: "Qual é a previsão do tempo em Delhi hoje?" Acontecem as seguintes etapas:

- Nosso microfone captura nossa voz.
- Nossa voz viaja pela internet até o servidor do agente.
- O agente entende a pergunta e prepara uma resposta.
- O áudio da resposta viaja de volta pela internet até o nosso dispositivo.
- Nosso alto-falante reproduz a resposta.

O agente pode ser muito inteligente, mas se o áudio demorar para viajar em qualquer direção, a conversa parece quebrada. Uma pausa de apenas um ou dois segundos já parece estranha em uma conversa ao vivo. Temos um artigo detalhado sobre [como montar um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica para onde vai cada milissegundo desse atraso.

Portanto, a rede precisa oferecer três coisas ao agente de voz:

- **Baixo atraso:** o áudio deve chegar ao outro lado o mais rápido possível.
- **Fluxo constante:** o áudio deve continuar fluindo sem longos congelamentos.
- **Ambas as direções ao mesmo tempo:** o usuário pode falar enquanto o agente está falando, por exemplo para [interrompê-lo](/blog/o-que-e-barge-in-agentes-de-voz).

Tanto o WebRTC quanto o WebSocket conseguem transportar áudio nas duas direções simultaneamente. A diferença está em como eles lidam com atrasos e problemas na rede. Para entender isso, precisamos primeiro ver como o áudio viaja pela internet.

## Como o áudio viaja pela internet

Nossa voz é um som contínuo. O dispositivo a grava e [a corta em pequenos pedaços](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes), por exemplo 20 milissegundos de som em cada pedaço. Cada pedaço é colocado dentro de um **pacote (packet)** e enviado pela internet.

Assim, um segundo de fala vira cerca de 50 pacotes, um atrás do outro.

Esses pacotes compartilham a internet com todo mundo. No caminho, acontecem os seguintes problemas:

- Alguns pacotes chegam atrasados.
- Alguns pacotes chegam fora de ordem.
- Alguns pacotes se perdem e nunca chegam.

Existem duas regras principais, chamadas **protocolos**, para enviar pacotes, e cada uma lida com esses problemas de um jeito diferente.

O **TCP** é a regra cuidadosa. Ele garante que todo pacote chegue e na ordem correta. Se um pacote se perder, o TCP pede novamente por ele e segura todos os pacotes que vêm atrás até que o pacote perdido chegue.

O **UDP** é a regra rápida. Ele envia pacotes e não espera. Se um pacote se perder, o UDP não o reenvia. O receptor recebe o que chegar.

Imagine que alguém está lendo uma mensagem longa para nós em um alto-falante. Com o TCP, se perdermos uma palavra, tudo para até que essa palavra seja repetida, e só então a leitura continua. Com o UDP, se perdermos uma palavra, o leitor não para. Ele continua falando, e entendemos o sentido pelas palavras ao redor.

Para o download de um arquivo, o TCP é perfeito, porque precisamos de cada byte. Para voz ao vivo, é diferente. Um pedaço de áudio que chega um segundo atrasado é inútil, pois a conversa já seguiu em frente.

Agora conhecemos as duas regras. O WebSocket é construído sobre TCP, e o WebRTC envia seu áudio sobre UDP. Vamos entender cada um deles.

## O que é WebSocket?

**WebSocket é uma forma de manter uma conexão aberta entre um cliente, como o aplicativo do usuário, e um servidor, para que ambos os lados possam enviar mensagens um ao outro a qualquer momento.**

Normalmente, a web funciona no [estilo requisição e resposta](https://outcomeschool.com/blog/http-request-long-polling-websocket-sse). O cliente pergunta, o servidor responde e essa troca termina.

O WebSocket muda isso. O cliente abre uma conexão e ela permanece aberta. A conexão começa como uma requisição web normal e, em seguida, ambos os lados concordam em trocá-la para um WebSocket. Agora, o servidor pode enviar uma mensagem ao cliente quando quiser, e o cliente pode enviar uma mensagem ao servidor quando quiser.

O WebSocket roda sobre TCP. Isso significa que toda mensagem enviada por um WebSocket chega completa e na mesma ordem em que foi enviada.

O WebSocket é simples de usar. Praticamente toda linguagem de programação e todo navegador o suportam, e ele conversa diretamente com o nosso servidor.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para estas funções:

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

## Como um agente de voz usa WebSocket

A melhor maneira de aprender isso é com um exemplo.

Considere um usuário em um navegador e um agente de voz em um servidor. O fluxo é como abaixo:

```text
+------------------------------+
| Microfone do usuário         |
+------------------------------+
               ↓
+------------------------------+
| Corta áudio em chunks        |
+------------------------------+
               ↓
+------------------------------+
| Envia chunks via WebSocket   |
+------------------------------+
               ↓
+------------------------------+
| Agente de voz no servidor    |
+------------------------------+
```

A resposta volta pelo mesmo WebSocket na direção oposta.

Aqui, nosso próprio código faz todo o trabalho:

- Nosso código lê o áudio bruto do microfone.
- Nosso código corta esse áudio em pedaços (chunks), por exemplo de 20 a 100 milissegundos cada.
- Nosso código envia cada chunk como uma mensagem WebSocket, muitas vezes com um pequeno rótulo indicando "isto é áudio".
- O servidor devolve o áudio da resposta como mensagens, e nosso código as reproduz em ordem.

Vamos ver um esboço simples do lado cliente em JavaScript abaixo:

```javascript
const socket = new WebSocket('wss://our-agent.example.com/voice')

function onAudioChunk(chunk) {
  socket.send(chunk)
}

socket.onmessage = (event) => {
  playAudio(event.data)
}
```

Aqui, abrimos uma conexão WebSocket para o nosso agente. O `wss://` no início indica uma conexão WebSocket segura. Sempre que o microfone nos entrega um pequeno chunk, nós o enviamos. Sempre que o agente devolve um chunk, nós o reproduzimos. A função `playAudio` é escrita por nós e precisa lidar sozinha com a temporização e a reprodução suave.

Isso funciona bem em uma rede boa. O problema começa quando a rede não é boa.

Agora que aprendemos sobre WebSocket, é hora de aprender sobre WebRTC.

## O que é WebRTC?

**WebRTC (Web Real-Time Communication) é um padrão aberto para enviar áudio, vídeo e dados ao vivo entre dispositivos com atraso muito baixo.**

Ele foi projetado para [chamadas de áudio e vídeo](https://outcomeschool.com/blog/voice-and-video-call) no navegador. Já vem embutido em todos os principais navegadores e conta com bibliotecas para aplicativos móveis e servidores.

O WebRTC não é uma única ferramenta. É um pacote completo para mídia ao vivo. Ele inclui:

- Uma forma de enviar áudio e vídeo sobre UDP, para que pacotes atrasados não bloqueiem os novos.
- Criptografia, garantindo que o áudio esteja sempre protegido durante o trajeto.
- Uma forma de encontrar um caminho entre dois dispositivos, mesmo quando estão atrás de roteadores domésticos e firewalls corporativos.
- Ferramentas que medem a rede e ajustam a qualidade do áudio quando a rede piora.
- Limpeza de áudio no navegador, como cancelamento de eco e supressão de ruído.

O WebRTC também possui um **canal de dados (data channel)**, capaz de enviar texto e outros dados junto com o áudio. Um agente de voz pode usá-lo para enviar eventos como "o usuário começou a falar" ou o texto da resposta.

## Como um agente de voz usa WebRTC

Considere novamente um usuário em um navegador e um agente de voz em um servidor.

Com o WebRTC, os dois lados precisam primeiro combinar como vão conversar. Eles trocam uma breve descrição da chamada, como qual formato de áudio usar e quais endereços de rede tentar. Essa etapa se chama **sinalização (signaling)**. O WebRTC não define como a sinalização acontece, então ela geralmente é feita com uma requisição HTTP normal ou um WebSocket.

Após a sinalização, o áudio flui como um stream de mídia ao vivo, como abaixo:

```text
+----------------------------------+
| Microfone do usuário             |
+----------------------------------+
                 ↓
+----------------------------------+
| Cancelamento eco + supressão ruído |
+----------------------------------+
                 ↓
+----------------------------------+
| Codifica com o codec Opus        |
+----------------------------------+
                 ↓
+----------------------------------+
| Envia sobre UDP, criptografado   |
+----------------------------------+
                 ↓
+----------------------------------+
| Agente de voz no servidor        |
+----------------------------------+
```

Aqui, o navegador faz a maior parte do trabalho para nós. Entregamos o microfone ao WebRTC, e ele limpa o áudio, comprime com o [codec **Opus**](https://outcomeschool.com/blog/opus-codec) e envia. Um **codec** é uma ferramenta que reduz o tamanho do áudio para que ele precise de menos bytes, e o Opus funciona muito bem para fala com baixo atraso.

Do lado receptor, o WebRTC usa um [**jitter buffer**](https://outcomeschool.com/blog/jitter-buffer). **Jitter** significa a variação irregular no tempo que cada pacote leva para chegar. O jitter buffer segura o áudio recebido por um tempo muito curto, de modo que pacotes que cheguem um pouco atrasados ou fora de ordem possam ser recolocados no lugar certo antes da reprodução. O tamanho desse buffer cresce e diminui conforme a rede.

Assim, com o WebRTC, não escrevemos a lógica de temporização e reprodução por conta própria. Ela já vem pronta.

Agora, vamos ver a diferença mais importante entre os dois.

## O que acontece quando um pacote é perdido

Digamos que o usuário está falando e o dispositivo envia cinco pacotes de áudio: 1, 2, 3, 4 e 5. No caminho, o pacote 2 se perde.

Com WebSocket sobre TCP:

- O pacote 1 chega e é entregue ao agente.
- O pacote 2 se perde. O TCP percebe e pede o reenvio.
- Os pacotes 3, 4 e 5 chegam, mas o TCP os segura, pois precisam ser entregues em ordem.
- O pacote 2 reenviado chega mais tarde, após pelo menos mais uma viagem pela rede.
- Só agora os pacotes 2, 3, 4 e 5 são entregues juntos.

Essa espera é chamada de **head-of-line blocking** (bloqueio de cabeça de fila). Um único pacote perdido bloqueia todos os pacotes atrás dele. O áudio congela por um momento e depois uma rajada de áudio antigo chega de uma vez. O agente de voz ouve o usuário atrasado, e o usuário ouve a resposta do agente atrasada.

A perda de pacotes é rara em uma conexão estável. Mas em uma rede móvel fraca, com muitos pacotes perdidos, esses pequenos congelamentos se acumulam, e o áudio pode ficar cada vez mais atrasado.

Com WebRTC sobre UDP:

- O pacote 1 chega e é entregue ao agente.
- O pacote 2 se perde. Ninguém espera por ele.
- Os pacotes 3, 4 e 5 chegam e são entregues no tempo certo.
- Para cobrir a lacuna do pacote 2, o WebRTC preenche com um breve som estimado com base no áudio imediatamente anterior. Isso é chamado de **[packet loss concealment](https://outcomeschool.com/blog/packet-loss-concealment)** (ocultação de perda de pacotes).

Uma falta de 20 milissegundos é tão curta que o ouvinte geralmente nem percebe. A conversa continua no ritmo certo.

É assim que o WebRTC mantém o atraso baixo em uma rede ruim. Ele aceita uma pequena perda de qualidade em troca de um fluxo de áudio constante e ao vivo.

Se quisermos nos aprofundar em System Design de IA e ML e como Projetar um Agente de Voz em IA em Tempo Real, o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School cobre esses temas desde a base.

## O trabalho extra que o WebRTC faz pela voz

Além do UDP, o WebRTC oferece a um agente de voz muitos recursos que precisaríamos construir por conta própria com WebSocket.

**Cancelamento de eco (echo cancellation):** quando o agente fala pelo alto-falante do usuário, o microfone capta esse som novamente. Sem cancelamento de eco, o agente ouve sua própria voz e acha que o usuário está interrompendo. O WebRTC no navegador remove esse eco.

**Supressão de ruído e controle de ganho:** o WebRTC reduz o ruído de fundo e mantém a voz em um volume constante. Isso ajuda a etapa de reconhecimento de fala do agente.

**Adaptação à rede:** o WebRTC monitora quantos pacotes são perdidos e quanto tempo levam para chegar. Quando a rede piora, ele reduz a qualidade do áudio para manter o fluxo contínuo, e aumenta novamente quando a rede melhora. Isso se chama **controle de congestionamento (congestion control)**.

**Recuperação de áudio perdido:** o Opus pode adicionar um pouco de informação extra em cada pacote sobre o pacote anterior. Se um pacote se perder, o receptor consegue reconstruir uma versão aproximada dele a partir do pacote seguinte. Isso se chama **correção antecipada de erros (forward error correction)**.

**Descoberta de rota:** a maioria dos dispositivos fica atrás de um roteador doméstico ou de um firewall. O WebRTC usa servidores auxiliares chamados **STUN** e **TURN** para encontrar um caminho funcional. O STUN ajuda o dispositivo a descobrir seu endereço público, que é o endereço que o restante da internet vê, e o TURN retransmite o áudio quando um caminho direto não é possível.

Com WebSocket, a maioria desses recursos não está disponível. Podemos solicitar cancelamento de eco e supressão de ruído ao microfone do navegador, mas a temporização, o buffering, a recuperação de perdas e o ajuste à rede ficam todos por nossa conta.

Porém, o WebRTC também tem um custo. Ele possui muitas peças móveis: sinalização, servidores STUN e TURN, chaves de criptografia e servidores de mídia. É mais difícil de configurar e mais difícil de depurar do que um WebSocket. Além disso, no lado do servidor, precisamos de uma biblioteca WebRTC ou de um servidor de mídia que entenda tudo isso.

## WebRTC vs WebSocket

Vamos tabular as diferenças entre WebRTC e WebSocket para facilitar o entendimento e ajudar você a decidir qual usar conforme o seu caso de uso.

| Aspecto | WebSocket | WebRTC |
| --- | --- | --- |
| Construído sobre | TCP | UDP para áudio |
| Pacote perdido | Reenviado, e pacotes seguintes esperam | Ignorado, e a lacuna é preenchida |
| Atraso em rede ruim | Cresce com congelamentos e rajadas | Permanece baixo com pequena perda de qualidade |
| Limpeza de áudio | Apenas configurações de microfone do navegador | Cancelamento de eco e supressão de ruído |
| Temporização e reprodução | Trabalho por nossa conta | Jitter buffer integrado |
| Adaptação à rede | Trabalho por nossa conta | Controle de congestionamento integrado |
| Configuração | Simples, uma conexão | Sinalização, STUN, TURN, servidor de mídia |
| Melhor uso | Servidor para servidor, redes estáveis | Usuários em navegadores e aplicativos móveis |

**Mantenha-se atualizado:** inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Quando usar cada um

Agora, a pergunta é: qual devemos escolher para o nosso agente de voz em IA?

**Use WebRTC quando o áudio vier do dispositivo do usuário.** Um usuário em um celular ou notebook está em uma rede que não controlamos. Pode ser um Wi-Fi fraco, um trem em movimento ou uma rede móvel congestionada. Aqui, o WebRTC mantém o atraso baixo, remove o eco e lida com a perda de pacotes. É por isso que APIs de voz em tempo real costumam recomendar WebRTC para clientes em navegadores e aplicativos móveis.

**Use WebSocket quando o áudio trafegar entre servidores.** Digamos que nosso backend receba o áudio do usuário e o repasse para um modelo de fala na nuvem. Ambos os servidores estão em data centers com redes rápidas e estáveis. A perda de pacotes é muito rara, então o head-of-line blocking raramente atrapalha, e a simplicidade do WebSocket importa mais. É por isso que APIs de voz em tempo real costumam oferecer conexão WebSocket para comunicação servidor-servidor.

**Use WebSocket para chamadas telefônicas vindas de um provedor de telefonia.** Quando um usuário liga para um número de telefone, [a rede telefônica leva a chamada até o provedor de telefonia](/blog/chamadas-telefonicas-agentes-de-voz), que é uma empresa que conecta ligações telefônicas à internet. Esse provedor geralmente envia o stream de áudio da chamada ao nosso servidor via WebSocket. Aqui, a rede telefônica já transportou a chamada do usuário, e o último trecho ocorre entre dois servidores.

**Use WebSocket para um protótipo rápido.** Quando estamos construindo e testando uma ideia, o WebSocket permite colocar um agente de voz funcionando rapidamente. Mais tarde, quando usuários reais começarem a usá-lo em redes reais, podemos migrar a camada voltada ao usuário para WebRTC.

Uma arquitetura comum em produção usa ambos: WebRTC entre o usuário e nosso servidor de mídia, e WebSocket entre nosso servidor e os modelos de IA por trás dele.

Agora já entendemos como WebRTC e WebSocket se diferenciam para agentes de voz em IA, por que um pacote perdido os afeta de maneiras diferentes e quando usar cada protocolo.

## Perguntas Frequentes

### O que é head-of-line blocking?

Head-of-line blocking acontece quando um pacote perdido bloqueia todos os pacotes que vêm atrás dele. O WebSocket roda sobre TCP, e o TCP entrega pacotes em ordem, então ele segura os pacotes posteriores até que o perdido seja reenviado e chegue. Para um agente de voz, isso significa que o áudio congela por um instante e depois chega uma rajada de áudio antigo de uma vez.

### Como funciona a sinalização (signaling) do WebRTC?

A sinalização é a primeira etapa, na qual os dois lados trocam uma breve descrição da chamada, como qual formato de áudio usar e quais endereços de rede tentar. O WebRTC não define como a sinalização deve ocorrer. Por isso, ela normalmente é feita com uma requisição HTTP comum ou um WebSocket, e o áudio começa a fluir logo depois.

### Um agente de voz em IA pode usar WebRTC e WebSocket juntos?

Sim. Uma arquitetura comum em produção usa ambos. O WebRTC transporta o áudio entre o usuário e nosso servidor de mídia, pois a rede do usuário não está sob nosso controle. O WebSocket transporta o áudio entre nosso servidor e os modelos de IA por trás dele, pois servidores em data centers operam em redes rápidas e estáveis.

### Por que um agente de voz em IA precisa de cancelamento de eco?

Um agente de voz em IA precisa de cancelamento de eco porque o microfone capta a própria voz do agente saindo do alto-falante do usuário. Sem isso, o agente ouve a si mesmo e pensa que o usuário está interrompendo. O WebRTC no navegador remove esse eco, enquanto no WebSocket só conseguimos solicitar o cancelamento de eco ao microfone do navegador.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/webrtc-vs-websocket-for-voice-ai).
