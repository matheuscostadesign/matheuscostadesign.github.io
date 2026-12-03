---
title: "Detecção de Caixa Postal (AMD): como identificar secretárias eletrônicas automaticamente"
description: "Saiba como a detecção de caixa postal (AMD) analisa fala, silêncio, bipe e transcrição nos primeiros segundos da chamada para distinguir humanos de gravações."
slug: deteccao-de-caixa-postal-amd-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/answering-machine-detection.webp
imageCaption: "Fluxo de detecção de caixa postal (AMD) combinando regras de tempo, análise de áudio e transcrição em chamadas ativas."
comments: true
---

A detecção de caixa postal e secretária eletrônica é uma verificação que escuta os primeiros segundos de uma ligação telefônica ativa e decide se quem atendeu foi uma pessoa real ou uma saudação gravada. Ela analisa o padrão de fala e silêncio, escuta em busca do bipe e, às vezes, lê as palavras ditas, para que o sistema saiba se deve começar a conversar ou deixar um recado.

Neste artigo, vamos aprender como funciona a detecção de caixa postal e secretária eletrônica. Também veremos por que um sistema de chamadas precisa disso, como uma pessoa e uma máquina soam diferentes nos primeiros segundos, como regras simples de tempo identificam muitas gravações, como o bipe é encontrado, como modelos de IA e transcrições tornam a decisão mais precisa, além de onde a detecção funciona bem e onde ela falha.

Vamos abordar os seguintes tópicos:

- O que é Detecção de Secretária Eletrônica (AMD)?
- Por que precisamos da Detecção de Secretária Eletrônica?
- Como uma pessoa e uma máquina soam diferentes
- Abordagem 1: Regras de tempo sobre fala e silêncio
- Encontrando o bipe
- Abordagem 2: Um modelo de IA que escuta o áudio
- Abordagem 3: Lendo as palavras
- Velocidade vs precisão
- Onde ela falha
- Como um agente de voz a utiliza de ponta a ponta

## O que é Detecção de Secretária Eletrônica (AMD)?

**Detecção de Secretária Eletrônica, também chamada de AMD (Answering Machine Detection), é o processo de descobrir, nos primeiros segundos de uma ligação, se a chamada foi atendida por uma pessoa ao vivo ou por um sistema de caixa postal.**

Um sistema de caixa postal atende a ligação quando a pessoa não atende, reproduz uma saudação gravada e depois grava um recado. Todos nós já ouvimos uma saudação assim: "Oi, você ligou para Priya. Não posso atender sua ligação agora. Por favor, deixe um recado após o bipe."

Apenas a partir do som, o detector fornece uma dentre algumas respostas possíveis:

- **Humano (Human)**: uma pessoa real atendeu.
- **Máquina (Machine)**: uma saudação de caixa postal está tocando.
- **Máquina, saudação encerrada (Machine, greeting ended)**: a saudação terminou, geralmente com um bipe, e agora a caixa postal está gravando.
- **Fax**: uma máquina de fax atendeu.
- **Desconhecido (Unknown)**: o detector não conseguiu decidir a tempo.

## Por que precisamos da Detecção de Secretária Eletrônica?

Digamos que uma clínica use um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) para ligar para 1.000 pacientes e lembrá-los de suas consultas marcadas para amanhã.

Quando um paciente atende, o agente de voz precisa conversar com ele e responder às suas dúvidas.

Quando uma caixa postal atende, o agente de voz precisa fazer outra coisa. Ele deve aguardar o bipe e deixar uma mensagem curta, ou desligar e tentar novamente mais tarde.

Sem detecção, o sistema precisa adivinhar, e ambos os palpites falham:

- Se sempre começar a falar, o agente de voz fala enquanto a saudação ainda está tocando. A caixa postal só grava após o bipe, então o paciente depois ouve apenas a segunda metade da mensagem.
- Se sempre esperar por um bipe, uma pessoa real diz "Alô?" e ouve silêncio porque o sistema está esperando um bipe que nunca vai chegar. A pessoa desliga.

Portanto, o sistema precisa saber quem atendeu e precisa saber rápido. É aí que entra a Detecção de Secretária Eletrônica (AMD).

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

## Como uma pessoa e uma máquina soam diferentes

Antes de mergulhar nas abordagens, precisamos entender a principal diferença da qual todas as abordagens dependem.

Quando uma pessoa atende o telefone, normalmente diz algo curto e para para nos esperar, como abaixo:

```text
"Alô?"  ->  silêncio (esperando quem ligou falar)
```

Quando uma caixa postal atende, ela reproduz uma saudação longa sem parar para esperar ninguém, como abaixo:

```text
"Oi, você ligou para Priya. Não posso atender agora. Deixe um recado após o bipe."  ->  bipe
```

Ou seja, uma pessoa fala brevemente e depois fica em silêncio. Uma máquina fala por um longo tempo e depois emite um bipe.

O detector transforma essa diferença em uma decisão. Vamos ver como.

## Abordagem 1: Regras de tempo sobre fala e silêncio

Essa abordagem é rápida e barata, e ainda é amplamente utilizada.

Primeiro, o detector divide o áudio recebido em pedaços minúsculos chamados [frames](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes), frequentemente de 10 a 20 milissegundos cada. Para cada frame, ele mede o quão alto é o som. Essa intensidade sonora é chamada de energia.

- Se a energia estiver acima de um limite, o frame é marcado como **fala**.
- Se a energia estiver abaixo desse limite, o frame é marcado como **silêncio**.

Agora, o detector não enxerga mais áudio. Ele enxerga uma linha do tempo de fala e silêncio, como abaixo:

```text
silêncio | fala | silêncio | fala | fala | silêncio | ...
```

Em seguida, ele aplica um conjunto de regras simples de tempo sobre essa linha do tempo.

Para fins de exemplo, vamos observar as regras no módulo AMD do Asterisk, um popular sistema telefônico de código aberto. Suas configurações padrão são as seguintes:

| Configuração | Valor padrão | O que significa |
| --- | --- | --- |
| Silêncio inicial | 2500 ms | Maior silêncio permitido antes que alguém fale |
| Saudação | 1500 ms | Maior duração que uma saudação pode ter antes de ser considerada máquina |
| Silêncio após saudação | 800 ms | Silêncio após uma saudação indicando que uma pessoa está aguardando |
| Tempo total de análise | 5000 ms | Tempo máximo permitido para decidir |
| Tamanho mínimo de palavra | 100 ms | Menor rajada de fala contada como uma palavra |
| Silêncio entre palavras | 50 ms | Menor intervalo que separa duas palavras |

E as regras funcionam assim:

- Se ninguém falar por mais de 2,5 segundos, decide por **Máquina**, porque uma pessoa que atende o telefone geralmente fala rápido.
- Se a primeira saudação continuar por mais de 1,5 segundo, decide por **Máquina**, porque "Alô?" é curto e uma saudação gravada é longa.
- Se a saudação tiver palavras demais, decide por **Máquina**. Uma palavra aqui é qualquer rajada de fala de pelo menos 100 ms, e duas palavras são separadas por uma pausa de pelo menos 50 ms.
- Se uma saudação curta for seguida por 0,8 segundo de silêncio, decide por **Humano**, porque a pessoa parou para nos esperar.
- Se 5 segundos se passarem sem nenhum dos casos acima, ele desiste e retorna **Desconhecido**.

A melhor maneira de aprender isso é analisando um exemplo.

**Ligação 1:** Uma pessoa atende.

- 0,0 s a 0,4 s: silêncio. Está abaixo do limite de 2,5 segundos.
- 0,4 s a 0,9 s: fala, "Alô?". É uma palavra curta, de 0,5 segundo.
- 0,9 s a 1,7 s: silêncio por 0,8 segundo.

Uma saudação curta seguida por 0,8 segundo de silêncio. A decisão é **Humano** em 1,7 segundo.

**Ligação 2:** Uma caixa postal atende.

- 0,0 s a 0,6 s: silêncio. Também está abaixo do limite.
- A partir de 0,6 s: fala, "Oi, você ligou para Priya...". A fala continua sem parar.
- Em 2,1 s, a saudação já durou 1,5 segundo.

A saudação é longa demais. A decisão é **Máquina** em 2,1 segundos.

É assim que regras simples de tempo capturam muitas caixas postais em dois ou três segundos, sem ler nenhuma palavra.

O problema dessa abordagem é que ela olha apenas para volume e tempo. Uma pessoa que atende com uma frase longa parece uma máquina, e uma caixa postal com uma saudação muito curta parece uma pessoa. Vamos primeiro ver como o bipe é encontrado e depois veremos como as próximas abordagens resolvem esse problema.

## Encontrando o bipe

Saber que uma máquina atendeu é apenas metade do trabalho. Para deixar um recado, precisamos começar a falar após o bipe, ou a primeira parte da nossa mensagem será perdida.

Então, como o detector consegue encontrar o bipe? A resposta é que um bipe é um som simples.

A fala humana é uma mistura de muitas frequências que mudam a todo instante. Frequência significa o quão rápido a onda sonora sobe e desce, e é medida em Hertz (Hz). Um bipe é diferente. Ele é uma única frequência constante, sustentada por uma fração de segundo ou mais.

No áudio recebido, o detector faz o seguinte:

- Separa cada frame de áudio em suas frequências, para ver quanto de cada frequência está presente.
- Verifica se quase toda a energia está concentrada em uma única frequência.
- Verifica se essa mesma frequência permanece constante ao longo de vários frames seguidos.

Se ambas as verificações passarem, é um bipe. Temos um artigo detalhado sobre [como a entrada via teclado DTMF funciona em um agente de voz](/blog/dtmf-teclado-em-agentes-de-voz) que explica como esse mesmo tipo de verificação de tom puro encontra pressionamentos de tecla em uma chamada.

A frequência do bipe não é fixa. Diferentes sistemas de caixa postal usam tons diferentes, e algumas saudações terminam sem bipe algum. Por isso, um bom detector de bipe não procura por uma única frequência exata. Ele procura por qualquer tom puro e constante. Se nenhum bipe vier, ele aguarda um silêncio prolongado após a saudação e trata esse silêncio como o fim da saudação.

É por isso que muitos detectores reportam dois resultados diferentes para máquina: um quando descobrem pela primeira vez que é uma máquina, e outro quando a saudação terminou e chegou o momento certo de começar a falar.

A mesma ideia funciona para máquinas de fax. Uma máquina de fax que atende uma ligação envia um tom agudo, longo e constante em 2100 Hz. O detector procura esse tom puro e retorna **Fax**.

## Abordagem 2: Um modelo de IA que escuta o áudio

Agora vamos ver como a próxima abordagem resolve o problema das regras de tempo. Regras de tempo usam apenas volume e duração, mas o som carrega muito mais informação do que isso.

Uma saudação gravada geralmente soa mais limpa e uniforme do que uma voz ao vivo, com um ritmo constante, porque costuma ter sido gravada em uma sala silenciosa. Uma pessoa real ao telefone tem ruído de fundo, respiração e um ritmo irregular e natural.

Assim, em vez de escrever regras manualmente, podemos treinar um modelo para aprender essas diferenças a partir de exemplos.

Primeiro, coletamos milhares de aberturas de chamadas gravadas, cada uma rotulada como humano ou máquina.

Depois, transformamos os primeiros segundos de cada chamada em números que descrevem o som. Uma escolha comum é o espectrograma, que funciona como uma imagem do áudio mostrando quais frequências estão presentes em cada instante.

Em seguida, treinamos um classificador com esses exemplos. Um classificador é um modelo que coloca uma entrada em um dentre alguns grupos. Aqui, os grupos são humano e máquina.

Por fim, em uma ligação ao vivo, o modelo analisa o áudio que chega a cada fração de segundo e gera uma pontuação, por exemplo "92% máquina". Quando a pontuação ultrapassa um limiar definido, o detector toma a decisão.

O modelo aprende padrões difíceis de escrever como regras, como a qualidade limpa de uma gravação ou a forma como a entonação de uma pessoa sobe ao dizer "Alô?". Por isso, ele costuma ser mais preciso do que regras simples de tempo nos casos difíceis. Temos um artigo detalhado sobre [como diferem a detecção de turno baseada em silêncio e baseada em modelo](/blog/deteccao-de-turno-silencio-vs-modelo) que aborda o mesmo trade-off ao decidir quando um usuário terminou de falar.

Contudo, uma pessoa que diz "Alô, aqui é o Rahul falando, como posso ajudar?" faz uma saudação longa e clara, e isso ainda pode confundir o modelo.

## Abordagem 3: Lendo as palavras

O problema do modelo de áudio é que ele não entende as palavras. A próxima abordagem resolve isso usando o que os agentes de voz modernos já possuem: um modelo de Speech-to-Text (STT).

Um modelo de Speech-to-Text converte o áudio falado em texto conforme o áudio chega. Então, enquanto a saudação está tocando, o agente de voz já tem o texto dela.

Agora, o detector pode ler as palavras. Saudações de caixa postal usam frases comuns:

- "Você ligou para..."
- "Não posso atender sua ligação agora."
- "Por favor, deixe um recado após o sinal."
- "A pessoa para quem você está ligando não está disponível."

Uma pessoa ao vivo geralmente diz "Alô?", "Sim?", "Quem fala?", ou o próprio nome.

O texto pode ser verificado de duas maneiras:

- **Correspondência por palavras-chave**: busca frases conhecidas de caixa postal. É rápida, mas deixa escapar saudações que usam outras palavras.
- **Um classificador com LLM**: envia a transcrição para um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) com uma instrução curta, como abaixo:

```text
Aqui está o que foi dito quando uma ligação telefônica foi atendida:
"Oi, você ligou para Priya. Não posso atender sua ligação agora."
Esta ligação foi atendida por uma pessoa real ou por uma caixa postal?
Responda com uma palavra: humano ou caixa_postal.
```

Aqui, o LLM lê o significado das palavras, não apenas expressões exatas. Ele consegue perceber que "Desculpe não poder atender, mande um recado" também é uma caixa postal, mesmo sem conter as palavras exatas "deixe uma mensagem".

O problema dessa abordagem é o tempo. O Speech-to-Text precisa de um instante para produzir as palavras, e o LLM precisa de um instante para responder. Por isso, na prática, muitos sistemas combinam as abordagens: regras de tempo e o detector de bipe fornecem uma primeira resposta rápida, e a transcrição a confirma ou corrige.

Para aprender Engenharia de Prompt, Fundamentos de LLM e como Projetar um Agente de Voz em IA em Tempo Real que combina Speech-to-Text com um LLM, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Velocidade vs precisão

Todo detector enfrenta um trade-off. Se decidir rápido demais, ouviu muito pouco, então comete mais erros. Se esperar mais, fica mais preciso, mas a pessoa do outro lado fica esperando em silêncio. Com as configurações padrão que vimos antes, um detector baseado em regras de tempo pode levar até 5 segundos para decidir.

E esperar em silêncio custa caro. Quando uma pessoa diz "Alô?" e não ouve nada por dois ou três segundos, muitos acham que é uma ligação de spam e desligam.

É por isso que os sistemas oferecem duas maneiras de executar a detecção:

- **Bloqueante (Blocking)**: a ligação espera até que o detector decida, e só então o agente de voz começa a falar. É simples, mas a pessoa ouve silêncio durante a detecção.
- **Em segundo plano (Background)**: o agente de voz inicia a conversa imediatamente, e o detector continua escutando em segundo plano. Quando decide por "Máquina", o sistema interrompe a conversa e muda para o fluxo de caixa postal.

O modo em segundo plano oferece uma experiência melhor para pessoas reais, porque elas [ouvem uma resposta rapidamente](/blog/time-to-first-audio-agentes-voz). O custo é que, em uma caixa postal, o agente de voz às vezes fala algumas palavras por cima da saudação antes que o detector tome a decisão.

## Onde ela falha

Nenhum detector é perfeito, porque pessoas e saudações nem sempre seguem o padrão habitual.

**Uma pessoa soa como uma máquina:**

- Uma pessoa atende com uma frase longa: "Bom dia, Sharma Eletrônicos, Rahul falando, em que posso ajudar?"
- Uma pessoa atende enquanto conversa com alguém no mesmo ambiente.

**Uma máquina soa como uma pessoa:**

- Uma saudação muito curta: "Priya. Deixe recado." Isso é tão curto quanto uma pessoa dizendo alô.
- Uma saudação que começa com "Alô?" e depois faz uma pausa antes do restante da mensagem.
- Uma mensagem da operadora telefônica, como "O número discado não está disponível."

**O bipe é difícil de encontrar:**

- A saudação termina sem bipe.
- Música de fundo na saudação contém tons constantes que parecem um bipe.

Aqui podemos perceber que cada abordagem corrige alguns desses casos. Regras de tempo falham em saudações humanas longas. O modelo de áudio lida com parte delas. A transcrição captura muitas das demais, porque "Rahul falando, em que posso ajudar" não significa "deixe um recado".

Quando o detector ainda não consegue decidir, ele retorna **Desconhecido (Unknown)**, e o sistema precisa escolher um comportamento padrão seguro. Uma escolha comum é tratar Desconhecido como humano, porque desligar na cara de uma pessoa real é pior do que falar com uma gravação por alguns segundos.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como um agente de voz a utiliza de ponta a ponta

Agora, vamos ver o fluxo completo para uma ligação ativa, como abaixo:

```text
          O agente de voz disca o número
                        ↓
              O outro lado atende
                        ↓
    O detector escuta os primeiros segundos
   (regras de tempo + modelo de áudio + texto)
                        ↓
         +--------------+--------------+
         ↓              ↓              ↓
       Humano        Máquina          Fax
         ↓              ↓              ↓
     Inicia a       Aguarda o       Desliga
     conversa    bipe ou silêncio
                        ↓
                Deixa um recado
               curto, ou desliga
               e tenta mais tarde
```

Aqui, o detector combina as três abordagens. As regras de tempo fornecem um palpite inicial rápido, o modelo de áudio adiciona uma pontuação e a transcrição confirma a decisão. O resultado define o caminho da ligação.

Dessa forma, a clínica do nosso exemplo pode ligar para 1.000 pacientes, conversar com todos os que atenderem e deixar um lembrete completo para todos os que não atenderem. Temos um artigo detalhado sobre [como funciona um agente de voz ativo (outbound)](/blog/agentes-de-voz-ativos-outbound) que cobre toda a ligação, da discagem até o salvamento do resultado, de ponta a ponta.

Agora já entendemos o que é a detecção de caixa postal e secretária eletrônica, como ela funciona e onde é utilizada.

## Perguntas Frequentes

### A detecção de secretária eletrônica precisa de Speech-to-Text?

Não. Regras simples de tempo sobre fala e silêncio, junto com um detector de bipe, olham apenas para volume, tempo e frequência, e capturam muitas caixas postais em dois ou três segundos sem ler nenhuma palavra. O Speech-to-Text é adicionado quando queremos que a transcrição confirme ou corrija essa primeira resposta rápida.

### Quanto tempo a detecção de secretária eletrônica leva para decidir?

Geralmente leva alguns segundos. Regras de tempo detectam muitas caixas postais em dois ou três segundos. Com as configurações padrão do módulo AMD no Asterisk, o detector pode levar até 5 segundos e, se ainda não tiver resposta até lá, retorna Desconhecido (Unknown).

### O que um agente de voz deve fazer quando o resultado da detecção é Desconhecido (Unknown)?

Ele deve escolher um comportamento padrão seguro. Uma escolha comum é tratar Desconhecido como humano e iniciar a conversa, porque desligar na cara de uma pessoa real é pior do que falar com uma gravação por alguns segundos.

### O que acontece se a saudação da caixa postal não tiver bipe?

Nesse caso, o detector aguarda um silêncio prolongado após a saudação. Diferentes sistemas de caixa postal usam tons diferentes, e algumas saudações terminam sem bipe algum, então um bom detector trata um silêncio longo após a saudação como o fim dela e o momento certo para começar a falar.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/answering-machine-detection).
