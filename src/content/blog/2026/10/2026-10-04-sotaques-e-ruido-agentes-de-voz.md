---
title: "Sotaques e Ambientes Ruidosos: como tornar agentes de voz resilientes no mundo real"
description: "Veja como agentes de voz lidam com sotaques e ruídos limpando o áudio, usando modelos ASR diversos e confirmando dados incertos com quem liga."
slug: sotaques-e-ruido-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/accents-and-noise-in-voice-agents.webp
imageCaption: "Arquitetura em camadas para tornar agentes de voz em IA resilientes a diferentes sotaques e ambientes ruidosos."
comments: true
---

Um agente de voz lida com sotaques e ambientes ruidosos limpando o som antes de escutá-lo, utilizando um modelo de reconhecimento de fala treinado em diversas vozes e tipos de ruído, e confirmando com quem liga sempre que não tiver certeza do que ouviu.

Neste artigo, vamos entender como um agente de voz enfrenta sotaques e ruído no mundo real. Veremos por que sotaques e barulho confundem o agente, como o áudio é tratado antes da transcrição, como o sistema evita confundir ruído de fundo com a fala do usuário, como o modelo de reconhecimento aprende a compreender múltiplas vozes, como o contexto e a pontuação de confiança ajudam a recuperar erros, e onde essa arquitetura funciona bem ou ainda enfrenta dificuldades.

Vamos abordar os seguintes tópicos:

- Como um agente de voz nos escuta
- Por que sotaques e ruído confundem um agente de voz
- Camada 1: Limpando o som antes de escutar
- Camada 2: Sabendo quando quem liga está realmente falando
- Camada 3: Um modelo de reconhecimento de fala que ouviu muitas vozes
- Camada 4: Usando o contexto para corrigir o que foi mal ouvido
- Camada 5: Confiança e confirmação
- Onde funciona bem e onde ainda falha

## Como um agente de voz nos escuta

Antes de entrar nos detalhes sobre sotaques e ruído, precisamos lembrar como um agente de voz funciona.

Um **[agente de voz](/blog/system-design-agente-de-voz-tempo-real)** é um sistema que conversa conosco por chamada telefônica ou aplicativo usando voz. Nós falamos, ele compreende, raciocina e responde falando.

A maioria dos agentes de voz segue um [pipeline](/blog/arquitetura-cascata-vs-speech-to-speech) como o ilustrado abaixo:

```text
Quem liga fala
      ↓
+-------------------------------+
| ASR (Speech to Text)          |
+-------------------------------+
      ↓
"Quero reservar uma mesa"
      ↓
+-------------------------------+
| LLM (pensa e responde)        |
+-------------------------------+
      ↓
"Claro, para quantas pessoas?"
      ↓
+-------------------------------+
| TTS (Text to Speech)          |
+-------------------------------+
      ↓
Quem liga ouve a resposta
```

Esse fluxo possui três componentes principais:

- **ASR (Automatic Speech Recognition)**: converte a voz de quem liga em texto.
- **LLM (Large Language Model)**: lê esse texto e decide o que responder.
- **TTS (Text to Speech)**: converte o texto da resposta novamente em voz.

Nesse pipeline, o [LLM](/blog/como-funciona-llm-large-language-model) nunca escuta o usuário diretamente. Ele lê apenas o texto entregue pelo ASR. Portanto, se o ASR escrever palavras erradas, o LLM responderá às palavras erradas.

Consequentemente, lidar com sotaques e ruído se resume principalmente a uma pergunta central: como garantir que o texto que chega ao LLM corresponda ao que o usuário realmente disse?

## Por que sotaques e ruído confundem um agente de voz

Suponha que um cliente diga "I want to cancel my order." ("Quero cancelar meu pedido.")

Observe três situações distintas:

**Situação 1:** O cliente está em uma sala silenciosa e fala com o sotaque que o ASR mais ouviu no treinamento. O ASR transcreve corretamente: "I want to cancel my order."

**Situação 2:** O cliente tem um sotaque que o ASR raramente ouviu. As vogais soam diferentes e algumas sílabas têm outra entonação. O ASR escreve: "I want to counsel my order." O LLM fica confuso.

**Situação 3:** O cliente está em uma rua movimentada. Um ônibus passa, uma buzina toca e alguém por perto conversa. O ruído encobre parte da palavra "order", e o ASR escreve: "I want to cancel my daughter." O LLM fica confuso novamente.

O ASR aprendeu a associar padrões sonoros a palavras ouvindo grandes volumes de fala gravada. Quando o padrão sonoro foge do que ele aprendeu — seja por causa de um sotaque ou pela mistura de barulho —, ele faz palpites. E alguns desses palpites saem errados.

O ruído ainda cria um segundo problema. O agente de voz precisa decidir [quando quem liga começou a falar e quando terminou](/blog/turn-taking-em-agentes-de-voz). Uma TV alta ou outra pessoa conversando por perto podem parecer que o usuário está falando. Com isso, o agente [interrompe a própria resposta](/blog/recuperacao-falsa-interrupcao-agentes-voz) ou responde a frases que o cliente jamais disse.

Logo, o desafio se divide em duas frentes:

- **Ouvir as palavras certas**, mesmo diante de um sotaque pouco familiar ou de som ruidoso.
- **Saber de quem é a voz** e identificar quando o usuário está falando de verdade.

Um agente de voz resolve isso combinando várias camadas, onde cada camada cuida de uma parte do problema. Vamos analisar cada camada em sequência.

## Camada 1: Limpando o som antes de escutar

A primeira camada atua sobre o áudio bruto, antes mesmo de ele chegar ao ASR.

**Supressão de Ruído (*Noise Suppression*)** é o processo de remover sons de fundo do áudio preservando a voz de quem fala.

Pense da seguinte forma: quando tentamos ouvir um amigo em um restaurante lotado, nosso cérebro foca na voz dele e joga o resto do barulho para segundo plano. A supressão de ruído busca fazer exatamente isso pelo agente de voz.

Métodos antigos recorriam a filtros simples. O zumbido constante de um ventilador permanece na mesma frequência, permitindo que um filtro corte aquela faixa. Mas isso falha diante de sons variáveis, como trânsito, choro de bebê ou outras pessoas conversando.

A supressão de ruído moderna usa uma pequena rede neural treinada com inúmeros pares de fala limpa e a mesma fala misturada com ruído. Ela aprende como soa uma voz humana e como soa o ruído. Ao receber um áudio novo, preserva a voz e reduz todo o resto.

Junto com a supressão de ruído, duas outras etapas de tratamento de áudio são padrão:

- **Cancelamento de Eco (*Echo Cancellation*)**: quando o usuário ativa o viva-voz, a própria voz do agente sai pelo alto-falante e volta para o microfone. Sem cancelamento de eco, o agente acha que sua própria voz é o usuário falando. O cancelamento de eco [remove a própria voz do agente](https://outcomeschool.com/blog/overlapping-speech-in-voice-agents) do áudio de entrada.
- **Controle Automático de Ganho (*Automatic Gain Control*)**: alguns usuários falam muito baixo, enquanto outros falam alto demais. Esse controle ajusta o volume para um nível estável, garantindo que o ASR receba áudio em uma faixa adequada de trabalho.

**Observação:** A limpeza precisa ser calibrada com cuidado. Se a supressão de ruído for agressiva demais, ela também apaga pedaços da voz humana, tornando as palavras mais difíceis de reconhecer, não mais fáceis. Por isso, o filtro é ajustado para eliminar o ruído sem degradar a fala.

Com o áudio limpo, vamos ver como o agente identifica quando o usuário está falando de fato.

## Camada 2: Sabendo quando quem liga está realmente falando

Aqui, o agente enfrenta o segundo problema: identificar exatamente quando o interlocutor começou a falar e quando parou.

É nessa etapa que entra o **VAD (Voice Activity Detection — Detecção de Atividade de Voz)**.

**O VAD é o componente do agente de voz que analisa o áudio diversas vezes por segundo para decidir se existe ou não uma voz humana presente.**

Um VAD simples apenas mede o volume do som. Se o som estiver alto, classifica como "fala". O problema é que, em um ambiente barulhento, um caminhão passando também faz barulho alto — e um VAD simples conclui erroneamente que o cliente está falando.

Um VAD mais avançado utiliza uma rede neural treinada para diferenciar fala humana de outros ruídos. Ele não pergunta apenas "Isso está alto?", mas sim "Isso soa como uma voz humana?". Assim, um caminhão passando ou uma porta batendo normalmente não disparam a detecção.

No entanto, uma TV ligada ou alguém conversando ao lado também produzem voz humana. Por isso, agentes de voz adicionam verificações extras antes de tratar um som como o turno de quem ligou:

- **Duração mínima de fala**: um som breve como "hã" ou uma tosse não deve fazer o agente parar de falar. O sistema aguarda até que a fala dure tempo suficiente antes de reagir.
- **Verificação das palavras**: o agente pode aguardar o ASR retornar palavras válidas antes de interromper sua própria resposta. Se o ASR não produzir nada útil, o agente continua falando.
- **Foco no locutor principal**: alguns sistemas são treinados para priorizar a voz mais próxima do microfone e ignorar vozes distantes ao fundo. Quem segura o telefone geralmente soa bem mais alto e nítido do que alguém do outro lado da sala.

Temos um artigo dedicado sobre [como um agente de voz diferencia uma interrupção real de uma tosse ou ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz) que aprofunda essas verificações.

Da mesma forma, o agente precisa determinar [quando o interlocutor terminou de falar](/blog/endpointing-em-agentes-de-voz). Em locais barulhentos, o som ambiente nunca chega ao silêncio absoluto. Por isso, o agente não pode esperar silêncio total; ele combina [o VAD e o significado das palavras juntos](/blog/deteccao-de-turno-silencio-vs-modelo) para concluir que a frase terminou.

É assim que o agente evita responder a ruídos. Agora, vamos olhar para o próprio modelo de ASR.

## Camada 3: Um modelo de reconhecimento de fala que ouviu muitas vozes

Limpar o áudio remove barulhos, mas não altera a maneira como uma pessoa fala. Por isso, o próprio ASR precisa ser capaz de compreender sotaques variados.

A melhor maneira de entender isso é com uma analogia.

Imagine uma criança que cresce ouvindo apenas pessoas de uma única região: ela terá dificuldade para entender alguém de outro lugar. Já uma criança que cresce convivendo com pessoas de diversas regiões compreende novos sotaques com muito mais facilidade.

Um modelo de ASR aprende da mesma maneira. Se for treinado quase exclusivamente em um sotaque, funcionará bem para aquele sotaque e mal para os demais. Se for treinado em muitos sotaques, atenderá bem um público muito mais diverso.

Veja as quatro principais formas de tornar um modelo de ASR robusto contra sotaques e ruído:

**1. Treinar em um conjunto grande e diverso de vozes**

Os dados de treinamento incluem falantes de diferentes idades, regiões e sotaques, gravados em aparelhos e microfones variados. O modelo Whisper da OpenAI, por exemplo, foi treinado com cerca de 680.000 horas de áudio em vários idiomas coletados da web, e a OpenAI relatou que essa escala e diversidade melhoraram significativamente a compreensão de sotaques e ruído de fundo. Mais variedade no treinamento significa menos vozes desconhecidas em produção.

**2. Adicionar ruído propositalmente durante o treinamento**

Essa técnica se chama **[Data Augmentation](https://outcomeschool.com/blog/data-augmentation)** (aumento de dados). Pegamos gravações limpas e geramos novas versões alteradas:

- Misturando sons de fundo como trânsito, conversas de cafeteria ou música.
- Simulando reverberação de uma sala grande com eco.
- Simulando o áudio comprimido de uma [linha telefônica de baixa qualidade](https://outcomeschool.com/blog/phone-audio-and-speech-recognition).
- Acelerando ou desacelerando levemente a fala.

Nesse processo, as palavras continuam iguais, mas o áudio fica mais difícil de decifrar. O modelo aprende que "cancelar meu pedido" em um quarto silencioso e "cancelar meu pedido" ao lado de uma avenida movimentada correspondem às mesmas palavras, lidando muito melhor com ruídos reais.

**3. Fazer fine-tuning com as vozes que o agente realmente vai ouvir**

Suponha que uma empresa opere um agente de voz para clientes de uma região com um sotaque bem característico. A empresa coleta gravações das próprias chamadas (com autorização), transcreve corretamente cada áudio e treina o modelo de ASR um pouco mais nesses dados. Isso é **[Fine-tuning](/blog/como-funciona-fine-tuning-llms)**. Depois desse ajuste, o modelo fica muito mais preciso nos sotaques, expressões e linhas telefônicas específicos daquela operação.

**4. Escolher o modelo adequado ao idioma e à região**

Muitos provedores de ASR oferecem configurações separadas por variante regional — por exemplo, inglês da Índia, do Reino Unido ou dos Estados Unidos, ou português do Brasil e de Portugal. Escolher a variante que corresponde ao público que liga costuma gerar resultados bem melhores do que uma configuração genérica única.

Assim o ASR se fortalece contra sotaques e ruído. Mas o que acontece quando ele ainda erra algumas palavras?

## Camada 4: Usando o contexto para corrigir o que foi mal ouvido

Nenhum ASR é perfeito. Algumas palavras sempre sairão incorretas. A camada seguinte usa o contexto para se recuperar desses erros.

**1. Informar ao ASR quais palavras esperar**

Muitos sistemas de ASR permitem enviar antecipadamente uma lista de termos relevantes. Essa técnica se chama **[Keyword Boosting](/blog/keyword-boosting-em-asr)**. Um agente de voz de farmácia, por exemplo, pode dar boost em nomes de medicamentos, enquanto o agente de um banco destaca os nomes de seus produtos financeiros.

Quando o som chega pouco nítido, o ASR tende a escolher esses termos esperados em vez de uma palavra comum com som parecido. Assim, o nome de um produto falado com sotaque forte tem muito mais chance de ser reconhecido corretamente. Embora aconteça dentro do ASR, o boosting funciona graças ao contexto fornecido previamente.

**2. Deixar o LLM usar o histórico da conversa**

O LLM enxerga toda a conversa, não apenas a última frase isolada. Por isso, frequentemente consegue deduzir a intenção correta mesmo quando uma palavra chega trocada.

Imagine que o agente perguntou: "Você deseja cancelar o seu pedido ou alterar a data de entrega?", e o ASR retornou "I want to counsel my order." A palavra "counsel" não faz sentido nesse contexto, enquanto "cancel" era exatamente uma das duas opções oferecidas. O LLM entende sem dificuldade que o cliente quis dizer "cancel".

Podemos reforçar esse comportamento diretamente no [system prompt](/blog/system-prompt-para-agentes-de-voz) do LLM, como no exemplo abaixo:

```text
O texto que você recebe vem de reconhecimento de fala e pode conter erros.
Palavras com sons parecidos podem ser trocadas. Use o contexto da conversa
para deduzir o que o interlocutor provavelmente quis dizer. Se não tiver
certeza, peça para repetir ou confirmar.
```

Dessa forma, avisamos ao LLM que a transcrição não é infalível e que ele não deve interpretar cada palavra literalmente sem considerar o contexto.

**Observação:** O LLM nunca deve adivinhar quando o risco de erro for alto. Corrigir "counsel" para "cancel" é seguro quando só existem duas opções claras. Adivinhar [um número de telefone ou um valor financeiro](/blog/dados-estruturados-em-agentes-de-voz), não. Para esses casos críticos, precisamos da próxima camada.

## Camada 5: Confiança e confirmação

Junto com o texto transcrito, muitos sistemas de ASR retornam uma **Pontuação de Confiança (*Confidence Score*)** — um número, geralmente entre 0 e 1, indicando o grau de certeza do ASR sobre aquelas palavras.

Por exemplo:

```text
Texto: "Meu número de conta é 4 5 8 2 7"
Confiança: 0.62
```

Aqui, a confiança é de apenas 0.62. Ruído ou um sotaque pouco familiar deixaram alguns dígitos incertos. Um número de conta precisa estar absolutamente exato, então o agente não pode simplesmente aceitá-lo sem validar.

O agente pode usar a pontuação de confiança para decidir como agir:

| Confiança | O que o agente faz |
| --- | --- |
| Alta | Aceita as palavras e segue a conversa |
| Média | Repete a parte importante e pede confirmação ao usuário |
| Baixa | Pede educadamente para o usuário repetir |

No nosso exemplo, a confiança está na faixa média, então o agente responde: "Entendi 4 5 8 2 7. Está correto?" Se o cliente disser que não, o agente pede novamente.

Temos um guia completo sobre [como um agente de voz confirma e corrige informações mal ouvidas](/blog/confirmacao-e-correcao-agentes-de-voz) cobrindo esse fluxo de ponta a ponta.

Quando o ruído está extremo, o agente também pode adaptar a forma como coleta a informação:

- Pedir ao usuário para soletrar um nome letra por letra, ou falar um dígito de cada vez.
- Pedir ao usuário para [digitar o número no teclado do telefone](/blog/dtmf-teclado-em-agentes-de-voz) em vez de falar. Os tons do teclado (DTMF) são muito mais fáceis de detectar em ambientes ruidosos do que dígitos falados.
- Sugerir educadamente que o usuário vá para um local mais silencioso.
- Após algumas tentativas sem sucesso, [transferir a chamada para um humano](/blog/transferencia-chamada-com-contexto-voz).

É dessa maneira que o agente impede que um detalhe mal compreendido se transforme em uma ação errada.

## Onde funciona bem e onde ainda falha

**Funciona muito bem quando:**

- O ruído é constante, como um ventilador, um motor ou o burburinho uniforme de uma multidão.
- O sotaque de quem liga está bem representado nos dados de treinamento do ASR.
- As palavras importantes são conhecidas previamente e recebem keyword boosting.
- O agente confirma dados críticos, como números e nomes.

**Ainda enfrenta dificuldades quando:**

- Outra pessoa fala alto bem ao lado do usuário, pois a voz dela soa igual à de um locutor legítimo.
- O sotaque é raro nos dados de treinamento e a empresa não dispõe de gravações para fazer fine-tuning.
- A qualidade da linha telefônica é muito ruim e [pedaços da fala se perdem na transmissão](https://outcomeschool.com/blog/packet-loss-concealment).
- Quem liga [mistura dois idiomas em uma mesma frase](/blog/troca-de-idioma-agentes-de-voz) e o ASR está configurado para apenas um idioma.
- O usuário fala nomes próprios, endereços ou termos raros, sobre os quais o ASR viu muito poucos dados.

Com isso, você agora entende como um agente de voz enfrenta sotaques e ambientes ruidosos em produção, como cada uma das cinco camadas colabora na solução e quais limites ainda exigem cuidado no projeto.

## Perguntas Frequentes

### A supressão de ruído pode piorar o reconhecimento de fala?

Sim. Se a supressão de ruído for forte demais, ela acaba removendo também partes da voz de quem está falando, tornando as palavras mais difíceis de transcrever em vez de facilitar. Por isso, o tratamento de áudio precisa ser calibrado para reduzir o ruído de fundo sem danificar o sinal da fala.

### Por que um agente de voz precisa de cancelamento de eco?

Quando o usuário usa o telefone no viva-voz, a própria voz do agente sai pelo alto-falante e entra novamente pelo microfone. Sem o cancelamento de eco, o agente interpreta a própria fala como se fosse o usuário falando. O cancelamento de eco remove a voz do próprio agente do áudio recebido.

### Como o data augmentation ajuda o reconhecimento de fala a lidar com ruído?

O data augmentation pega gravações limpas e cria versões mais desafiadoras misturando sons de trânsito ou cafeteria, adicionando eco de ambiente, simulando linhas telefônicas de baixa qualidade ou alterando levemente a velocidade da fala. Como o texto correto permanece o mesmo, o modelo aprende que uma frase dita em uma sala silenciosa e a mesma frase dita perto de uma avenida movimentada representam exatamente as mesmas palavras, melhorando sua performance em ambientes ruidosos reais.

### Por que um agente de voz deve pedir entrada pelo teclado em locais barulhentos?

Os tons gerados pelo teclado do telefone são muito mais fáceis de detectar com precisão em locais barulhentos do que dígitos falados. Por isso, quando o ruído ambiente está muito alto, pedir que o usuário digite o número no teclado evita que informações sensíveis — como o número de uma conta ou documento — sejam transcritas de forma incorreta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/accents-and-noise-in-voice-agents).
