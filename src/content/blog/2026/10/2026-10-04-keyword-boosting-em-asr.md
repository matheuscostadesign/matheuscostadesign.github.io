---
title: "Keyword Boosting em ASR: ajudando a transcrição a reconhecer termos de domínio"
description: "O keyword boosting ajuda o ASR a reconhecer termos de domínio dando uma pontuação extra a palavras listadas antes, resolvendo dúvidas na transcrição."
slug: keyword-boosting-em-asr
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/keyword-boosting-in-asr.webp
imageCaption: "Representação do processo de keyword boosting durante a decodificação em modelos de reconhecimento automático de fala (ASR)."
comments: true
---

O **keyword boosting** ajuda o ASR a reconhecer termos de domínio concedendo uma pequena pontuação extra às palavras que listamos com antecedência, de modo que, quando o modelo ficar em dúvida entre uma palavra comum e o nosso termo específico, ele escolha o termo específico.

Neste artigo, vamos aprender como o keyword boosting auxilia o ASR a reconhecer palavras de domínio. Também veremos por que o ASR erra termos específicos, como ele escolhe uma palavra em vez de outra usando pontuações, como o reforço altera essas pontuações durante a decodificação, como uma palavra recebe reforço pedaço por pedaço, como calibrar a intensidade ideal do boost e onde essa técnica funciona bem ou falha.

Vamos abordar os seguintes tópicos:

- O que é ASR?
- Por que o ASR erra termos de domínio?
- O que é keyword boosting?
- Como o ASR escolhe uma palavra em vez de outra?
- Como o keyword boosting altera as pontuações?
- Aplicando boost em uma palavra pedaço por pedaço
- Qual deve ser a intensidade do boost?
- Keyword boosting em um agente de voz
- Onde o keyword boosting funciona bem e onde falha

## O que é ASR?

**ASR (Automatic Speech Recognition — Reconhecimento Automático de Fala) é um modelo que escuta áudio falado e transcreve as palavras em texto.**

Em um [agente de voz típico](/blog/arquitetura-cascata-vs-speech-to-speech), o ASR é a primeira etapa do fluxo. Quem liga fala, o ASR converte a fala em texto, o [LLM](/blog/como-funciona-llm-large-language-model) lê esse texto e decide o que responder, e um modelo Text-to-Speech (TTS) vocaliza a resposta.

Portanto, se o ASR transcrever a palavra errada, tudo o que vem depois desanda. O LLM só consegue trabalhar com o texto que recebe.

## Por que o ASR erra termos de domínio?

Um **termo de domínio** (*domain word*) é uma palavra pertencente a uma empresa ou área específica e raramente usada no cotidiano. Por exemplo:

- O nome de um medicamento, como "Atorvastatin"
- O nome de um produto, como "Zyvora Pro"
- O nome de uma empresa, como "Outcome School"
- Um termo técnico, como "Kubernetes"
- O nome próprio de uma pessoa, como "Anirudh"

Um modelo de ASR aprende a partir de uma quantidade gigantesca de gravações de fala pareadas com suas transcrições. Palavras comuns como "água", "pedido" e "amanhã" aparecem milhões de vezes nesses dados. Agora imagine que "Zyvora" seja um produto lançado no mês passado: esse nome aparece zero vezes nos dados de treinamento.

Assim, quando um cliente fala "Zyvora", o modelo ouve um som que nunca aprendeu como uma palavra única. Ele tenta encaixar esse som em palavras que conhece bem e acaba escrevendo algo como "zero ra" ou "Savora".

Suponha que quem ligou diga:

"Quero cancelar meu plano Zyvora Pro."

O ASR transcreve:

"Quero cancelar meu plano zero ra pro."

A partir daí, o LLM não faz a menor ideia de qual plano o cliente está falando.

Não podemos retreinar o modelo de ASR toda vez que uma empresa lança um produto novo ou contrata um novo médico. Retreinar é lento e caro. Precisamos de um mecanismo que possa ser atualizado em poucos segundos.

Uma ideia simples seria corrigir o texto depois do ASR, substituindo "zero ra" por "Zyvora". O problema é que o ASR não comete o mesmo erro todas as vezes. Para um cliente gera "zero ra", para outro gera "Savora" e para um terceiro gera "Ziva ra". É impossível listar todas as grafias erradas possíveis com antecedência.

É exatamente nesse ponto que entra o keyword boosting.

## O que é keyword boosting?

**Keyword boosting é uma técnica que fornece ao modelo de ASR uma lista de palavras importantes para que ele dê preferência a essas palavras sempre que o áudio soar parecido com elas.**

A mesma ideia também recebe o nome de **contextual biasing** ou **phrase hints**, dependendo do provedor de reconhecimento de voz.

Não modificamos o modelo em si. Apenas enviamos uma pequena lista de palavras junto com o áudio, como abaixo:

```python
keywords = ["Zyvora Pro", "Atorvastatin", "Outcome School"]
```

Aqui, uma keyword pode ser uma única palavra, como "Atorvastatin", ou uma expressão curta, como "Zyvora Pro".

Em seguida, o ASR utiliza essa lista enquanto decide quais palavras escrever. Neste artigo, vamos focar na forma mais comum de implementar isso, que consiste em adicionar uma pontuação bônus enquanto o ASR escolhe as palavras. Alguns modelos de fala mais recentes também recebem a lista de palavras-chave como um prompt textual junto com o áudio, mas o objetivo final é o mesmo.

Para entender como uma lista de palavras consegue mudar a transcrição gerada, precisamos primeiro compreender como o ASR escolhe uma palavra em vez de outra.

## Como o ASR escolhe uma palavra em vez de outra?

Um modelo de ASR nunca tem certeza absoluta da resposta. Para cada trecho de áudio, ele levanta vários palpites possíveis de palavras e atribui uma **pontuação** (*score*) a cada palpite. Quanto maior a pontuação, mais o modelo confia naquela hipótese.

A melhor maneira de visualizar isso é com um exemplo. Suponha que o cliente pronuncie o som "zy-vo-ra". O modelo pode gerar pontuações como as abaixo:

| Palpite | Pontuação |
| --- | --- |
| zero ra | 0.45 |
| Savora | 0.35 |
| Zyvora | 0.20 |

Nesse cenário, "zero ra" obtém a maior pontuação porque "zero" é uma palavra extremamente comum que o modelo ouviu inúmeras vezes. Ainda assim, "Zyvora" aparece como um palpite fraco, pois o modelo consegue montar uma palavra nova combinando pequenos pedaços de texto, como "Zy", "vo" e "ra", mesmo nunca tendo visto a palavra completa antes. Veremos esses pequenos pedaços em detalhes mais adiante.

Contudo, o modelo não escolhe simplesmente o melhor palpite de cada instante descartando todo o resto. Ele mantém vivas várias das melhores frases candidatas em paralelo e vai adicionando palavras a cada uma delas. Esse processo é chamado de **[beam search](/blog/greedy-decoding-vs-beam-search)**.

Assim, a qualquer momento, o ASR mantém uma lista curta de frases candidatas, como:

- "I want to cancel my zero ra"
- "I want to cancel my Savora"
- "I want to cancel my Zyvora"

Cada frase candidata acumula uma pontuação total. No final, a candidata com a maior pontuação total se torna o texto transcrito.

Esse processo de transformar pontuações em texto final é chamado de **decodificação** (*decoding*).

Agora, vamos ver exatamente onde o boost atua.

## Como o keyword boosting altera as pontuações?

O keyword boosting atua durante a decodificação. Sempre que uma frase candidata contém uma palavra da nossa lista, o ASR soma um pequeno bônus à pontuação dessa candidata.

Vamos retomar o mesmo exemplo. Suponha que nossa lista de keywords contenha "Zyvora Pro" e que o bônus para a palavra "Zyvora" seja 0.30, apenas para fins didáticos.

**Passo 1:** O modelo produz suas pontuações normais, idênticas às da tabela anterior. "zero ra" está em 0.45, "Savora" está em 0.35 e "Zyvora" está em 0.20.

**Passo 2:** O ASR compara cada palpite com a lista de keywords. Apenas "Zyvora" faz parte da lista, portanto somente "Zyvora" recebe o bônus.

| Palpite | Pontuação | Bônus | Nova Pontuação |
| --- | --- | --- | --- |
| zero ra | 0.45 | 0.00 | 0.45 |
| Savora | 0.35 | 0.00 | 0.35 |
| Zyvora | 0.20 | 0.30 | 0.50 |

**Passo 3:** O ASR escolhe a maior nova pontuação. Agora, "Zyvora" vence com 0.50 contra 0.45.

O texto final passa a ser:

"I want to cancel my Zyvora Pro plan."

**Observação:** Sistemas reais mantêm essas pontuações em uma escala diferente, chamada [log probabilities](/blog/logprobs-em-llms), e somam o bônus nessa escala. A lógica permanece exatamente a mesma: a palavra listada recebe uma pontuação maior.

Perceba que o bônus não inventou a palavra "Zyvora" do nada. O modelo já tinha "Zyvora" entre seus palpites, com pontuação 0.20. O boost apenas deu o empurrão necessário para esse palpite fraco vencer.

Isso significa que o keyword boosting funciona melhor quando o áudio já soa próximo da palavra. Se o interlocutor disser algo completamente diferente, um pequeno bônus não será suficiente para alterar o resultado.

O fluxo completo segue o diagrama abaixo:

```text
          Áudio de quem liga
                  ↓
      Modelo ASR gera palpites
          e suas pontuações
                  ↓
  Decodificação consulta a lista de keywords
                  ↓
     Palavras listadas ganham bônus
                  ↓
     Maior pontuação total vence
                  ↓
             Texto final
```

## Aplicando boost em uma palavra pedaço por pedaço

A próxima grande pergunta é: em que momento o ASR adiciona o bônus?

Até aqui, para facilitar o entendimento, tratamos cada palpite como uma palavra completa. Porém, muitos modelos de ASR não geram palavras inteiras de uma só vez. Eles produzem pequenos fragmentos chamados **[tokens](/blog/tokenizacao-em-llms)**. Por exemplo, "Zyvora" pode ser quebrada em três tokens: "Zy", "vo" e "ra".

Se o ASR esperasse até a palavra inteira "Zyvora" estar montada para só então somar o bônus, haveria um problema sério. Logo após o primeiro token "Zy", a frase candidata ainda teria uma pontuação baixa, e o beam search poderia descartá-la antes mesmo de chegar ao token "ra". O bônus nunca teria chance de agir.

A solução, portanto, é somar o bônus pedaço por pedaço. Essa técnica é chamada de **prefix boosting** (reforço por prefixo).

**Passo 1:** A frase candidata adiciona o token "Zy". Como isso corresponde ao início de "Zyvora", ela recebe uma fração do bônus.

**Passo 2:** A frase candidata adiciona o token "vo". "Zyvo" continua correspondendo ao início de "Zyvora", então recebe mais uma fração do bônus.

**Passo 3:** A frase candidata adiciona o token "ra". A palavra completa "Zyvora" foi formada, então ela recebe o restante do bônus.

Dessa maneira, a candidata recebe ajuda desde o primeiro token, aumentando muito suas chances de sobreviver dentro do beam search.

Agora, pense em outro caso. E se a frase candidata adicionar "Zy", ganhar parte do bônus e na sequência adicionar "lo" em vez de "vo"? "Zylo" não está na nossa lista. Nessa situação, o ASR remove a fração de bônus que havia concedido anteriormente. Ou seja, uma candidata só mantém o bônus se realmente completar uma palavra listada.

Sem essa remoção do bônus parcial, o ASR acabaria premiando qualquer palavra começada com "Zy", mesmo quando não fosse a nossa palavra-chave.

## Qual deve ser a intensidade do boost?

Muitos provedores de voz permitem configurar a intensidade do boost, seja individualmente por palavra ou para a lista inteira. Uma intensidade mais alta representa um bônus maior.

Vamos observar o que ocorre quando o boost é fraco demais e quando é forte demais.

**Se o boost for fraco demais:** o bônus não basta para superar as palavras comuns. "zero ra" continua vencendo, e o boost não produz efeito prático.

**Se o boost for forte demais:** o bônus fica tão alto que o ASR começa a escrever nossa palavra-chave mesmo quando quem ligou nunca a pronunciou. Suponha que "Zyvora" tenha um boost exagerado. O cliente diz "I saw it on the zero balance screen", e o ASR transcreve "I saw it on the Zyvora balance screen". Isso é um **falso positivo**: o ASR insere uma palavra que jamais foi falada.

Logo, precisamos calibrar um boost forte o bastante para corrigir erros reais, mas contido o suficiente para não fabricar novos erros.

O mesmo problema surge quando a lista de keywords é longa demais. Se incluirmos milhares de palavras, muitas delas terão sons parecidos com termos cotidianos, e o ASR começará a misturá-las em frases normais. Por isso, a lista deve permanecer pequena e focada nas palavras realmente relevantes para a chamada atual.

A melhor maneira de encontrar a intensidade ideal é testando. Selecionamos um conjunto de gravações de chamadas de teste, rodamos o ASR com diferentes níveis de boost e contabilizamos duas métricas:

- Quantos termos de domínio passaram a ser transcritos corretamente
- Quantas novas palavras erradas apareceram

Em seguida, escolhemos o valor que entrega o melhor equilíbrio entre os dois números.

## Keyword boosting em um agente de voz

Vamos analisar um caso real em um agente de voz.

Imagine que estamos construindo um agente de voz para uma clínica médica. A clínica possui uma lista de médicos e uma lista de medicamentos. As palavras importantes mudam de uma ligação para outra. Quando um paciente liga para agendar uma consulta, os nomes dos médicos importam. Quando liga pedindo renovação de receita, os nomes dos medicamentos importam.

Assim, em vez de passar uma única lista fixa, o agente de voz pode montar a lista de keywords dinamicamente para cada chamada — ou até para cada etapa da conversa. Por exemplo, logo após perguntar "Com qual médico você gostaria de se consultar?", o agente envia apenas os nomes dos médicos como keywords para a resposta seguinte.

Veja um código simplificado que ilustra a lógica central da decodificação:

```python
def apply_boost(candidates, keywords, bonus):
    boosted = []
    for text, score in candidates:
        new_score = score
        for keyword in keywords:
            if keyword.lower() in text.lower():
                new_score += bonus
        boosted.append((text, new_score))
    return max(boosted, key=lambda item: item[1])

candidates = [
    ("refill my a torva statin", 0.50),
    ("refill my Atorvastatin", 0.30),
]
keywords = ["Atorvastatin", "Dr. Anirudh"]

print(apply_boost(candidates, keywords, bonus=0.30))
```

Nesse exemplo, temos:

- `candidates`: as frases candidatas geradas pelo ASR, cada uma com sua pontuação
- `keywords`: a lista de termos de domínio relevantes para esta chamada
- `bonus`: quanta pontuação extra uma palavra listada recebe
- `apply_boost`: soma o bônus a cada candidata que contém uma palavra listada e seleciona a candidata com maior pontuação final

O programa imprimirá:

```text
('refill my Atorvastatin', 0.6)
```

Note que "refill my Atorvastatin" começou com uma pontuação menor (0.30), recebeu o bônus de 0.30 e venceu com 0.60 contra 0.50.

**Observação:** Um sistema real de ASR soma esse bônus dentro do beam search, token por token, conforme vimos no prefix boosting. Ele não aguarda a frase completa. O código acima demonstra apenas a ideia central de adicionar o bônus e escolher a maior pontuação.

Em um agente de voz em produção, não escrevemos esse código de decodificação manualmente. Apenas enviamos a lista de keywords — e a intensidade do boost, quando suportada — ao provedor de reconhecimento de voz junto com o áudio. O próprio provedor aplica o reforço dentro do seu decodificador.

Para montar a lista de forma inteligente, o agente de voz pode aproveitar informações que já possui:

- Os nomes dos médicos da clínica
- Os medicamentos presentes nos pedidos anteriores do paciente
- O nome de quem está ligando, recuperado do cadastro da clínica

Dessa maneira, a lista se mantém enxuta e cada palavra presente nela tem uma chance real de ser falada durante aquela ligação.

## Onde o keyword boosting funciona bem e onde falha

Primeiro, vamos ver onde o keyword boosting funciona muito bem:

- **Nomes de novos produtos:** o modelo nunca os ouviu antes, mas eles soam próximos aos palpites gerados.
- **Nomes de pessoas e lugares:** são difíceis de soletrar apenas pelo som, e o boosting escolhe a grafia exata.
- **Termos técnicos:** nomes de medicamentos e softwares aparecem raramente na fala comum, então o modelo precisa do bônus para selecioná-los.
- **Mudanças rápidas:** podemos atualizar a lista em segundos, sem precisar retreinar o modelo.

Agora, veja onde ele falha:

- **A palavra nem sequer aparece nos palpites:** se [o áudio está muito ruidoso ou o sotaque de quem liga](/blog/sotaques-e-ruido-agentes-de-voz) faz a palavra soar completamente diferente, o modelo não produz essa palavra nem como palpite fraco. Não há pontuação para o bônus elevar.
- **Boost forte demais:** o ASR escreve a palavra-chave em trechos onde ela nunca foi falada.
- **Excesso de keywords:** uma lista muito grande passa a competir com palavras comuns e provoca falsos positivos.
- **Keywords muito curtas:** uma palavra curta como "Zeno" soa parecida com diversas expressões comuns, como "zero" ou "see no", gerando muito mais falsos positivos ao receber boost do que uma palavra longa como "Atorvastatin".
- **Palavras que soam idênticas a palavras comuns:** se um produto se chama "Kloud", um boost forte pode transformar todo "cloud" falado em "Kloud", mesmo quando o usuário estiver comentando sobre o clima.

Quando o keyword boosting não é suficiente, uma alternativa é [fazer fine-tuning](/blog/como-funciona-fine-tuning-llms) no modelo de ASR usando áudios gravados contendo esses termos de domínio. Essa abordagem é mais lenta e cara, mas ensina diretamente ao modelo o padrão sonoro da palavra.

Também temos um guia detalhado sobre [dicionários de pronúncia para TTS](/blog/dicionarios-de-pronuncia-para-tts), que explica como o agente de voz fala corretamente esses mesmos termos de domínio.

Agora você domina como o keyword boosting ajuda o ASR a reconhecer termos de domínio, como ele adiciona bônus durante a decodificação e em quais cenários funciona bem ou encontra limites.

## Perguntas Frequentes

### Keyword boosting é a mesma coisa que contextual biasing?

Sim. Keyword boosting também é chamado de *contextual biasing* ou *phrase hints*, dependendo do provedor de reconhecimento de fala. Em todos os casos, passamos uma lista pequena de palavras importantes junto com o áudio para que o ASR dê preferência a elas quando o som for semelhante. O modelo em si não é alterado.

### Precisamos retreinar o modelo de ASR para usar keyword boosting?

Não. O keyword boosting não modifica os pesos do modelo. Apenas enviamos uma lista de palavras que o ASR consulta durante a decodificação. É por isso que conseguimos atualizar a lista em segundos, enquanto retreinar o modelo a cada novo produto lançado ou novo médico contratado seria lento e caro.

### Por que não corrigir simplesmente as palavras erradas no texto após o ASR?

Porque o ASR não comete o mesmo erro de transcrição todas as vezes. Para a mesma palavra "Zyvora", um cliente pode gerar "zero ra", outro "Savora" e um terceiro "Ziva ra". Não dá para prever e mapear todas as grafias erradas antecipadamente. O keyword boosting atua durante a decodificação para que a palavra correta vença antes mesmo de o texto ser gerado.

### Quantas keywords devemos enviar ao ASR?

Devemos manter a lista pequena e focada exclusivamente nas palavras relevantes para a chamada atual. Se adicionarmos milhares de palavras, muitas delas soarão parecidas com palavras cotidianas e o ASR passará a inseri-las no meio de frases normais. Um agente de voz pode montar uma lista nova a cada ligação — ou até a cada turno da conversa.

### O que fazer quando o keyword boosting não é suficiente?

Podemos fazer fine-tuning do modelo de ASR com áudios gravados que contenham os termos de domínio. Como o keyword boosting só consegue impulsionar palavras que o modelo já considerou como palpite, ele falha quando ruído intenso ou um sotaque muito diferente fazem o termo soar irreconhecível. O fine-tuning exige mais tempo e investimento, mas ensina ao modelo o próprio som da palavra.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/keyword-boosting-in-asr).
