---
title: "Sentence Chunking para TTS: como enviar saídas do LLM mais rápido para síntese de voz"
description: "O sentence chunking divide a saída do LLM em frases completas em tempo real e envia cada uma ao TTS, fazendo o agente falar logo após a primeira frase."
slug: sentence-chunking-para-tts
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/sentence-chunking-for-tts.webp
imageCaption: "Fluxo de sentence chunking conectando o streaming de tokens de um LLM à síntese de voz em tempo real"
comments: true
---

O sentence chunking envia a saída do LLM para o TTS mais rapidamente ao dividir a resposta em frases enquanto o LLM ainda a está escrevendo e enviar cada frase concluída imediatamente ao TTS, de modo que a voz comece a falar logo após a primeira frase, em vez de esperar pela resposta completa.

Neste artigo, vamos aprender como o sentence chunking alimenta o TTS com a saída do LLM de forma mais rápida. Também veremos por que esperar pela resposta inteira torna um agente de voz lento, como um buffer coleta tokens até que uma frase esteja completa, como o chunker encontra onde uma frase termina, como ele lida com casos complicados como "Dr." e "3.5", como o primeiro chunk é reduzido para começar a falar ainda mais cedo, e onde essa técnica funciona bem e onde falha.

Abordaremos os seguintes tópicos:

- O problema: a voz espera pela resposta completa
- O que é sentence chunking?
- Por que não enviar cada token para o TTS?
- Como o chunker funciona?
- Encontrando o fim de uma frase
- Os casos complicados
- Deixando o primeiro chunk menor
- Um passo a passo com números
- O que acontece quando o usuário interrompe?
- Onde funciona bem e onde falha

## O problema: a voz espera pela resposta completa

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema que nos ouve, pensa e fala de volta. A maioria dos agentes de voz funciona como um [pipeline de três partes](/blog/arquitetura-cascata-vs-speech-to-speech):

- **STT (Speech-to-Text):** transforma nossa voz em texto.
- **LLM (Large Language Model):** lê esse texto e escreve uma resposta.
- **TTS (Text-to-Speech):** transforma o texto da resposta em áudio falado.

O fluxo se parece com o diagrama abaixo:

```text
Nossa voz
    ↓
   STT
    ↓
   LLM
    ↓
   TTS
    ↓
Áudio que ouvimos
```

O LLM não escreve a resposta toda de uma vez. Ele escreve um token por vez. Um **token** é um pequeno pedaço de texto, normalmente uma palavra ou parte de uma palavra. Os tokens saem um após o outro, o que é chamado de **[streaming](/blog/token-streaming-em-llms)**.

Digamos que o LLM comece sua resposta assim:

"Claro, posso ajudar com isso. Seu pedido foi enviado ontem. Ele chegará até sexta-feira. ..."

Suponha que a resposta completa seja longa e que o LLM leve 3 segundos para escrever tudo. Se esperarmos pela resposta inteira e só então a enviarmos ao TTS, o usuário não ouve nada durante esses 3 segundos. Depois, o TTS ainda precisa de tempo para gerar o áudio. Em uma conversa, esse silêncio parece muito longo.

Porém, a primeira frase "Claro, posso ajudar com isso." fica pronta após uma fração de segundo. O TTS já poderia começar a falá-la enquanto o LLM ainda está escrevendo o restante.

O sentence chunking resolve esse problema.

## O que é sentence chunking?

**Sentence chunking é a etapa que coleta os tokens que saem do LLM, corta-os em frases completas assim que cada frase termina e envia cada frase para o TTS uma por uma.**

O trecho de código que faz isso é chamado de **chunker** (alguns frameworks o chamam de agregador ou tokenizador de frases).

Com o sentence chunking, o fluxo passa a ser assim:

```text
LLM escreve tokens
        ↓
Chunker coleta tokens
        ↓
Frase 1 está completa
        ↓
TTS fala a frase 1
```

E, enquanto o TTS está falando a frase 1, o LLM continua escrevendo a frase 2 e o chunker continua coletando os tokens. Isso significa que as três partes agora trabalham ao mesmo tempo, em vez de esperarem umas pelas outras.

As frases concluídas aguardam em uma fila, de modo que o TTS as fala exatamente na mesma ordem em que o LLM as escreveu. O usuário agora espera apenas pela primeira frase, não pela resposta completa.

## Por que não enviar cada token para o TTS?

Agora, surge a pergunta: se menor é mais rápido, por que não enviar cada token individualmente para o TTS no instante em que ele chega?

A resposta é que um TTS precisa de algum contexto para soar natural.

Vamos entender isso com um exemplo. Considere a palavra em inglês "read". Em "I read books every day", ela soa como "reed". Em "I read that book yesterday", ela soa como "red". Aqui, a palavra que decide a pronúncia aparece depois na frase. Se o TTS precisar falar "read" antes de ver o restante, ele pode facilmente escolher a pronúncia errada.

O mesmo vale para o tom da voz. Uma pergunta de sim ou não costuma subir a entonação no final, como em "Está pronto?". Uma afirmação simples geralmente desce no final. Se o TTS receber as palavras uma por uma, ele não sabe como a frase vai terminar e, portanto, não consegue planejar a subida e a descida da voz. Essa variação de entonação é chamada de **prosódia**.

Assim, temos dois extremos:

- **Enviar a resposta completa:** soa natural, mas o usuário espera tempo demais.
- **Enviar cada token:** começa rápido, mas soa quebrado.

Uma frase fica no meio-termo. Ela é curta o suficiente para ficar pronta rapidamente e carrega contexto suficiente para que o TTS a pronuncie de forma natural. É por isso que a frase é uma unidade comum para chunking.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Como o chunker funciona?

O chunker mantém um **buffer**, que é uma área temporária de armazenamento de texto.

Ele segue estas etapas:

**Etapa 1:** Um novo token chega do LLM, e o chunker o adiciona ao buffer.

**Etapa 2:** O chunker verifica se o buffer agora contém uma frase completa.

**Etapa 3:** Se sim, ele recorta essa frase, envia-a ao TTS e mantém o texto restante no buffer.

**Etapa 4:** Se não, ele aguarda o próximo token.

**Etapa 5:** Quando o LLM termina, tudo o que restou no buffer é enviado ao TTS como o último chunk, mesmo que não termine com ponto final.

Vamos ver o código de um chunker simples abaixo:

```python
def chunk_sentences(token_stream):
    buffer = ""
    for token in token_stream:
        buffer += token
        while True:
            end = find_sentence_end(buffer)
            if end == -1:
                break
            sentence = buffer[:end].strip()
            buffer = buffer[end:]
            yield sentence
    if buffer.strip():
        yield buffer.strip()
```

Aqui, temos um `buffer` que cresce conforme os tokens chegam. Após cada token, chamamos `find_sentence_end` para verificar se uma frase terminou. Se tiver terminado, recortamos a frase e fazemos `yield`, o que significa entregá-la imediatamente ao TTS sem interromper o laço. O texto que sobrou permanece no buffer para a próxima frase. Ao final, quando o LLM encerra, enviamos o texto restante para que as últimas palavras não se percam.

Agora, vamos ver como `find_sentence_end` funciona.

## Encontrando o fim de uma frase

A regra mais simples é: uma frase termina em um ponto final, ponto de interrogação ou ponto de exclamação.

Porém, precisamos ter cuidado. O chunker enxerga o texto token por token. Quando ele vê um ponto final, ainda não sabe o que vem a seguir. Por exemplo, "3." ainda pode se tornar "3.5". Por isso, um bom chunker espera mais um detalhe após a pontuação: um espaço, uma quebra de linha ou o fim da resposta. Só então ele decide que a frase realmente terminou.

Vamos ver um exemplo. Os tokens chegam assim:

```text
"Claro" "," " posso" " ajudar" " com" " isso" "." " Seu" ...
```

Aqui, podemos observar que:

- Quando `"."` chega, o buffer contém "Claro, posso ajudar com isso." O chunker ainda não corta.
- Quando `" Seu"` chega, o chunker vê que veio um espaço depois do ponto final. Agora ele recorta "Claro, posso ajudar com isso." e envia ao TTS.
- O buffer passa a guardar `" Seu"`, e o chunker começa a coletar a segunda frase.

Podemos escrever `find_sentence_end` assim:

```python
def find_sentence_end(text):
    for i, ch in enumerate(text):
        if ch in ".?!" and i + 1 < len(text) and text[i + 1].isspace():
            return i + 1
    return -1
```

Aqui, procuramos um ponto final, ponto de interrogação ou ponto de exclamação seguido por um espaço. Se encontrarmos, retornamos a posição logo após a pontuação. Se não, retornamos `-1`, indicando ao chunker que continue esperando.

Isso funciona perfeitamente para textos simples.

## Os casos complicados

Nem todo ponto final encerra uma frase. Se o chunker cortar no lugar errado, o TTS fala metade da frase, faz uma pausa e depois fala a outra metade, o que soa artificial.

Vamos ver os casos complicados mais comuns:

- **Abreviações:** "Dr. Sharma vai ligar para você." Se cortarmos depois de "Dr.", o TTS fala "Dr." isoladamente com uma pausa e depois "Sharma vai ligar para você." como uma nova frase.
- **Números decimais:** "O preço é 3.5 dólares." Aqui, o ponto em "3.5" não é seguido por espaço, então nossa regra simples já lida com isso.
- **Siglas e formas abreviadas:** "E.U.A.", "a.m.", "p.m." em uma frase como "A reunião é às 10 a.m. amanhã."
- **Endereços web e e-mails:** "Visite example.com para detalhes." Não há espaço depois do ponto, então nossa regra simples já trata esse caso.
- **Reticências:** "Bem... deixe-me verificar." Três pontos seguidos indicam uma pausa, e nem sempre o fim de uma frase.

Para lidar com isso, o chunker usa algumas regras extras:

- Mantém uma lista de abreviações comuns como "Dr.", "Mr.", "Mrs." e "etc." e não corta após elas.
- Aguarda a próxima palavra e verifica se ela começa com letra maiúscula antes de cortar, já que uma nova frase costuma começar com letra maiúscula.
- Trata um grupo de pontos como um único sinal de pontuação.

Nosso código atualizado com a regra de abreviações:

```python
ABBREVIATIONS = {"dr.", "mr.", "mrs.", "ms.", "etc."}

def find_sentence_end(text):
    for i, ch in enumerate(text):
        if ch in ".?!" and i + 1 < len(text) and text[i + 1].isspace():
            last_word = text[:i + 1].split()[-1].lower()
            if last_word in ABBREVIATIONS:
                continue
            return i + 1
    return -1
```

Aqui, antes de cortar, pegamos a última palavra antes da pontuação. Se ela estiver na nossa lista `ABBREVIATIONS`, ignoramos esse ponto e continuamos procurando. Agora, "Dr. Sharma vai ligar para você." permanece como uma única frase.

O segundo problema é o oposto: algumas frases demoram muito tempo para terminar. Um LLM pode escrever uma frase longa cheia de vírgulas, ou uma lista sem nenhum ponto final. Se o chunker esperar apenas por um ponto final, o TTS não recebe nada por muito tempo e o usuário volta a ouvir silêncio.

Para resolver isso, o chunker também possui um **comprimento máximo**. Se o buffer ficar longo demais sem um fim de frase, o chunker corta na última vírgula, ponto e vírgula ou dois-pontos presentes no buffer. Esses são pontos naturais de pausa, então a fala continua soando bem.

Da mesma forma, o chunker pode ter um **comprimento mínimo**. No meio de uma resposta, uma frase curta como "Ok." pode ser unida à frase seguinte, porque enviar muitos pedaços minúsculos ao TTS torna a fala entrecortada.

## Deixando o primeiro chunk menor

O usuário fica esperando em silêncio apenas [até o primeiro áudio começar](/blog/time-to-first-audio-agentes-voz). Depois disso, o TTS está ocupado falando e o LLM tem tempo para se manter à frente. Portanto, o primeiro chunk é o que mais importa para a velocidade. Os chunks seguintes só precisam ficar prontos antes que o áudio anterior termine de tocar.

Digamos que a primeira frase do LLM seja longa:

"Claro, verifiquei sua conta e posso ver que o seu pedido foi enviado ontem do nosso centro de distribuição."

Se esperarmos pelo ponto final, o usuário aguarda todos esses tokens. Em vez disso, o chunker pode cortar o primeiro chunk na primeira vírgula: "Claro," vai imediatamente para o TTS. O TTS começa a falar enquanto o restante da frase ainda está sendo escrito.

Por isso, uma abordagem comum é usar duas regras:

- **Para o primeiro chunk:** cortar cedo, em uma vírgula ou após um pequeno número de palavras, para começar a falar o mais rápido possível.
- **Para os chunks seguintes:** cortar em frases completas, para obter a voz mais natural.

O custo disso é que o primeiro trecho curto tem menos contexto, de modo que sua entonação pode ficar ligeiramente menos natural.

Para aprender como Projetar um Agente de Voz em IA em Tempo Real e dominar as Métricas de Desempenho de Inferência de LLMs que definem a rapidez com que ele começa a falar, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um passo a passo com números

A melhor forma de aprender isso é acompanhando um exemplo. Os números abaixo servem apenas para facilitar o entendimento; valores reais dependem do LLM, do TTS e do hardware.

Vamos assumir que:

- O LLM escreve cerca de 10 tokens a cada 0,1 segundo após o seu primeiro token.
- O [primeiro token](/blog/prefill-vs-decode-inferencia-llms) sai 0,3 segundo depois que o LLM recebe a pergunta.
- O TTS leva 0,2 segundo para começar a reproduzir o áudio depois de receber um chunk, independentemente do tamanho do chunk.
- A resposta tem três frases com cerca de 10 tokens cada.

**Sem chunking:**

- O LLM termina todos os 30 tokens em 0,3 + 0,3 = 0,6 segundo.
- O TTS recebe a resposta completa e começa a tocar em 0,6 + 0,2 = 0,8 segundo.
- O usuário espera 0,8 segundo pelo primeiro som.

**Com sentence chunking:**

- A primeira frase fica completa em cerca de 0,3 + 0,1 = 0,4 segundo.
- O TTS começa a reproduzi-la em 0,4 + 0,2 = 0,6 segundo.
- O usuário espera 0,6 segundo pelo primeiro som.

Aqui, o ganho parece pequeno porque nossa resposta é curta e o LLM é rápido. Agora, suponha que a resposta tenha dez frases. Sem chunking, o LLM termina 100 tokens em 0,3 + 1,0 = 1,3 segundo, e o usuário ouve o primeiro som em 1,5 segundo. Com chunking, o usuário ainda ouve o primeiro som em 0,6 segundo. Isso significa que a espera não cresce mais com o tamanho da resposta — ela depende apenas da primeira frase.

Para a resposta de dez frases, podemos ver a sobreposição no diagrama abaixo:

```text
Tempo (segundos) LLM                           TTS e alto-falante
0,3 a 0,4        escreve frase 1               aguardando
0,4 a 0,5        escreve frase 2               gera áudio da frase 1
0,5 a 0,6        escreve frase 3               gera áudio da frase 1
0,6 a 1,3        escreve frases 4 a 10         reproduz frase 1, depois 2 e assim por diante
```

E, enquanto a primeira frase está tocando — o que leva alguns segundos de fala —, o LLM geralmente já terminou de escrever as frases seguintes. Portanto, desde que o LLM escreva mais rápido do que a voz fala, o TTS não fica sem texto e não há pausas entre as frases.

Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como cada etapa se soma à espera.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## O que acontece quando o usuário interrompe?

Em uma conversa real, o usuário pode começar a falar enquanto o agente ainda está falando. Isso é chamado de **[barge-in](/blog/o-que-e-barge-in-agentes-de-voz)**.

Quando isso acontece, o agente precisa [parar de falar imediatamente](/blog/parar-fala-instantaneamente-agentes-voz). Com o sentence chunking, existem vários lugares onde a resposta antiga ainda está aguardando:

- Tokens dentro do buffer do chunker.
- Frases enviadas ao TTS, mas ainda não convertidas em áudio.
- Áudio gerado pelo TTS, mas ainda não reproduzido.

Assim, ao ocorrer uma interrupção, o agente precisa limpar todos eles: esvaziar o buffer, cancelar as requisições pendentes de TTS e parar o reprodutor de áudio. Se esquecermos o buffer, a resposta antiga acaba vazando depois que o usuário já iniciou um novo turno.

O chunking também ajuda aqui. Como a resposta já está dividida em frases, o agente consegue rastrear quais frases foram totalmente reproduzidas antes da interrupção. Ele pode salvar apenas essas no [histórico da conversa](/blog/memoria-em-agentes-de-ia), para que o LLM saiba [o que o usuário realmente ouviu](/blog/truncamento-de-contexto-interrupcao-voz).

## Onde funciona bem e onde falha

**Onde funciona bem:**

- Respostas longas, porque a espera depende apenas da primeira frase e não da resposta completa.
- Modelos de TTS que recebem uma frase completa como entrada e não aceitam um fluxo contínuo (stream) de texto ao vivo.

**Onde falha:**

- Respostas com muitas abreviações, números, endereços web ou código, em que pontos finais não indicam o fim de uma frase. A voz acaba pausando em pontos estranhos.
- Frases muito longas sem ponto final, nas quais o chunker precisa esperar ou recorrer ao corte em vírgulas.
- Respostas escritas em markdown, como listas com marcadores e títulos. Símbolos como `*` e `#` precisam ser removidos antes do TTS, caso contrário ele os lê em voz alta.
- Idiomas que não usam a mesma pontuação, como chinês ou japonês, que usam seu próprio símbolo de ponto final `。` e normalmente não colocam espaço depois dele. Nossa regra simples nunca encontra o fim da frase nesses idiomas, portanto o chunker precisa de regras específicas para cada idioma.
- Cada chunk é falado separadamente, então o TTS não enxerga a frase seguinte. O tom entre duas frases pode às vezes soar ligeiramente desconectado.

Alguns modelos de TTS mais recentes [aceitam texto em fluxo contínuo](/blog/streaming-tts-sintese-de-voz) e mantêm o contexto entre chunks por conta própria. Com eles, o chunker pode enviar pedaços menores sem perder a fluidez natural. Mas, mesmo nesses casos, a ideia continua a mesma: não esperar pela resposta inteira e começar a falar assim que houver texto suficiente para dizê-lo bem.

Agora já entendemos como o sentence chunking alimenta o TTS com a saída do LLM mais rápido, como o chunker encontra o fim de uma frase, como ele lida com casos complicados e por que o primeiro chunk é o que mais importa.

## Perguntas Frequentes

### Por que o chunker espera por um espaço após um ponto final?

Porque um ponto final sozinho não prova que a frase terminou. O chunker enxerga o texto token por token, então "3." ainda pode se tornar "3.5". Um bom chunker espera por mais um sinal após a pontuação — um espaço, uma quebra de linha ou o fim da resposta — e só então decide que a frase realmente acabou.

### O que acontece com o texto que resta no buffer quando o LLM termina?

Ele é enviado ao TTS como o último chunk. Quando o LLM finaliza, tudo o que restou no buffer segue para o TTS, mesmo que não termine com um ponto final. Isso garante que as últimas palavras da resposta não sejam perdidas.

### O que é prosódia e por que ela precisa de uma frase completa?

Prosódia é a subida e a descida da entonação da voz. Uma pergunta de sim ou não costuma subir no final, enquanto uma afirmação simples costuma descer no final. Se o TTS receber as palavras uma por uma, ele não sabe como a frase vai terminar e, por isso, não consegue planejar essa variação de tom.

### Ainda precisamos de sentence chunking com modelos de TTS que aceitam streaming de texto?

A ideia central permanece a mesma. Alguns modelos de TTS mais recentes aceitam texto como um fluxo ao vivo e mantêm o contexto entre chunks por conta própria. Com eles, o chunker pode enviar pedaços menores sem perder o ritmo natural. Ainda assim, não esperamos pela resposta completa: começamos a falar assim que existe texto suficiente para pronunciá-lo bem.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/sentence-chunking-for-tts).
