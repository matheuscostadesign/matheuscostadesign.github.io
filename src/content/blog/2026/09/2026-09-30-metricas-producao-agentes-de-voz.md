---
title: "Métricas de Produção para Agentes de Voz: o que monitorar além da latência"
description: "Descubra quais métricas monitorar em agentes de voz em produção: latência em percentis, WER, turn-taking, qualidade da resposta, conclusão de tarefas e custo."
slug: metricas-producao-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-agent-metrics.webp
imageCaption: "Camadas de métricas essenciais para monitorar agentes de voz em produção, da latência ao resultado de negócio."
comments: true
---

As métricas que importam para um agente de voz em produção são aquelas que nos dizem quão rápido ele responde, quão bem ele escuta, quão bem ele conduz os turnos de fala, quão corretas e claras são suas respostas, se quem ligou conseguiu resolver sua demanda e a que custo. Acompanhamos todas elas em conjunto porque um agente de voz pode parecer excelente em um único número e, ainda assim, falhar com o usuário.

Neste artigo, vamos aprender quais métricas realmente importam para um agente de voz em produção. Também veremos por que um único indicador nunca é suficiente, como medir latência com percentis, como o Word Error Rate (WER) mostra o quão bem o agente escuta, como avaliamos turn-taking, qualidade da resposta e qualidade da voz, quais métricas de negócio, confiabilidade e custo revelam se o chamador concluiu sua tarefa e como coletamos tudo isso em cada chamada.

Vamos abordar os seguintes tópicos:

- O que é um agente de voz em produção?
- Por que um único número não é suficiente
- Métricas de latência
- Por que usamos percentis em vez da média
- Métricas de reconhecimento de fala
- Métricas de turn-taking e interrupção
- Métricas de qualidade da resposta
- Métricas de qualidade de voz
- Métricas de resultado de negócio
- Métricas de confiabilidade e custo
- Como coletamos essas métricas

## O que é um agente de voz em produção?

Um **[agente de voz](/blog/system-design-agente-de-voz-tempo-real)** é um sistema que conversa com uma pessoa usando voz. Ele ouve o usuário, entende o que ele precisa e responde falando.

Muitos agentes de voz funcionam como um pipeline de três etapas:

- **Speech-to-Text (STT)**, também chamado de **Automatic Speech Recognition (ASR)**, transforma o que o usuário disse em texto.
- Um **LLM (Large Language Model)** lê esse texto e decide a resposta. Ele também pode [recomendar uma ferramenta](/blog/function-calling-em-agentes-de-voz), como consultar um agendamento, e nosso código executa essa ferramenta.
- **Text-to-Speech (TTS)** transforma o texto da resposta em voz.

Em uma demonstração, conversamos com o agente algumas vezes em uma sala silenciosa e tudo funciona. Em produção, pessoas reais usam o agente todos os dias, por exemplo quando ele atende o telefone de uma clínica. Milhares de pessoas ligam com sotaques diferentes, de ruas barulhentas, em redes instáveis e com perguntas que nunca planejamos. Por isso, precisamos medir o quão bem ele realmente funciona.

É aí que entram as **métricas**. Uma métrica é um número que acompanhamos continuamente para saber o quão bem algo está funcionando.

## Por que um único número não é suficiente

Digamos que acompanhamos apenas uma métrica: o número de chamadas que o agente atendeu. O painel mostra 10.000 chamadas nesta semana.

Porém, isso não nos diz:

- O agente respondeu rápido ou os chamadores ficaram esperando em silêncio?
- O agente ouviu corretamente o que a pessoa disse?
- Ele parou de falar quando o usuário interrompeu?
- Ele deu a resposta correta?
- Quem ligou conseguiu resolver o que precisava ou desligou antes?

Uma chamada de voz tem várias camadas, e cada uma pode falhar de forma independente. Por isso, agrupamos as métricas por camada, como abaixo:

```text
+--------------------------------------------+
| Camada 1: Velocidade                       |
| Quão rápido ele responde?                  |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Camada 2: Audição                          |
| Ele ouviu as palavras corretamente?        |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Camada 3: Turn-taking                      |
| Ele sabe quando falar e quando parar?      |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Camada 4: Resposta e Voz                   |
| A resposta está correta e clara?           |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Camada 5: Resultado                        |
| O chamador conseguiu resolver sua demanda? |
+--------------------------------------------+
```

Aqui, as quatro primeiras camadas nos mostram como o agente se comporta. A última camada revela se isso realmente ajudou o chamador. Junto com elas, também acompanhamos confiabilidade e custo.

Agora, vamos explorar cada camada, começando pela velocidade.

## Métricas de latência

**Latência** é o tempo que esperamos até que algo aconteça. Em um agente de voz, a latência mais importante é a **latência de resposta**: o tempo desde o momento em que o usuário para de falar até o instante em que ele ouve o primeiro som da resposta. Ela também é chamada de **[latência voice-to-voice](/blog/latencia-voice-to-voice-como-medir)** ou **latência de ponta a ponta**.

Em uma conversa humana, o intervalo entre uma pessoa parar de falar e a outra começar é muito curto. Um estudo conhecido sobre conversas em 10 idiomas mostrou que essa pausa costuma girar em torno de 200 milissegundos. Por isso, quando um agente de voz leva 2 ou 3 segundos para responder, o chamador começa a se repetir ou acha que a ligação caiu.

A latência de resposta não é uma etapa única. Ela é a soma de várias etapas. Vamos observar um turno da conversa abaixo:

```text
Usuário para de falar
         ↓
Detecção de fim de turno
(o agente decide que o usuário terminou)
         ↓
STT gera o texto final
         ↓
LLM gera o primeiro token da resposta
         ↓
TTS gera o primeiro bloco de áudio
         ↓
Áudio viaja pela rede
         ↓
Usuário ouve o primeiro som
```

Assim, junto com a latência total de resposta, também monitoramos o tempo de cada etapa:

- **Atraso de fim de turno (end-of-turn delay):** quanto tempo o agente espera antes de [decidir que o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz).
- **Latência de STT:** quanto tempo leva para gerar o texto final.
- **Tempo até o primeiro token do LLM (TTFT):** quanto tempo o LLM leva para produzir o primeiro token (uma palavra ou parte de uma palavra) da resposta.
- **Tempo até o primeiro byte do TTS (TTFB):** quanto tempo o TTS leva para produzir o primeiro bloco de áudio.
- **Latência de chamada de ferramenta (tool call):** quanto tempo uma ferramenta, como uma [consulta ao banco de dados](/blog/chamadas-lentas-ferramentas-agentes-voz), leva para executar.

A grande vantagem é que, quando a latência total de resposta sobe, esses tempos por etapa nos dizem exatamente qual componente ficou lento. Temos um artigo detalhado sobre [como montar um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como distribuir o tempo total entre essas etapas.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Por que usamos percentis em vez da média

Agora, a pergunta é: como transformamos milhares de medições de latência em um número que podemos acompanhar?

A primeira ideia costuma ser a média. Mas a média esconde os turnos lentos. A melhor maneira de enxergar isso é com um exemplo.

Digamos que temos a latência de resposta de 10 turnos em milissegundos:

```text
600, 650, 700, 700, 750, 800, 850, 900, 1000, 3000
```

A média é 9950 / 10 = 995 milissegundos. Parece aceitável. Porém, um chamador esperou 3 segundos inteiros, e a média não revela essa experiência de jeito nenhum.

É aí que entra o **percentil**. Um percentil nos diz o valor igual ou abaixo do qual uma determinada fração dos turnos se encontra.

- **p50** (a mediana): metade dos turnos leva esse tempo ou menos. Aqui, o p50 é 750 milissegundos.
- **p90**: 90% dos turnos levam esse tempo ou menos. Aqui, o p90 é 1000 milissegundos.
- **p95** e **p99**: a mesma ideia para 95% e 99% dos turnos.

Aqui, usamos o método do rank mais próximo (nearest-rank). Ordenamos os valores e pegamos o elemento na posição `ceil(p / 100 * count)`. Para o p90, essa é a posição 9, que vale 1000.

Podemos calcular isso em código como abaixo:

```python
import math

def percentile(values, p):
    sorted_values = sorted(values)
    rank = math.ceil(p / 100 * len(sorted_values))
    return sorted_values[rank - 1]

latencies = [600, 650, 700, 700, 750, 800, 850, 900, 1000, 3000]

print(percentile(latencies, 50))
print(percentile(latencies, 90))
print(percentile(latencies, 99))
```

A saída será:

```text
750
1000
3000
```

Aqui, podemos ver que o p99 captura o usuário que esperou 3 segundos, enquanto a média de 995 milissegundos ocultou esse problema.

Um agente de voz em produção lida com um volume enorme de turnos todos os dias, então mesmo 1% de turnos lentos representa muitos chamadores insatisfeitos. Por isso, acompanhamos o p50 para conhecer a experiência típica, e o p95 ou p99 para acompanhar as piores experiências.

Isso cobre velocidade. Agora, vamos avançar para audição.

## Métricas de reconhecimento de fala

Se o agente ouve as palavras erradas, o LLM responde à pergunta errada e tudo o que vem depois desanda.

A métrica padrão para isso é o **Word Error Rate (WER)**. Ele compara o que o usuário realmente disse (a **referência**) com o que o STT produziu (a **hipótese**) e conta três tipos de erro:

- **Substituição (S):** uma palavra é trocada por outra errada.
- **Deleção (D):** uma palavra é omitida.
- **Inserção (I):** uma palavra extra é adicionada.

A fórmula é:

**WER = (S + D + I) / N**

Aqui, `N` é o número total de palavras na referência.

Vamos ver um exemplo. O usuário disse:

```text
I want to book a table for four people tonight
```

O STT produziu:

```text
I want to look a table for people tonight
```

Aqui, podemos notar que:

- "book" virou "look". Isso é 1 substituição.
- "four" desapareceu. Isso é 1 deleção.
- Não há palavras extras. São 0 inserções.

A referência tem 10 palavras. Logo, WER = (1 + 1 + 0) / 10 = 0,2, o que equivale a 20%. Quanto menor o WER, melhor.

Para calcular o WER, precisamos do texto exato do que o usuário falou. Portanto, revisores ouvem uma amostra de chamadas e transcrevem o texto correto, e comparamos a saída do STT com essa transcrição.

Porém, o WER trata todas as palavras com o mesmo peso, e nem todas as palavras têm a mesma importância. No exemplo acima, perder a palavra "four" é muito pior do que perder um artigo pequeno como "a", porque agora a reserva ficou sem o número de pessoas.

Por isso, junto com o WER, também acompanhamos:

- **Acurácia de entidades:** com que frequência o agente acerta informações críticas, como nomes, números de telefone, datas, códigos de pedido e valores.
- **Acurácia de palavras-chave:** com que frequência o agente reconhece corretamente os [termos de domínio](/blog/keyword-boosting-em-asr) importantes para o negócio, como nomes de produtos ou medicamentos.

Também medimos o WER separadamente por grupos de chamadores, como [diferentes sotaques ou chamadas vindas de locais barulhentos](/blog/sotaques-e-ruido-agentes-de-voz). Um WER geral pode parecer bom enquanto um grupo específico de usuários enfrenta dificuldades constantes.

## Métricas de turn-taking e interrupção

Um agente de voz precisa saber quando o usuário terminou de falar e precisa parar rapidamente quando o usuário o interrompe.

Estas são as métricas que acompanhamos para [turn-taking](/blog/turn-taking-em-agentes-de-voz):

- **Taxa de corte prematuro (early cut-off rate):** com que frequência o agente [começa a falar quando o usuário fez apenas uma pausa](/blog/por-que-agentes-de-voz-cortam-usuarios), sem ter terminado. Por exemplo, o usuário diz "Meu número é 98765..." e faz uma pausa para lembrar o restante, e o agente já começa a responder.
- **Taxa de falsa interrupção:** com que frequência o agente para de falar por causa de um som que não era uma interrupção real, como [uma tosse, um "ok" curto ou ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz).
- **Tempo de parada em barge-in:** quando o usuário interrompe o agente (o chamado **[barge-in](/blog/o-que-e-barge-in-agentes-de-voz)**), quanto tempo o agente leva para [parar de falar](/blog/parar-fala-instantaneamente-agentes-voz).
- **Silêncio morto (dead air):** silêncios longos em que nenhum dos lados fala, geralmente porque o agente está aguardando uma etapa lenta.

Algumas dessas métricas competem entre si. Se o agente esperar mais tempo antes de responder, a taxa de corte prematuro cai, mas a latência de resposta sobe. Por isso, precisamos observá-las juntas e encontrar o equilíbrio ideal para o nosso caso de uso.

## Métricas de qualidade da resposta

Agora, digamos que o agente responde rápido e ouve corretamente. A próxima pergunta é: a resposta está certa? Estas são as métricas que acompanhamos para avaliar as respostas:

- **Acurácia da resposta:** com que frequência a resposta corresponde aos dados e às regras do nosso negócio.
- **Taxa de alucinação:** com que frequência o agente [afirma algo que não é verdade](/blog/por-que-llms-alucinam-explicacao-tokens), como um preço incorreto ou um horário de funcionamento errado.
- **Taxa de sucesso em chamadas de ferramentas:** com que frequência o LLM recomenda a ferramenta correta com os parâmetros certos, e a ferramenta executa sem erro.
- **Aderência a instruções:** com que frequência o agente segue suas regras, como não dar aconselhamento médico ou sempre [confirmar um agendamento](/blog/confirmacao-e-correcao-agentes-de-voz) antes de salvá-lo.

Não conseguimos medir a maioria dessas métricas com uma fórmula simples. Por isso, [revisamos amostras de chamadas reais](/blog/avaliacao-de-agentes-de-voz), seja com avaliadores humanos ou com um LLM que pontua a transcrição contra um checklist (prática conhecida como **[LLM-as-a-judge](/blog/llm-as-a-judge-avaliacao-ia)**). Também executamos um conjunto fixo de [conversas de teste](/blog/testes-chamadores-simulados-agentes-voz) sempre que alteramos o prompt ou o modelo, para detectar quedas de qualidade antes que os chamadores percebam.

Se quiser se aprofundar em Avaliação de LLMs e Agentes, LLM-as-a-judge, Avaliação e Testes e em como projetar um Agente de Voz em IA em Tempo Real, você pode aprender tudo em detalhes no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Métricas de qualidade de voz

A resposta pode estar correta, mas se a voz soar robótica ou pronunciar um nome de forma errada, o chamador perde a confiança. Estas são as métricas que acompanhamos para a voz:

- **Mean Opinion Score (MOS):** pessoas ouvem amostras de áudio e atribuem notas, geralmente em uma escala de 1 a 5, em que 5 é a melhor nota. A média dessas avaliações é o MOS.
- **Erros de pronúncia:** com que frequência o TTS [pronuncia incorretamente um nome](/blog/dicionarios-de-pronuncia-para-tts), uma marca, um número ou um endereço.
- **Problemas de áudio:** com que frequência o áudio apresenta falhas, estalos ou cortes.

O MOS exige ouvintes humanos, portanto tem custo elevado. Por isso, aplicamos o MOS em amostras e antes de migrar para qualquer nova voz ou novo modelo de TTS.

## Métricas de resultado de negócio

Agora, é hora de medir se o agente realmente ajudou quem ligou:

- **Taxa de conclusão de tarefas (task completion rate):** a parcela de chamadas em que o usuário resolveu sua demanda, como concluir um agendamento ou tirar uma dúvida.
- **Taxa de contenção (containment rate):** a parcela de chamadas que o agente tratou integralmente sem transferir para um humano.
- **Taxa de transferência:** a parcela de chamadas [transferidas para um atendente humano](/blog/transferencia-chamada-com-contexto-voz).
- **Taxa de abandono:** a parcela de chamadas em que o usuário desligou antes de concluir o que precisava.
- **Tempo médio de atendimento (AHT — Average Handle Time):** quanto tempo uma ligação dura em média.
- **Satisfação do cliente (CSAT):** quão satisfeito o chamador ficou, geralmente medido por uma pesquisa curta ao final da ligação.
- **Taxa de rechamada (repeat call rate):** com que frequência o mesmo usuário volta a ligar em pouco tempo pelo mesmo motivo, indicando que a primeira ligação não resolveu o problema.

Vamos ver um exemplo para entender por que precisamos de mais de uma dessas métricas. Suponha que o agente atendeu 1.000 chamadas em um dia:

```text
700 chamadas: demanda resolvida pelo agente
200 chamadas: transferidas para um humano
100 chamadas: chamador desligou antes de resolver
```

Aqui, a taxa de contenção é 800 / 1000 = 80%, porque 800 chamadas não foram transferidas. Porém, 100 desses 800 chamadores desligaram sem resolver o problema. Logo, a taxa de conclusão de tarefas pelo agente é de apenas 700 / 1000 = 70%.

Se olharmos apenas para a taxa de contenção, vamos acreditar que o agente está performando melhor do que na realidade. Um usuário que desliga frustrado ainda conta como "contido".

Da mesma forma, um tempo médio de atendimento menor nem sempre é sinal positivo. Uma chamada pode ser curta porque o agente resolveu o problema rapidamente ou porque o usuário desistiu. Por isso, sempre analisamos o tempo de atendimento junto com a taxa de conclusão de tarefas.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Métricas de confiabilidade e custo

Um agente de voz depende de vários serviços: rede de telefonia, STT, LLM, TTS e nossas próprias ferramentas. Qualquer um deles pode falhar.

Estas são as métricas que monitoramos para confiabilidade:

- **Taxa de sucesso de chamadas:** a parcela de chamadas que ocorrem sem nenhuma falha técnica.
- **Taxa de erro por serviço:** com que frequência STT, LLM ou TTS retornam erro ou estouram o tempo limite (timeout).
- **Taxa de fallback:** com que frequência o agente precisa alternar para um serviço reserva ou dizer "Desculpe, estou com dificuldades técnicas" porque algum componente falhou.

E estas são as métricas que acompanhamos para custo:

- **Custo por minuto:** o [custo total de telefonia, STT, LLM e TTS para um minuto de conversa](/blog/custo-por-minuto-agentes-de-voz).
- **Custo por tarefa concluída:** o custo total dividido pelo número de chamadas em que a demanda foi efetivamente resolvida.

O custo por tarefa concluída é a métrica mais útil. Digamos que o agente A custe 50 dólares para 1.000 chamadas e conclua 500 delas. Isso dá 0,10 dólar por tarefa concluída. O agente B custa 70 dólares para 1.000 chamadas e conclui 900 delas. Isso dá cerca de 0,078 dólar por tarefa concluída. Assim, o agente B custa mais por chamada, mas custa menos por tarefa concluída.

## Como coletamos essas métricas

Para acompanhar tudo isso, precisamos [registrar logs de cada turno de cada chamada](/blog/observabilidade-em-agentes-de-ia): os timestamps de cada etapa, o áudio, o texto do STT, a resposta do LLM, quaisquer chamadas de ferramentas e quaisquer erros.

Um log simples de um turno pode ter a estrutura abaixo:

```text
{
  "call_id": "c_1024",
  "turn": 3,
  "user_stopped_at_ms": 15200,
  "stt_final_at_ms": 15450,
  "llm_first_token_at_ms": 15800,
  "tts_first_audio_at_ms": 15950,
  "transcript": "I want to book a table for four people tonight",
  "tool_called": null,
  "error": null
}
```

Aqui, podemos ver que a latência de resposta desse turno, antes da rede, é 15950 - 15200 = 750 milissegundos. Também vemos que o LLM levou 15800 - 15450 = 350 milissegundos para produzir o primeiro token após o término do STT.

Com esses logs em mãos:

- Primeiro, calculamos as métricas por turno, como latência e interrupções, além do WER nas amostras revisadas.
- Depois, calculamos as métricas por chamada, como conclusão de tarefas, transferência e abandono.
- Em seguida, exibimos tudo em um painel e segmentamos os dados por horário do dia, por grupo de chamadores e por versão do prompt ou do modelo.
- Por fim, configuramos alertas para que, quando a latência p95 ou a taxa de erro ultrapassar um limite, a equipe seja notificada imediatamente.

Dessa forma, quando uma métrica piora, conseguimos abrir exatamente as chamadas por trás daquela queda, ouvi-las e encontrar a causa raiz. Temos um artigo detalhado sobre [como depurar uma chamada ruim de agente de voz usando traces e gravações](/blog/debugging-chamadas-agentes-de-voz) que explica isso passo a passo.

Agora você já entende quais métricas importam para um agente de voz em produção, como medir cada uma delas e por que precisamos analisá-las em conjunto em vez de confiar em um único número.

## Perguntas Frequentes

### Quão rápido um agente de voz deve responder?

Um agente de voz deve responder próximo ao ritmo da conversa humana. Um estudo conhecido sobre conversas em 10 idiomas mostrou que o intervalo entre uma pessoa parar de falar e a outra começar costuma ficar em torno de 200 milissegundos. Quando um agente de voz demora 2 ou 3 segundos para responder, o chamador começa a se repetir ou acredita que a ligação caiu.

### Qual é a diferença entre taxa de contenção e taxa de conclusão de tarefas?

A taxa de contenção contabiliza as chamadas tratadas pelo agente sem transferência para um humano, enquanto a taxa de conclusão de tarefas mede as chamadas em que o usuário realmente resolveu sua demanda. Um chamador que desliga frustrado ainda conta como contido. Por isso, olhar apenas para a taxa de contenção faz o agente parecer melhor do que realmente é.

### Um tempo médio de atendimento menor é sempre melhor para um agente de voz?

Não. Um tempo médio de atendimento menor nem sempre é bom. Uma ligação pode ser curta porque o agente resolveu o problema rapidamente ou porque o chamador desistiu. Por isso, sempre analisamos o tempo médio de atendimento em conjunto com a taxa de conclusão de tarefas.

### Por que o custo por tarefa concluída é melhor do que o custo por chamada?

O custo por tarefa concluída mostra quanto realmente pagamos por cada chamador que conseguiu resolver sua necessidade. Um agente que custa mais por chamada ainda pode custar menos por tarefa concluída se conseguir resolver muito mais ligações com sucesso.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-agent-metrics).
