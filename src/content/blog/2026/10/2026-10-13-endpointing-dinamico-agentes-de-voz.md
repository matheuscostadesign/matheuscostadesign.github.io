---
title: "Endpointing Dinâmico: como agentes de voz se adaptam ao ritmo de fala do usuário"
description: "Entenda como o endpointing dinâmico aprende as pausas de cada usuário e ajusta o tempo de espera em agentes de voz para evitar cortes e respostas lentas."
slug: endpointing-dinamico-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/dynamic-endpointing.webp
imageCaption: "Fluxo de endpointing dinâmico adaptando o tempo de espera ao ritmo de fala de diferentes usuários em agentes de voz"
comments: true
---

O endpointing dinâmico se adapta à velocidade com que um usuário fala aprendendo a duração das pausas normais daquela pessoa e ajustando quanto tempo o assistente de voz espera em silêncio antes de decidir que o usuário terminou de falar. Quem fala rápido recebe uma espera curta, e quem fala devagar recebe uma espera mais longa.

Neste artigo, vamos aprender como o endpointing dinâmico se adapta ao ritmo de fala do usuário. Também veremos o que é endpointing, por que um temporizador de silêncio fixo falha para pessoas que falam rápido ou devagar, como o sistema aprende as pausas do usuário e as transforma em um tempo de espera, como o significado da frase altera esse tempo de espera e onde essa técnica funciona bem ou falha.

Vamos abordar os seguintes tópicos:

- O que é endpointing?
- O problema de um temporizador de silêncio fixo
- O que é endpointing dinâmico?
- Como o sistema mede a velocidade com que o usuário fala?
- Transformando pausas em tempo de espera
- Um endpointer dinâmico simples em código
- Um passo a passo detalhado
- Usando também o significado da frase
- Onde funciona bem e onde falha

## O que é endpointing?

Quando conversamos com um assistente de voz, ele precisa responder a uma pergunta repetidas vezes: "O usuário terminou de falar ou está apenas fazendo uma pequena pausa?"

**Endpointing é o processo de decidir o ponto exato no tempo em que o usuário terminou de falar, para que o assistente de voz possa iniciar sua resposta.**

Assim que o sistema encontra esse ponto final, ele envia o que o usuário disse para o LLM (Large Language Model) e o assistente prepara a resposta.

Um **turno** (*turn*) é um trecho completo de fala de um interlocutor antes que o outro responda. Portanto, [endpointing](/blog/endpointing-em-agentes-de-voz) significa encontrar o fim do turno do usuário.

Digamos que estamos falando com um assistente de voz assim:

"Reserve uma mesa para duas pessoas... às 20h."

Aqui existe um pequeno silêncio depois de "pessoas". O assistente precisa decidir se "Reserve uma mesa para duas pessoas" já é o pedido completo ou se ainda vêm mais palavras. Se decidir cedo demais, ele nos interrompe. Se decidir tarde demais, ficamos em silêncio esperando uma resposta.

O endpointing é um equilíbrio entre dois erros:

- **Cortar o usuário:** O assistente responde enquanto o usuário ainda está [no meio de uma frase](/blog/por-que-agentes-de-voz-cortam-usuarios).
- **Responder devagar demais:** O usuário já terminou, mas o assistente continua esperando, deixando a conversa arrastada.

Temos um artigo detalhado sobre [como construir um orçamento de latência para agentes de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz), que explica como essa espera se encaixa em todas as demais etapas da resposta.

## O problema de um temporizador de silêncio fixo

A maneira mais simples de fazer endpointing é usar um temporizador de silêncio fixo.

O sistema usa um componente chamado **Detector de Atividade de Voz** (*Voice Activity Detector* — VAD). O VAD escuta o áudio e nos informa, a cada pequena fatia de tempo, se alguém está falando ou não. Quando o VAD indica "sem fala", um temporizador começa a contar. Se o silêncio durar mais do que um limite fixo — por exemplo, 800 milissegundos — o sistema decide que o usuário terminou.

Porém, surgem problemas porque as pessoas não falam na mesma velocidade.

Suponha que temos dois usuários, com números apenas para fins de exemplo:

- **Usuário A** fala rápido. As pausas normais entre as palavras do Usuário A giram em torno de 200 milissegundos.
- **Usuário B** fala devagar. As pausas normais entre as palavras do Usuário B ficam em torno de 700 milissegundos e, às vezes, chegam a 900 milissegundos quando está pensando.

Agora, vamos aplicar o mesmo limite fixo de 800 milissegundos para ambos os usuários.

Para o Usuário A, o assistente espera 800 milissegundos após cada pedido, embora um silêncio de 400 milissegundos já seja muito longo para ele. O assistente parece lento para o Usuário A.

Para o Usuário B, uma [pausa normal para pensar](/blog/pausas-longas-em-agentes-de-voz) de 900 milissegundos ultrapassa o limite de 800 milissegundos. O assistente decide que o Usuário B terminou e responde no meio da frase. O Usuário B acaba sendo interrompido.

Portanto, um único valor fixo não serve para ambos os usuários. Se diminuirmos o limite, o Usuário B é cortado com ainda mais frequência. Se aumentarmos o limite, o Usuário A espera ainda mais. O problema dessa abordagem é tratar todos os usuários da mesma forma. Vamos ver como a próxima abordagem resolve isso.

## O que é endpointing dinâmico?

É aqui que o endpointing dinâmico entra em cena.

**Endpointing dinâmico é uma forma de realizar endpointing em que o tempo de espera não é fixo. O sistema altera o tempo de espera com base em como o usuário atual está falando e no que ele disse até o momento.**

A palavra **dinâmico** significa variável. No endpointing fixo, o tempo de espera é igual para todos. No endpointing dinâmico, o tempo de espera muda de usuário para usuário e até de um momento para outro com o mesmo usuário.

A ideia central é a seguinte: um silêncio só é "longo" ou "curto" quando comparado às pausas normais daquele usuário. Para o Usuário A, um silêncio de 500 milissegundos é muito longo. Para o Usuário B, o mesmo silêncio de 500 milissegundos é uma pausa normal entre duas palavras.

Assim, em vez de perguntar "O silêncio passou de 800 milissegundos?", o sistema pergunta "O silêncio ficou muito mais longo do que as pausas normais deste usuário?".

Vamos entender primeiro a parte da velocidade e, em seguida, a parte do significado.

## Como o sistema mede a velocidade com que o usuário fala?

Antes de calcular o tempo de espera, precisamos saber como o sistema mede a velocidade de fala de um usuário.

Existem dois sinais comuns:

- **Duração das pausas:** O tempo dos pequenos silêncios entre palavras enquanto o usuário ainda está falando.
- **Taxa de fala (speaking rate):** Quantas palavras ou sílabas o usuário pronuncia por segundo.

Ambos os sinais estão conectados. Quem fala rápido pronuncia mais palavras por segundo e faz pausas curtas. Quem fala devagar pronuncia menos palavras por segundo e faz pausas mais longas.

Neste artigo, vamos focar na duração das pausas, porque ela se conecta diretamente ao temporizador de silêncio. O temporizador mede silêncio e a duração da pausa também é silêncio. Assim, comparamos silêncio com silêncio. A taxa de fala pode ser usada da mesma maneira: uma taxa mais alta gera um tempo de espera menor, e uma taxa mais baixa gera um tempo de espera maior.

O sistema coleta as pausas da seguinte forma:

- O VAD marca cada fatia de áudio como fala ou sem fala.
- Toda vez que o usuário para por um breve momento e depois continua falando, o sistema registra a duração daquele silêncio.
- Essas são as **pausas intrafrase** (*in-sentence pauses*). São pausas que não encerraram o turno, pois o usuário continuou falando logo depois delas.

Perceba que essas pausas mostram exatamente como é uma pausa normal de "ainda não terminei" para aquele usuário.

O sistema guarda apenas as pausas mais recentes — por exemplo, as últimas 5 pausas. Dessa forma, se o usuário acelerar ou desacelerar ao longo da conversa, o sistema acompanha essa mudança.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Transformando pausas em tempo de espera

Agora temos uma lista com as pausas recentes do usuário. O próximo passo é transformar essa lista em um tempo de espera.

Podemos fazer isso em três etapas.

**Passo 1:** Calculamos a média das pausas recentes. Essa é a pausa normal do usuário.

**Passo 2:** Multiplicamos a média por um fator, por exemplo, 2. Isso nos dá o tempo de espera. A ideia é que o usuário só terminou quando o silêncio for claramente mais longo do que uma pausa normal — neste caso, duas vezes mais longo.

**Passo 3:** Mantemos o tempo de espera dentro de um limite mínimo e máximo, por exemplo, entre 300 milissegundos e 2000 milissegundos.

A fórmula fica assim:

**tempo_espera = clamp(pausa_media * 2, 300, 2000)**

Aqui, `clamp` significa "manter o valor dentro dos limites". Se o valor ficar abaixo de 300, usamos 300. Se ficar acima de 2000, usamos 2000. Caso contrário, usamos o próprio valor calculado.

Por que precisamos desses limites?

- O **limite mínimo** nos protege contra responder rápido demais. Mesmo para quem fala muito rápido, um silêncio de 100 milissegundos é curto demais para tomar uma decisão.
- O **limite máximo** nos protege contra esperar para sempre. Mesmo para quem fala muito devagar, o assistente precisa responder em algum momento.

Em vez de uma média simples, alguns sistemas usam uma média móvel que dá mais peso às pausas mais recentes, e outros definem o tempo de espera um pouco acima da maior pausa recente. A ideia permanece a mesma: o tempo de espera cresce e diminui acompanhando as pausas normais do usuário.

Resta uma dúvida. O que acontece bem no início da conversa, quando o sistema ainda não observou nenhuma pausa? O sistema começa com um tempo de espera padrão — por exemplo, 800 milissegundos — e muda para o tempo aprendido assim que coleta algumas pausas.

## Um endpointer dinâmico simples em código

Vamos ver o código de um endpointer dinâmico simples em Python. Ele foi mantido enxuto apenas para facilitar o entendimento.

Podemos escrever o código assim:

```text
from collections import deque

class DynamicEndpointer:
    def __init__(self):
        self.pauses = deque(maxlen=5)
        self.default_wait = 800
        self.multiplier = 2
        self.min_wait = 300
        self.max_wait = 2000

    def add_pause(self, pause_ms):
        self.pauses.append(pause_ms)

    def waiting_time(self):
        if len(self.pauses) < 3:
            return self.default_wait
        average = sum(self.pauses) / len(self.pauses)
        wait = average * self.multiplier
        return max(self.min_wait, min(wait, self.max_wait))

    def is_turn_over(self, silence_ms):
        return silence_ms >= self.waiting_time()
```

Aqui temos:

- `pauses` guarda as últimas 5 pausas intrafrase. Quando chega uma sexta pausa, a mais antiga é removida automaticamente.
- `add_pause` é chamado toda vez que o usuário para por um breve instante e depois volta a falar.
- `waiting_time` retorna o padrão de 800 milissegundos até termos pelo menos 3 pausas. Depois disso, calcula a média, multiplica por 2 e mantém o resultado entre 300 e 2000.
- `is_turn_over` é chamado enquanto o usuário está em silêncio. Retorna `True` quando o silêncio atual atinge o tempo de espera.

Agora vamos testar isso para o Usuário A e o Usuário B.

```text
user_a = DynamicEndpointer()
for pause in [150, 200, 250]:
    user_a.add_pause(pause)
print(user_a.waiting_time())

user_b = DynamicEndpointer()
for pause in [500, 700, 900]:
    user_b.add_pause(pause)
print(user_b.waiting_time())
```

O resultado impresso será:

```text
400.0
1400.0
```

Aqui vemos que quem fala rápido (Usuário A) recebe um tempo de espera de 400 milissegundos, enquanto quem fala devagar (Usuário B) recebe 1400 milissegundos. O mesmo código gera dois tempos de espera diferentes porque os dois usuários falam em ritmos diferentes.

## Um passo a passo detalhado

Vamos acompanhar os valores em cada etapa.

Para o Usuário A, as pausas são 150, 200 e 250 milissegundos.

**Passo 1:** A média é (150 + 200 + 250) / 3 = 600 / 3 = 200 milissegundos.

**Passo 2:** Multiplicamos por 2. Então, 200 × 2 = 400 milissegundos.

**Passo 3:** 400 está entre 300 e 2000, logo o tempo de espera permanece em 400 milissegundos.

Para o Usuário B, as pausas são 500, 700 e 900 milissegundos.

**Passo 1:** A média é (500 + 700 + 900) / 3 = 2100 / 3 = 700 milissegundos.

**Passo 2:** Multiplicamos por 2. Então, 700 × 2 = 1400 milissegundos.

**Passo 3:** 1400 está entre 300 e 2000, logo o tempo de espera permanece em 1400 milissegundos.

Agora veja o que acontece quando o Usuário B faz uma pausa para pensar de 900 milissegundos. Com o temporizador fixo, 900 é maior que 800, então o Usuário B é cortado. Com o endpointing dinâmico, 900 é menor que 1400, então o assistente continua ouvindo.

Veja na tabela abaixo a diferença entre o temporizador fixo e o endpointing dinâmico para ambos os usuários.

| Usuário | Pausa normal | Espera com timer fixo | Espera dinâmica | Resultado com endpointing dinâmico |
| --- | --- | --- | --- | --- |
| Usuário A | 200 ms | 800 ms | 400 ms | A resposta chega 400 ms mais cedo |
| Usuário B | 700 ms | 800 ms | 1400 ms | Nenhum corte em uma pausa de 900 ms |

O fluxo de todo o sistema se parece com o diagrama abaixo:

```text
+-----------------------------------+
|  Usuário fala no microfone        |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  VAD marca fala / silêncio        |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  Armazena pausas intrafrase       |
|  (últimas 5 pausas)               |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  espera = clamp(media * 2,        |
|           300, 2000)              |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  Silêncio >= espera?              |
|  Sim: turno acabou, responder     |
|  Não: continuar ouvindo           |
+-----------------------------------+
```

**Mantenha-se atualizado:** Assine a [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Usando também o significado da frase

Até agora, nosso sistema usa apenas a velocidade do usuário. Mas velocidade sozinha não basta.

Considere estas duas frases, ditas pelo mesmo usuário com a mesma pausa no final:

- "Como está o clima em São Paulo?"
- "Como está o clima em..."

A primeira frase está completa. A segunda frase está incompleta. Um bom assistente precisa responder rapidamente à primeira e continuar esperando na segunda, mesmo que a duração do silêncio seja idêntica.

Por isso, muitos sistemas também analisam as palavras. Um modelo pequeno examina o que o usuário disse até agora e gera uma pontuação indicando a probabilidade de o pensamento ter sido concluído. Isso costuma ser chamado de modelo de [**detecção de turno**](/blog/deteccao-de-turno-silencio-vs-modelo) ou modelo de **fim de turno** (*end-of-turn*).

O sistema então combina ambos os sinais:

- Se a frase parecer completa, o sistema reduz o tempo de espera.
- Se a frase parecer incompleta — por exemplo, terminando com "e", "para", "o" ou "em" — o sistema aumenta o tempo de espera.

Podemos incluir isso na nossa fórmula, apenas para facilitar a compreensão, da seguinte forma:

- Frase parece completa: **tempo_espera = clamp(pausa_media * 1.5, 300, 2000)**
- Frase parece incompleta: **tempo_espera = clamp(pausa_media * 3, 300, 2000)**

Quando o modelo não tem certeza, o sistema usa o multiplicador normal de 2.

Para o Usuário A, com pausa média de 200 milissegundos, uma frase completa resulta em 200 × 1,5 = 300 milissegundos, e uma frase incompleta resulta em 200 × 3 = 600 milissegundos.

Para o Usuário B, com pausa média de 700 milissegundos, uma frase incompleta resulta em 700 × 3 = 2100 milissegundos. Como ultrapassa o limite máximo, o tempo de espera é limitado a 2000 milissegundos.

Alguns sistemas também prestam atenção em *como* o usuário pronuncia as palavras. O padrão de entonação, volume e ritmo da voz é chamado de **prosódia** (*prosody*). Por exemplo, o tom de voz costuma cair no final de uma afirmação e permanecer nivelado quando o usuário ainda vai continuar falando. Esses padrões sonoros oferecem mais uma pista sobre o término da fala.

É assim que o endpointing dinâmico combina a velocidade do usuário com o significado das palavras para definir o tempo de espera ideal.

Para aprender IA Multimodal, SLMs e destilação de modelos e como projetar um agente de voz em IA em tempo real, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde funciona bem e onde falha

O endpointing dinâmico funciona muito bem nos seguintes cenários:

- **Pessoas que falam rápido:** Recebem respostas ágeis e a conversa soa natural.
- **Pessoas que falam devagar:** Quem fala em um segundo idioma ou pensa enquanto fala sofre muito menos interrupções.
- **Mudança de ritmo durante a conversa:** Como o sistema guarda apenas as pausas recentes, ele acompanha o usuário caso ele acelere ou desacelere.

Por outro lado, ele também pode falhar em alguns casos:

- **Início da conversa:** O sistema ainda não coletou pausas, então utiliza o tempo de espera padrão até aprender o ritmo daquele usuário.
- **Ambientes barulhentos:** Se o VAD interpretar ruído de fundo como fala, a medição das pausas fica incorreta e o tempo de espera calculado também fica errado.
- **Uma pausa muito longa para pensar:** Um usuário que normalmente fala rápido pode parar repentinamente por dois segundos para pensar. Como o tempo de espera aprendido é curto, o assistente responde cedo demais. O significado da frase ajuda nesses casos, mas não resolve todos eles.

Portanto, o endpointing dinâmico não elimina 100% dos erros. No entanto, reduz significativamente ambos os tipos de falha para usuários que falam mais rápido ou mais devagar que a média, porque aguarda cada pessoa respeitando o seu próprio jeito de falar.

Agora você já entende como o endpointing dinâmico se adapta à velocidade de fala do usuário, como aprende suas pausas, como as converte em tempo de espera e como o significado da frase refina ainda mais essa decisão.

## Perguntas Frequentes

### O que o endpointing dinâmico faz no início de uma conversa?

Ele usa um tempo de espera padrão, como 800 milissegundos. Bem no começo da conversa, o sistema ainda não observou nenhuma pausa e, portanto, não consegue calcular um tempo personalizado. Assim que coleta algumas pausas intrafrase — por exemplo, pelo menos 3 — ele passa a usar o tempo de espera aprendido a partir das pausas daquele usuário.

### Por que o endpointing dinâmico guarda apenas as pausas mais recentes?

Ele guarda apenas as pausas mais recentes, como as últimas 5, para acompanhar o usuário caso ele acelere ou desacelere durante a conversa. Pausas mais antigas são descartadas, fazendo com que o tempo de espera cresça e diminua conforme o ritmo atual da fala.

### O endpointing dinâmico pode usar a taxa de fala em vez da duração das pausas?

Sim. A taxa de fala — quantas palavras ou sílabas o usuário diz por segundo — pode ser usada da mesma maneira. Uma taxa de fala mais alta gera um tempo de espera mais curto, enquanto uma taxa mais baixa gera um tempo de espera mais longo. A duração das pausas se conecta diretamente ao temporizador de silêncio porque ambos medem silêncio, permitindo comparar silêncio com silêncio.

### O ruído de fundo afeta o endpointing dinâmico?

Sim. Se o Detector de Atividade de Voz (VAD) tratar ruído de fundo como fala, as durações das pausas medidas ficam distorcidas e o tempo de espera calculado também fica errado. Esse é um dos cenários em que o endpointing dinâmico falha, junto com o início da conversa e pausas muito longas para pensar feitas por quem normalmente fala rápido.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/dynamic-endpointing).
