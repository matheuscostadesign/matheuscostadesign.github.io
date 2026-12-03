---
title: "Confirmação e Correção em Agentes de Voz: validando dados ouvidos incorretamente"
description: "Um agente de voz confirma dados ouvidos incorretamente repetindo os detalhes ao usuário e os corrige identificando e ajustando apenas a parte errada."
slug: confirmacao-e-correcao-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/confirm-and-correct-in-voice-agents.webp
imageCaption: "Fluxo de confirmação e correção de informações ouvidas incorretamente em agentes de voz com IA."
comments: true
---

Um agente de voz confirma informações ouvidas incorretamente lendo de volta os detalhes importantes para quem ligou e perguntando "Isso está correto?", e as corrige ouvindo um "não", identificando qual parte estava errada e ajustando apenas essa parte.

Neste artigo, vamos aprender como um agente de voz confirma e corrige informações ouvidas incorretamente. Também vamos ver por que um agente de voz ouve errado em primeiro lugar, como ele usa uma pontuação de confiança (confidence score) para decidir quando confirmar, a diferença entre confirmação explícita e implícita, como ele lê de volta números e soletrações com clareza, como corrige apenas a parte errada quando o usuário diz "não" e quando confirmar ou pular essa etapa.

Vamos abordar os seguintes tópicos:

- Por que um agente de voz ouve incorretamente?
- O que significa confirmar e corrigir?
- O que é uma pontuação de confiança (confidence score)?
- Confirmação explícita vs. Confirmação implícita
- Lendo de volta números e soletrações
- Corrigindo apenas a parte errada
- Validando o valor com regras simples
- Juntando tudo em código
- Quando confirmar e quando pular

## Por que um agente de voz ouve incorretamente?

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema que conversa conosco durante uma chamada. Ele ouve nossa voz, entende o que dissemos e responde com voz.

Muitos agentes de voz funcionam em [três etapas](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** converte nossa voz em texto.
- **LLM (Large Language Model):** lê esse texto e decide o que dizer.
- **Text-to-Speech (TTS):** converte o texto da resposta de volta em voz.

A maior parte dos erros de compreensão acontece na primeira etapa. O modelo de STT ouve som, não letras, e precisa deduzir quais palavras produziram aquele som. Na maioria das vezes, o palpite está certo. Mas, às vezes, está errado.

Digamos que quem ligou diga:

"Meu nome é Amit, A-M-I-T."

O modelo de STT pode retornar:

"Meu nome é Amit, A-N-I-T."

As letras "M" e "N" têm sons muito próximos, especialmente em uma [linha telefônica](https://outcomeschool.com/blog/phone-audio-and-speech-recognition). De forma parecida:

- "fifteen" (quinze) e "fifty" (cinquenta), ou "thirteen" (treze) e "thirty" (trinta), soam de forma muito semelhante em inglês (assim como "sessenta" e "setenta" em português).
- "B", "D", "P" e "T" têm sons parecidos.
- Ruído de fundo, rede fraca e [sotaques](/blog/sotaques-e-ruido-agentes-de-voz) tornam o reconhecimento ainda mais difícil.

Se o agente marcar uma consulta para "Anit" ou cobrar 50 dólares em vez de 15 dólares, isso gera um problema real para uma pessoa real. E, nesse pipeline, o LLM não tem como saber que o texto está errado, porque o LLM enxerga apenas o texto, não a voz.

Portanto, o agente precisa de uma maneira de capturar esses erros antes de agir sobre eles. É aqui que a confirmação entra em cena.

## O que significa confirmar e corrigir?

**Confirmação é a etapa em que o agente de voz repete as informações importantes de volta para o usuário, para que ele possa dizer se estão certas ou erradas.**

**Correção é a etapa em que o agente de voz recebe o "não" do usuário, identifica qual parte estava errada e a conserta.**

A melhor maneira de entender isso é com um exemplo.

Pense em como informamos nosso número de telefone para um atendente de pizzaria por ligação. Nós dizemos o número. A pessoa repete para nós: "9 8 7 6 5, 4 3 2 1 9, certo?". Ela errou um dígito, então dizemos: "Não, o último dígito é 0, não 9." Ela corrige apenas aquele dígito.

Um agente de voz faz exatamente a mesma coisa. O fluxo completo fica assim:

```text
Usuário informa o dado
          ↓
STT converte em texto
          ↓
Agente extrai o valor importante
          ↓
Agente lê o valor de volta para o usuário
          ↓
Usuário diz "sim" ou "não"
          ↓
"sim": agente salva e segue em frente
"não": agente corrige apenas a parte errada
```

Agora, a próxima grande pergunta é: o agente deve confirmar tudo? A resposta é não. Se ele confirmar cada frase, a chamada fica lenta e irritante. É aqui que a pontuação de confiança (confidence score) entra em cena.

## O que é uma pontuação de confiança (confidence score)?

**Uma pontuação de confiança (confidence score) é um número entre 0 e 1 que indica o quão seguro o modelo de STT está sobre o seu palpite.**

Muitos modelos de STT retornam essa pontuação junto com o texto. Vários deles fornecem esse valor para cada palavra individualmente, e não apenas para a frase inteira.

Digamos que o usuário informe o número da sua conta. A saída do STT fica parecida com isto:

```text
Palavra:    4      7      1      9      2      5
Confiança:  0.98   0.97   0.55   0.96   0.99   0.62
```

Aqui, podemos ver que o modelo tem muita certeza sobre a maioria dos dígitos. Porém, ele não está seguro sobre o terceiro dígito "1" e o último dígito "5". O som desses dois dígitos não ficou claro, então o modelo apenas deu o seu melhor palpite.

Agora, o agente pode usar uma regra simples:

- Se a confiança for alta, por exemplo acima de 0,9, o agente pode seguir em frente e repetir o valor de forma leve dentro da sua próxima frase.
- Se a confiança for baixa, o agente deve confirmar claramente.
- Se a confiança for muito baixa, por exemplo abaixo de 0,4, o agente deve pedir para o usuário repetir.

**Observação:** esses números servem apenas como exemplo. Cada modelo de STT pontua de maneira diferente, então a equipe precisa escolher esses limites testando com chamadas reais. Além disso, uma pontuação alta não garante que a palavra esteja correta. O modelo pode estar confiante e, ainda assim, errado.

Alguns modelos de STT também podem retornar mais de um palpite para o mesmo áudio. Esses resultados são chamados de **resultados N-best**, o que significa os principais palpites em ordem de probabilidade. Por exemplo:

```text
Palpite 1: "fifteen"   (0.51)
Palpite 2: "fifty"     (0.47)
```

Quando os dois primeiros palpites ficam tão próximos assim, o agente sabe que precisa confirmar. Ele pode até usar os dois palpites na pergunta: "Você disse quinze, um cinco, ou cinquenta, cinco zero?"

A pontuação de confiança é o primeiro motivo para confirmar. O segundo motivo é o custo de um erro. Um nome errado em uma saudação é um problema pequeno, mas um valor errado em um pagamento é um problema grande. Assim, o agente confirma com base em dois fatores:

- O quão inseguro o modelo de STT está.
- O quão caro seria cometer um erro.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para funções como:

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

Agora, vamos aprender como o agente realiza a confirmação.

## Confirmação explícita vs. Confirmação implícita

Existem duas formas principais de confirmar: explícita e implícita.

### Confirmação explícita

**A confirmação explícita acontece quando o agente lê o valor de volta e faz diretamente uma pergunta de sim ou não.**

Exemplo:

```text
Usuário: Quero enviar 500 dólares para o Rahul.
Agente:  Só para confirmar, você quer enviar 500 dólares para o Rahul. Isso está correto?
Usuário: Sim.
```

Aqui, o agente não avança até que o usuário diga "sim".

**Vantagem:** é segura. O usuário tem uma chance clara de perceber o erro.

**Desvantagem:** adiciona um [turno](/blog/turn-taking-em-agentes-de-voz) extra — ou seja, mais uma ida e volta — à chamada. Se o agente fizer isso para cada pequeno detalhe, a ligação se torna longa e cansativa.

Por isso, usamos confirmação explícita para informações cujo erro tem alto custo, como dinheiro, datas de compromissos, endereços e alterações de conta.

### Confirmação implícita

**A confirmação implícita acontece quando o agente repete o valor dentro da sua próxima pergunta, sem fazer uma pergunta separada de sim ou não.**

Exemplo:

```text
Usuário: Quero reservar uma mesa para quinta-feira.
Agente:  Claro, uma mesa para terça-feira. Para quantas pessoas será?
Usuário: Não terça-feira, quinta-feira. E para quatro pessoas.
```

Aqui, o modelo de STT ouviu "quinta-feira" incorretamente como "terça-feira", e o agente disse "terça-feira" dentro da pergunta seguinte. Assim, o usuário percebeu o erro e o corrigiu no mesmo turno. Se o agente tivesse ouvido corretamente, o usuário apenas responderia à próxima pergunta e a ligação seguiria rápido.

**Vantagem:** economiza tempo. Não existe um turno extra de sim ou não.

**Desvantagem:** o usuário pode deixar passar. Se o usuário estiver ocupado pensando na próxima pergunta, pode não notar que o agente disse "terça-feira" em vez de "quinta-feira".

Por isso, usamos confirmação implícita para informações de menor custo e apenas quando a pontuação de confiança é alta.

Vamos colocar em tabela as diferenças entre confirmação explícita e confirmação implícita para facilitar o entendimento:

| Aspecto | Confirmação explícita | Confirmação implícita |
| --- | --- | --- |
| Como funciona | Lê de volta e pergunta "Isso está correto?" | Repete o valor dentro da próxima pergunta |
| Turno extra | Sim | Não |
| Segurança | Alta | Média |
| Velocidade da chamada | Mais lenta | Mais rápida |
| Melhor para | Dinheiro, datas, endereços, alterações de conta | Detalhes de baixo risco, confiança alta |

Agora, vamos voltar ao tema.

Chegou a hora de aprender como o agente lê de volta números e soletrações, porque esses são os valores mais ouvidos incorretamente.

## Lendo de volta números e soletrações

Se o agente ler de volta um número de telefone como "nove bilhões oitocentos e setenta e seis milhões...", quem ligou não conseguirá conferir. Portanto, o agente precisa ler os valores da forma como um humano faria.

**Regra 1: Leia dígitos um por um, em grupos pequenos.**

Em vez de "9876543210", o agente diz "9 8 7 6 5, 4 3 2 1 0". Grupos curtos com uma pequena pausa entre eles são fáceis de acompanhar e conferir.

**Regra 2: Diga números confusos de duas maneiras.**

Para "15", o agente pode dizer "quinze, ou seja, um cinco". Assim, o usuário consegue distinguir facilmente "quinze" de "cinquenta" (ou "fifteen" de "fifty").

**Regra 3: Soletre nomes e e-mails associando uma palavra clara a cada letra.**

Letras como "M" e "N", ou "B" e "D", soam de forma parecida. Por isso, o agente pode soletrar com uma palavra para cada letra, como abaixo:

```text
"A de Amor, M de Manga, I de Índia, T de Tigre."
```

O agente também pode pedir ao usuário que soletre da mesma maneira.

**Regra 4: Escreva o texto de leitura de volta para a voz, não para a tela.**

O LLM gera texto e o TTS o fala. Se o LLM escrever "[amit.s@gmail.com](mailto:amit.s@gmail.com)", o TTS pode ler de um jeito difícil de acompanhar. Então, o agente converte isso primeiro em palavras faladas: "amit ponto s arroba gmail ponto com".

Temos um artigo detalhado sobre [como um agente de voz lida com entradas estruturadas como datas, números e endereços](/blog/dados-estruturados-em-agentes-de-voz) que explica isso em profundidade.

## Corrigindo apenas a parte errada

Agora, digamos que o usuário diga "não". O que o agente deve fazer?

A forma ingênua é pedir tudo de novo: "Tudo bem, por favor, diga o número de telefone completo novamente." O problema dessa abordagem é que o modelo de STT pode cometer um novo erro em outro dígito, e o usuário fica frustrado por ter que repetir tudo. Vamos ver como a abordagem melhor resolve isso.

A forma melhor é corrigir apenas a parte errada. Digamos que o agente leu o número de volta e o usuário respondeu:

```text
Agente:  Tenho aqui 9 8 7 6 5, 4 3 2 1 9. Isso está correto?
Usuário: Não, o último dígito é zero.
```

Aqui, o usuário já nos disse qual parte está errada e qual é o valor certo. Portanto, o agente deve:

- Entender que o usuário está corrigindo, e não passando um novo número.
- Encontrar a parte que mudou: o último dígito.
- Substituir apenas essa parte: 9 vira 0.
- Ler de volta o valor corrigido mais uma vez: "Entendido, 9 8 7 6 5, 4 3 2 1 0. Agora está correto?"

O LLM lida muito bem com essa etapa, porque foi treinado para trabalhar com linguagem cotidiana. Ele lê o valor antigo e a correção do usuário, e retorna o novo valor. Podemos passar ao LLM uma instrução como esta:

```text
O número de telefone atual é 9876543219.
O usuário disse: "Não, o último dígito é zero."
Retorne apenas o número de telefone corrigido.
```

O LLM retorna `9876543210`.

Os usuários corrigem informações de muitas maneiras, e o agente precisa lidar com todas elas:

- "Não, é quinta-feira, não terça-feira." (informa diretamente o valor correto)
- "Não, o último dígito é zero." (aponta a parte errada)
- "Não é M, é N." (troca uma letra)
- "Não." (não diz mais nada)

Para um simples "Não.", o agente não sabe qual parte está errada. Então, ele faz uma pergunta direcionada: "Desculpe por isso. Qual parte está errada?" ou divide o valor em partes e confirma cada parte uma por uma.

**Observação:** se o mesmo valor falhar duas ou três vezes, o agente deve parar de tentar por voz. Ele pode pedir para o usuário digitar o número no [teclado do telefone](/blog/dtmf-teclado-em-agentes-de-voz), enviar um link por mensagem de texto ou [transferir a chamada para um humano](/blog/transferencia-chamada-com-contexto-voz). Perguntar repetidamente em loop só frustra quem ligou.

Para dominar Engenharia de Prompts, uso de ferramentas em Agentes e como projetar um Agente de Voz em IA em Tempo Real do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Validando o valor com regras simples

O agente não depende apenas do usuário para encontrar erros. Muitos valores seguem regras fixas, e o agente pode verificá-los em código antes mesmo de ler o valor de volta. Por exemplo:

- Em muitos países, um número de celular tem uma quantidade fixa de dígitos. Se o STT retornou 9 dígitos quando 10 são necessários, algo ficou faltando.
- O último dígito de um número de cartão de crédito é um dígito verificador, calculado a partir de todos os outros dígitos por meio de uma regra matemática simples chamada **algoritmo de Luhn (Luhn check)**. Se o número falhar nessa verificação, pelo menos um dígito está errado.
- Uma data como "30 de fevereiro" não existe.
- Um e-mail precisa ter exatamente um "@" e um domínio depois dele.
- Um ID de pedido ou número de conta pode ser consultado no banco de dados da empresa. Se não existir, provavelmente foi ouvido incorretamente.

Quando uma regra falha, o agente sabe que o valor está errado mesmo que a pontuação de confiança tenha sido alta. Assim, ele pede novamente na hora e evita desperdiçar um turno de leitura de volta.

## Juntando tudo em código

Agora, vamos ver uma versão simples dessa lógica em código, apenas para fins de entendimento.

Primeiro, decidimos como confirmar, com base na confiança e no risco. Podemos escrever o código assim:

```python
def choose_confirmation(confidence, is_high_risk):
    if confidence < 0.4:
        return "ask_again"
    if is_high_risk or confidence < 0.9:
        return "explicit"
    return "implicit"
```

Aqui, temos três resultados:

- `ask_again` quando o modelo de STT está muito inseguro. Ler de volta um palpite ruim só desperdiça um turno.
- `explicit` quando o valor é de alto risco ou quando a confiança não é alta o suficiente.
- `implicit` quando o valor é de baixo risco e a confiança é alta.

Em seguida, transformamos um número de telefone em uma leitura de volta amigável para voz. Podemos escrever o código assim:

```python
def speak_digits(number):
    groups = [number[i:i + 5] for i in range(0, len(number), 5)]
    return ", ".join(" ".join(group) for group in groups)
```

Aqui, estamos dividindo o número em grupos de 5 dígitos e colocando um espaço entre os dígitos para que o TTS leia cada dígito individualmente. A maioria dos modelos de TTS faz uma pequena pausa na vírgula, deixando os dois grupos fáceis de ouvir.

Se chamarmos `speak_digits("9876543210")`, o retorno será o seguinte:

```text
9 8 7 6 5, 4 3 2 1 0
```

Depois disso, tratamos a resposta do usuário em um loop. Podemos escrever o código assim:

```python
def confirm_value(value, max_tries=3):
    for _ in range(max_tries):
        reply = ask(f"Tenho aqui {speak_digits(value)}. Isso está correto?")

        if is_yes(reply):
            return value

        value = llm_correct(value, reply)

        if not is_valid_phone(value):
            value = ask_value_again()

    return transfer_to_human()
```

Aqui, `ask`, `is_yes`, `llm_correct`, `is_valid_phone`, `ask_value_again` e `transfer_to_human` são funções auxiliares que nosso agente já possui. Podemos observar que:

- O agente lê o valor de volta e pergunta "Isso está correto?".
- Se o usuário disser "sim", o agente salva o valor e segue em frente.
- Caso contrário, o LLM aplica a correção do usuário ao valor antigo, alterando apenas a parte errada.
- O agente valida o novo valor com uma regra simples. Se falhar, pede o valor novamente.
- Após 3 tentativas sem sucesso, o agente encerra o loop e transfere a chamada para um humano.

**Fique por dentro:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Quando confirmar e quando pular

A confirmação deixa o agente mais seguro, mas em excesso deixa a chamada lenta. Por isso, precisamos encontrar o equilíbrio certo de acordo com o caso de uso.

Confirme de forma explícita quando qualquer uma destas condições for verdadeira:

- O valor envolve dinheiro, como um pagamento ou reembolso.
- O valor é difícil de ouvir, como nomes, e-mails, códigos e números longos.
- A ação não pode ser desfeita facilmente, como cancelar uma conta.
- A pontuação de confiança é baixa.

Use confirmação implícita quando o valor for de baixo risco e a pontuação de confiança for alta. Por exemplo, o número de pessoas em uma mesa é de baixo risco, porque pode ser alterado facilmente depois.

Pule a confirmação quando o usuário estiver apenas fazendo uma pergunta, como "Qual é o horário de funcionamento?", e nada estiver sendo salvo ou alterado.

Mais um ponto importante: o agente pode confirmar vários valores juntos no final de uma reserva, em vez de um por um. Por exemplo: "Então, uma mesa para 4 pessoas, na quinta-feira, às 19h, em nome de Amit. Tudo certo?". Isso economiza turnos e, se alguma parte estiver errada, o agente corrige apenas essa parte.

Temos um artigo detalhado sobre [como escrever um system prompt para um agente de voz](/blog/system-prompt-para-agentes-de-voz) que mostra como instruir o agente sobre quais detalhes confirmar.

Agora já entendemos como um agente de voz confirma e corrige informações ouvidas incorretamente, como decide quando confirmar e como ajusta apenas a parte errada.

## Perguntas Frequentes

### Por que o LLM não consegue perceber sozinho uma palavra ouvida incorretamente?

Porque o LLM enxerga apenas o texto, não a voz. O modelo de STT transforma a voz em texto primeiro; então, se ele ouvir "cinquenta" em vez de "quinze" ("fifty" em vez de "fifteen"), o LLM recebe o texto errado e não tem como saber que houve erro. É por isso que o agente lê os valores importantes de volta para o usuário.

### Uma pontuação de confiança alta significa que a palavra está certa?

Não. Uma pontuação de confiança alta não garante que a palavra esteja correta, porque o modelo de STT pode estar confiante e, ainda assim, errado. Por isso, o agente também verifica os valores com regras simples, como a quantidade de dígitos em um número de celular ou a verificação de Luhn para um número de cartão. Quando uma regra falha, o agente sabe que o valor está errado mesmo que a pontuação tenha sido alta.

### O que são resultados N-best em reconhecimento de fala?

Resultados N-best são os principais palpites que um modelo de STT retorna para o mesmo áudio, em ordem de probabilidade. Por exemplo, ele pode retornar "fifteen" com 0,51 e "fifty" com 0,47. Quando os dois primeiros palpites ficam tão próximos, o agente sabe que precisa confirmar e pode até usar ambos na pergunta.

### O que um agente de voz deve fazer quando o mesmo valor continua falhando?

Ele deve parar de tentar por voz após duas ou três tentativas sem sucesso. Pode pedir para o usuário digitar o número no teclado do telefone, enviar um link por mensagem de texto ou transferir a chamada para um humano. Perguntar repetidamente em loop só frustra quem ligou.

### Um agente de voz pode confirmar vários detalhes de uma vez?

Sim. O agente pode confirmar vários valores juntos no final de uma reserva, em vez de um por um. Por exemplo: "Então, uma mesa para 4 pessoas, na quinta-feira, às 19h, em nome de Amit. Tudo certo?" Isso economiza turnos e, se alguma parte estiver errada, o agente corrige apenas essa parte.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/confirm-and-correct-in-voice-agents).
