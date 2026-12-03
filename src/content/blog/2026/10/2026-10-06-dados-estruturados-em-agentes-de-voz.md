---
title: "Dados Estruturados por Voz: capturando datas, números e endereços com precisão"
description: "Veja como agentes de voz capturam datas, números e endereços convertendo fala em formato fixo, validando dados e confirmando em voz alta antes de usá-los."
slug: dados-estruturados-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/structured-inputs-in-voice-agents.webp
imageCaption: "Pipeline de captura, normalização, validação e confirmação de dados estruturados em agentes de voz com IA"
comments: true
---

Um agente de voz lida com entradas estruturadas como datas, números e endereços convertendo as palavras faladas em um formato fixo, verificando se o valor é válido e lendo-o de volta para quem ligou confirmar antes de utilizá-lo.

Neste artigo, vamos aprender como um agente de voz lida com dados estruturados como datas, números e endereços. Também veremos por que essas entradas são difíceis de capturar em uma ligação, como palavras faladas são convertidas em valores escritos, como o LLM preenche os campos corretos, como o agente verifica e confirma cada valor, como ele fala esses valores de volta com clareza e os truques que fazem datas, números de telefone, soletrações e endereços funcionarem de forma confiável.

Vamos abordar os seguintes tópicos:

- O que é um dado estruturado?
- Por que dados estruturados são difíceis para um agente de voz
- A jornada de um valor falado
- Convertendo palavras faladas em valores escritos
- Preenchendo os campos com o LLM
- Validando o valor
- Confirmando com quem ligou
- Falando valores estruturados de volta
- Lidando com datas
- Lidando com números e telefones
- Lidando com nomes, soletrações e endereços

## O que é um dado estruturado?

**Um dado estruturado (structured input) é uma informação que precisa seguir um formato fixo para que um computador possa usá-la diretamente.**

Uma data, um número de telefone, um ID de pedido, um valor monetário, um CEP e um endereço são todos dados estruturados. Cada um tem regras. Uma data possui dia, mês e ano. Um número de telefone tem uma quantidade fixa de dígitos. Um ID de pedido segue um conjunto exato de letras e números.

Digamos que um cliente ligue para agendar uma consulta médica. O sistema de agendamento não entende "algum horário na próxima terça à tarde". Ele precisa de um valor como abaixo:

```text
{ "date": "2026-10-27", "time": "15:00" }
```

Portanto, o agente de voz precisa ouvir quem ligou — que fala livremente — e produzir esse valor exato. Se apenas um dígito estiver errado, a consulta é marcada no dia errado.

## Por que dados estruturados são difíceis para um agente de voz

Em um aplicativo de chat, o usuário digita "27/10/2026" e o texto já está lá. Em uma ligação telefônica, o agente recebe apenas som. Muitas coisas podem dar errado entre o som e o valor final.

- **Muitas formas de dizer a mesma coisa:** "vinte e sete de outubro", "dia 27 de outubro", "próxima terça" e "dia vinte e sete" podem todos significar a mesma data.
- **Sons muito parecidos entre si:** "quinze" e "cinquenta" (em inglês, "fifteen" e "fifty"), "B" e "D", "M" e "N" soam muito semelhantes, ainda mais em uma linha telefônica com ruído.
- **Áudio telefônico tem qualidade reduzida:** uma ligação carrega menos detalhes sonoros do que uma gravação comum, fazendo com que o [reconhecimento de fala cometa mais erros](https://outcomeschool.com/blog/phone-audio-and-speech-recognition).
- **Não há tela para olhar:** quem ligou não consegue ver o que o agente entendeu. Um dígito errado permanece oculto a menos que o agente o repita em voz alta.
- **As pessoas se corrigem no meio da frase:** "Meu número é 98... desculpa, 89..." O agente precisa manter o valor corrigido, não o primeiro.

Uma palavra errada em uma conversa normal geralmente não atrapalha, porque o sentido continua claro. Já um único dígito errado em um telefone é um problema sério, porque torna o dado inteiro inútil. É por isso que dados estruturados exigem tratamento especial.

## A jornada de um valor falado

Antes de mergulhar em cada etapa, precisamos enxergar o caminho completo que um valor falado percorre dentro de um agente de voz.

```text
Usuário fala ao telefone
        ↓
Speech-to-Text (STT)
        ↓
Forma falada: "meu aniversário é cinco de março de mil novecentos e noventa"
        ↓
Inverse Text Normalization (ITN)
        ↓
Forma escrita: "meu aniversário é 5 de março de 1990"
        ↓
LLM extrai o campo
        ↓
{ "date_of_birth": "1990-03-05" }
        ↓
Nosso código valida o valor
        ↓
Agente confirma: "Então é cinco de março de mil novecentos e noventa. Está certo?"
        ↓
Usuário responde: "Sim"
        ↓
Valor é salvo
```

Aqui vemos cinco etapas: ouvir, converter, extrair, validar e confirmar. Temos um artigo detalhado sobre [como projetar um agente de voz em IA em tempo real](/blog/system-design-agente-de-voz-tempo-real) que cobre o pipeline completo de ponta a ponta.

Agora vamos entender cada etapa uma por uma.

## Convertendo palavras faladas em valores escritos

A primeira etapa é o Speech-to-Text (STT), que transforma a voz de quem ligou em texto.

Quando falamos, nunca pronunciamos dígitos ou símbolos. Pronunciamos palavras. Por isso, a saída bruta do reconhecimento de fala costuma vir na **forma falada (spoken form)**, como abaixo:

```text
five hundred dollars on october twenty seventh at three thirty pm
```

Mas nosso código precisa da **forma escrita (written form)**, como abaixo:

```text
$500 on October 27 at 3:30 PM
```

O processo de converter a forma falada na forma escrita chama-se **Inverse Text Normalization (ITN)**.

Por exemplo, o ITN transforma "vinte e sete" em "27", "três e meia da tarde" em "15:30" (ou "three thirty pm" em "3:30 PM") e "arroba gmail ponto com" em "@gmail.com".

Chama-se "inversa" porque a **Text Normalization (Normalização de Texto)** faz o caminho oposto. A Text Normalization transforma `` `$500` `` em "quinhentos dólares" para que uma voz possa pronunciá-lo. Veremos essa direção mais adiante neste artigo.

Muitos serviços de reconhecimento de fala oferecem ITN como uma opção, frequentemente chamada de smart formatting (formatação inteligente).

**Observação:** o ITN também precisa adivinhar. "Um e vinte" (ou "one twenty") pode ser "120" ou "1:20". "Vinte vinte" pode ser o ano "2020" ou os dois números "20 20". Assim, o ITN nos dá um ponto de partida melhor, mas ainda não entrega um valor final confiável.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para papéis como:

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

## Preenchendo os campos com o LLM

Agora já temos texto. O próximo passo é extrair o valor exato desse texto e colocá-lo no lugar certo.

O processo de capturar cada valor obrigatório a partir do que o usuário disse chama-se **slot filling** (preenchimento de slots). Cada valor obrigatório é um slot. Em um agendamento, os slots são a data, o horário e o nome do paciente.

É aqui que entra o [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model). Descrevemos os slots ao LLM como uma [tool (ferramenta)](/blog/function-calling-em-agentes-de-voz). Uma tool é uma função no nosso código, e o LLM pode recomendar chamá-la com a entrada adequada. Descrevemos a ferramenta em um formato claro, como abaixo:

```text
{
  "name": "book_appointment",
  "parameters": {
    "date": { "type": "string", "description": "Date in YYYY-MM-DD format" },
    "time": { "type": "string", "description": "Time in 24-hour HH:MM format" },
    "patient_name": { "type": "string" }
  }
}
```

Aqui informamos ao LLM exatamente qual deve ser o formato de cada slot. O campo `description` instrui o LLM a escrever a data como "2026-10-27", e não como "terça-feira dia vinte e sete".

Quando o usuário diz "Agende para terça-feira dia vinte e sete às três da tarde", os slots que o LLM preencheu até o momento ficam assim:

```text
{ "date": "2026-10-27", "time": "15:00", "patient_name": null }
```

Aqui podemos notar que o nome do paciente está faltando. Instruímos o LLM a deixar um slot vazio quando o usuário não tiver informado esse dado, em vez de inventar um valor. Assim, antes de recomendar a chamada da ferramenta, o agente faz a próxima pergunta: "Claro. Poderia me informar o nome do paciente, por favor?"

O LLM também enxerga o texto completo do que o usuário falou. Portanto, quando a pessoa diz "Meu número é 98... desculpa, 89...", o LLM consegue manter apenas os dígitos corrigidos.

É assim que o agente coleta os slots um a um, em uma conversa natural, até que todos os campos obrigatórios sejam preenchidos. Temos um artigo detalhado sobre [como um agente de voz gerencia o estado da conversa em chamadas longas](/blog/estado-da-conversa-agentes-de-voz) que explica como esses slots se mantêm exatos mesmo quando a ligação se estende.

**Observação:** o LLM nunca efetua o agendamento por conta própria. Ele recomenda a ferramenta e suas entradas, e nosso código executa. Isso dá ao nosso código a oportunidade de validar o valor primeiro.

Para aprender sobre Agentes de IA, uso de ferramentas em agentes e Engenharia de Prompts, além de construir um agente de programação em IA do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Validando o valor

O LLM ainda pode cometer erros. Ele pode gerar "2026-02-30", que não é uma data real. Pode omitir um dígito de um número de telefone. Por isso, antes de usar qualquer valor, nosso código precisa validá-lo.

Podemos escrever a validação da seguinte forma:

```python
from datetime import date

def check_appointment_date(value):
    try:
        booking_date = date.fromisoformat(value)
    except ValueError:
        return "invalid_format"
    if booking_date < date.today():
        return "date_in_past"
    return "ok"
```

Aqui fizemos duas verificações:

- `date.fromisoformat` confirma que o valor é uma data real no formato `YYYY-MM-DD`. "2026-02-30" falha aqui.
- A segunda verificação garante que a data não está no passado, pois não podemos agendar uma consulta para ontem.

Se a verificação falhar, nosso código devolve o motivo para o LLM. O LLM então pergunta novamente ao cliente de forma educada: "Desculpe, essa data não parece válida. Poderia me informar a data novamente?"

De maneira semelhante, podemos validar outros dados:

- Um número de telefone precisa ter a quantidade correta de dígitos para o seu país.
- Um ID de pedido precisa seguir o padrão usado pelo sistema, por exemplo, duas letras e seis dígitos.
- Um valor financeiro precisa ser um número positivo dentro do limite permitido.
- Um endereço pode ser consultado em um serviço de busca de endereços para verificar se existe.

Desse modo, qualquer valor incorreto é barrado pelo nosso código antes de chegar ao sistema de agendamento.

## Confirmando com quem ligou

Um valor pode passar por todas as validações e ainda assim estar errado. "Cinco de março" e "quinze de março" são ambas datas válidas. Só quem ligou sabe qual delas é a correta.

Por isso, o agente precisa de uma [etapa de confirmação](/blog/confirmacao-e-correcao-agentes-de-voz). O agente lê o valor de volta e pede para o usuário confirmar.

Existem duas formas comuns de confirmar:

- **Confirmação explícita:** o agente faz uma pergunta direta de sim ou não. "Anotei seu telefone como nove oito sete seis cinco, quatro três dois um zero. Está correto?"
- **Confirmação implícita:** o agente repete o valor dentro da frase seguinte e segue adiante. "Ótimo, agendando para terça-feira, vinte e sete de outubro às três da tarde. Qual é o nome do paciente?" Se o valor estiver errado, o usuário pode corrigir imediatamente.

Para dados em que um erro sai caro — como um número de telefone, um valor em dinheiro ou um número de cartão — usamos confirmação explícita. Para dados em que um erro é barato e fácil de corrigir, usamos confirmação implícita, para que a ligação não fique arrastada.

Quando o usuário diz "Não, é dia quinze, não dia cinco", o agente atualiza apenas aquele slot e confirma novamente. Se o usuário disser apenas "Não", o agente pede somente aquele dado de novo. Ele não reinicia todo o processo do zero.

## Falando valores estruturados de volta

Agora é hora de entender a direção oposta. Quando o agente lê um valor de volta, ele usa o Text-to-Speech (TTS), que transforma texto em voz.

Se entregarmos ao TTS o texto "Sua consulta é em 10/27 às 3:30", ele terá que adivinhar como ler "10/27". Pode falar "dez barra vinte e sete" ou "dez vinte e sete". Nenhuma das opções soa natural.

É aqui que entra a **Text Normalization**. Ela converte a forma escrita na forma falada antes que a voz a pronuncie. A maioria dos motores de TTS tenta fazer isso por conta própria, mas eles podem errar em datas, códigos e números de telefone. Veja alguns exemplos da forma falada correta:

| Forma escrita | Forma falada |
| --- | --- |
| 10/27 | vinte e sete de outubro |
| 3:30 PM | três e meia da tarde |
| `$1,250.50` | mil duzentos e cinquenta dólares e cinquenta centavos |
| 9876543210 | nove oito sete seis cinco, quatro três dois um zero |
| 221B Baker St. | duzentos e vinte e um B, Baker Street |

Uma prática comum para resolver isso é instruir o LLM a já escrever sua resposta na forma falada. Podemos adicionar uma instrução no [system prompt](/blog/system-prompt-para-agentes-de-voz) como esta:

```text
Quando você disser datas, horários, valores ou números de telefone,
escreva-os por extenso, da maneira como uma pessoa falaria em voz alta.
Leia números de telefone e códigos um dígito por vez, em grupos pequenos.
```

Aqui estamos pedindo ao LLM para escrever "vinte e sete de outubro" em vez de "10/27" na resposta. Assim, o TTS tem muito menos a adivinhar. Ler números longos em pequenos grupos também facilita para quem ligou conferir o número mentalmente.

Muitos motores de TTS também suportam **[SSML](https://outcomeschool.com/blog/speech-synthesis-markup-language-ssml)** (Speech Synthesis Markup Language), que permite indicar exatamente à voz como ler um valor, como abaixo:

```xml
<speak>
  Your order ID is <say-as interpret-as="characters">AB12</say-as>.
</speak>
```

Aqui, a tag `say-as` com `interpret-as="characters"` diz à voz para ler "A B um dois" caractere por caractere, em vez de tentar pronunciar "AB12" como uma única palavra. O suporte a essas tags varia de acordo com cada motor de TTS, então precisamos verificar o que nosso motor suporta.

## Lidando com datas

**Datas relativas:** quem liga costuma dizer "amanhã", "próxima sexta" ou "depois de amanhã". O LLM não tem como saber o que "amanhã" significa a menos que saiba qual é a data de hoje. Por isso, devemos sempre colocar a data atual, o dia da semana e o fuso horário do usuário no system prompt, como abaixo:

```text
Hoje é domingo, 18 de outubro de 2026. O fuso horário do usuário é America/Sao_Paulo.
```

Sem essa linha, o LLM não tem uma maneira confiável de saber a data atual, e "próxima sexta" pode virar uma data errada.

**Datas ambíguas:** "próxima sexta" pode significar a sexta-feira desta semana ou a da semana seguinte. Em vez de adivinhar, o agente deve repetir a data exata: "Isso seria sexta-feira, vinte e três de outubro. Está certo?"

**Formatos diferentes:** "05/03" é 3 de maio em alguns países e 5 de março em outros. Esse é mais um motivo para sempre armazenar datas em um formato único e fixo, como `YYYY-MM-DD`, e ler o mês de volta como palavra, nunca como número.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Lidando com números e telefones

Números longos são onde muitos erros acontecem. Um telefone, um número de cartão ou uma conta bancária têm muitos dígitos, e perder um único dígito invalida todo o dado.

Os truques a seguir tornam essa captura confiável:

- **Peça em grupos:** o agente pode pedir o número em partes. "Por favor, me diga os cinco primeiros dígitos." Depois: "E os últimos cinco dígitos." Blocos menores significam menos erros.
- **Trate o jeito como as pessoas falam:** pessoas dizem "meia" para "6", "duplo sete" para "77", "triplo zero" para "000" ou, em inglês, "oh" para "0". O LLM consegue converter essas expressões em dígitos, e podemos mencionar isso no system prompt.
- **Conte os dígitos:** nosso código verifica a quantidade de dígitos. Se um número de 10 dígitos chegar com 9, o agente pede o número novamente.
- **Use o teclado numérico:** para números sensíveis, como número de cartão ou senha (PIN), o agente pode dizer "Por favor, digite o número do seu cartão usando o teclado." O teclado envia dígitos exatos por meio de tons chamados [tons DTMF](/blog/dtmf-teclado-em-agentes-de-voz), dispensando o reconhecimento de fala nesse trecho.
- **Use o identificador de chamadas (caller ID):** se o usuário estiver ligando do mesmo número de telefone de que precisamos, o agente pode perguntar "Podemos usar o número do qual você está ligando?" Assim não há nada para reconhecer.

Da mesma forma, para valores financeiros, números como "quinze" e "cinquenta" (ou "fifteen" e "fifty") soam muito parecidos. Por isso, o agente confirma o valor e também soletra os dígitos: "Então são quinze dólares, um cinco. Correto?"

## Lidando com nomes, soletrações e endereços

Nomes próprios, endereços de e-mail e nomes de ruas costumam ser os mais difíceis, porque muitos deles não são palavras comuns de dicionário. O reconhecimento de fala pode transformar o nome "Kavya" em "cave ya" ou "Gavya".

Os truques abaixo ajudam nesses casos:

- **Peça para o usuário soletrar:** "Você poderia soletrar seu sobrenome para mim, por favor?" Em seguida, o LLM junta as letras em uma única palavra.
- **Use um alfabeto fonético de soletração:** letras como "B", "D", "E", "P" e "T" soam quase iguais pelo telefone. Por isso, muitos agentes aceitam ou sugerem palavras como "B de Bravo" e "D de Delta". O LLM transforma "S de Sierra, H de Hotel" em "SH".
- **Dê dicas ao reconhecimento de fala:** muitos serviços de STT permitem passar uma lista de palavras esperadas, recurso conhecido como [keyword boosting](/blog/keyword-boosting-em-asr) ou vocabulário personalizado. Se passarmos os nomes das ruas de uma cidade ou os nomes dos produtos da nossa empresa, o STT terá muito mais chance de reconhecê-los corretamente.
- **Colete endereços por partes:** em vez de pedir o endereço inteiro de uma vez, o agente pede primeiro o CEP, depois a rua e o número da casa. O CEP geralmente já informa a cidade e o estado, evitando que o usuário precise dizê-los.
- **Consulte o endereço:** nosso código pode enviar o endereço coletado para um serviço de busca de endereços. Se o serviço encontrar uma correspondência próxima, o agente confirma: "Encontrei 221B Baker Street, Londres. Esse é o seu endereço?"

Vamos imaginar que alguém está informando um e-mail. O agente ouve "kavya ponto sharma arroba gmail ponto com". O LLM transforma isso em `kavya.sharma@gmail.com`, nosso código verifica se é um formato de e-mail válido e, então, o agente lê letra por letra a parte anterior ao "@": "K A V Y A ponto S H A R M A arroba gmail ponto com. Está correto?"

Agora ficou claro como um agente de voz lida com dados estruturados como datas, números e endereços — desde as palavras faladas até um valor em que o nosso sistema pode confiar.

## Perguntas Frequentes

### Qual é a diferença entre Inverse Text Normalization e Text Normalization?

Inverse Text Normalization transforma a forma falada na forma escrita, como "vinte e sete" em "27". Text Normalization faz o caminho inverso e transforma a forma escrita na forma falada, como `` `$500` `` em "quinhentos dólares", para que a voz consiga pronunciá-lo. Um agente de voz usa o primeiro depois do Speech-to-Text e o segundo antes do Text-to-Speech.

### Um agente de voz deve confirmar todo valor que o usuário informa?

Não. Para dados em que um erro sai caro — como um número de telefone, um valor em dinheiro ou um número de cartão — o agente usa confirmação explícita com uma pergunta direta de sim ou não. Para dados em que um erro é barato e fácil de corrigir, usa confirmação implícita para que a ligação não pareça lenta.

### Como um agente de voz entende datas relativas como "amanhã" ou "próxima sexta"?

O LLM não tem como saber o que "amanhã" significa sem conhecer a data de hoje. Por isso, colocamos a data atual, o dia da semana e o fuso horário do usuário no system prompt. Para datas ambíguas como "próxima sexta", o agente repete a data exata e pede confirmação ao usuário.

### Por que um agente de voz deve pedir número de cartão ou PIN pelo teclado?

O teclado envia dígitos exatos por meio de tons DTMF, eliminando a necessidade de reconhecimento de fala. Isso evita erros como confundir "quinze" com "cinquenta" ou perder um dígito. Para números sensíveis, como cartão ou senha (PIN), o agente pode pedir para digitá-los no teclado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/structured-inputs-in-voice-agents).
