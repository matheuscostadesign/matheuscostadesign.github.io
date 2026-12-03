---
title: "Testes com Chamadores Simulados: automatizando QA de ponta a ponta em agentes de voz"
description: "Chamadores simulados usam um agente de IA para ligar ao seu agente de voz com um objetivo real e avaliar automaticamente se a tarefa foi concluída."
slug: testes-chamadores-simulados-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/simulated-caller-testing.webp
imageCaption: "Fluxo de testes automatizados com chamadores simulados avaliando um agente de voz de ponta a ponta."
comments: true
---

Chamadores simulados testam um agente de voz automaticamente fazendo com que um agente de IA finja ser uma pessoa real ligando, faça uma chamada para o nosso agente de voz com um objetivo definido e, em seguida, permita que um avaliador verifique se o nosso agente cumpriu seu trabalho corretamente.

Neste artigo, vamos aprender como chamadores simulados testam um agente de voz de forma automatizada. Também veremos por que testar um agente de voz manualmente é tão difícil, do que é feito um chamador simulado, como uma chamada de teste acontece do início ao fim, como a chamada é avaliada, como fazemos os chamadores soarem como pessoas reais e onde chamadores simulados funcionam bem e onde falham.

Vamos abordar os seguintes tópicos:

- O que é um agente de voz?
- Por que testar um agente de voz manualmente é tão difícil?
- O que é um chamador simulado?
- Do que é feito um chamador simulado
- Como uma chamada de teste acontece do início ao fim
- Como a chamada de teste é avaliada
- Fazendo chamadores simulados soarem como chamadores reais
- Executando centenas de chamadas de teste ao mesmo tempo
- Onde chamadores simulados funcionam bem e onde falham

## O que é um agente de voz?

**Um agente de voz é um sistema que conversa com pessoas por meio de uma ligação telefônica ou de um microfone, entende o que elas dizem e responde com voz falada.**

Um agente de voz típico funciona em três etapas:

- **ASR (Automatic Speech Recognition)** escuta quem está ligando e transforma a fala em texto.
- **LLM (Large Language Model)** lê esse texto e decide o que dizer em seguida. Ele também pode pedir ao nosso código para [executar uma ferramenta](/blog/function-calling-em-agentes-de-voz), por exemplo, para consultar um agendamento.
- **TTS (Text-to-Speech)** transforma o texto da resposta em voz falada.

Temos um artigo detalhado sobre [como projetar um agente de voz em IA em tempo real](/blog/system-design-agente-de-voz-tempo-real) que explica esse processo passo a passo.

Digamos que construímos um agente de voz para uma clínica odontológica chamada Smile Dental. Um paciente liga pedindo uma limpeza para a próxima terça-feira. O agente verifica os horários livres, oferece um horário e conclui o agendamento.

Agora, a pergunta é: como sabemos que o nosso agente faz isso corretamente, todas as vezes, para todo tipo de pessoa que ligar?

## Por que testar um agente de voz manualmente é tão difícil?

A forma mais simples de testar um agente de voz é pegar o telefone e ligar para ele nós mesmos.

Isso funciona nas primeiras chamadas. Mas logo surgem os seguintes problemas.

**Problema 1: Existem muitos tipos diferentes de chamadores.** Uma pessoa fala rápido. Outra muda de ideia no meio da conversa. Outra liga de uma rua movimentada. Outra pede algo que a clínica não oferece. Não conseguimos cobrir todos esses cenários ligando manualmente.

**Problema 2: Cada mudança pode quebrar alguma coisa.** Alteramos uma linha no [prompt](/blog/system-prompt-para-agentes-de-voz), que é o texto de instrução que damos ao LLM, para corrigir um problema no agendamento. De repente, o fluxo de cancelamento para de funcionar. Para detectar isso, precisamos testar todos os fluxos novamente após cada mudança. Ligar para o agente 50 vezes manualmente depois de cada pequeno ajuste não é prático.

**Problema 3: O mesmo teste nunca é exatamente igual.** Quando ligamos para o agente duas vezes, falamos de maneiras ligeiramente diferentes. O agente também responde de forma um pouco diferente, porque um LLM nem sempre produz as mesmas palavras. Assim, fica difícil comparar o resultado de hoje com o de ontem.

**Problema 4: Um agente de voz não se resume apenas a palavras.** Uma resposta pode estar correta no texto e, ainda assim, resultar em uma chamada ruim. O agente pode [levar três segundos para responder](/blog/latencia-voice-to-voice-como-medir), falar por cima do chamador ou [parar de falar quando a pessoa tosse](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz). Um teste apenas em texto não detecta esses problemas.

Precisávamos de uma solução para isso, e os chamadores simulados foram criados para resolver esse problema.

## O que é um chamador simulado?

**Um chamador simulado é um agente de IA que age como uma pessoa real ligando para o nosso agente de voz. Ele recebe um papel e um objetivo, normalmente fala com o nosso agente usando voz real e mantém a conversa acontecendo até que o objetivo seja alcançado ou a chamada termine.**

Ou seja, em vez de um humano pegar o telefone, deixamos outro agente de IA fazer a ligação.

Assim, agora temos dois agentes na mesma chamada:

- **O agente sob teste**: o nosso agente de voz, aquele que queremos verificar.
- **O chamador simulado**: o agente de IA que finge ser um cliente.

Pense nisso como uma entrevista simulada. Um amigo finge ser o entrevistador para que possamos praticar antes da entrevista real. Aqui, o chamador simulado é o amigo, e o nosso agente de voz é quem está sendo entrevistado.

## Do que é feito um chamador simulado

Um chamador simulado é construído com as mesmas peças de um agente de voz, mas atua do outro lado da chamada. Ele possui as seguintes partes.

**Parte 1: O cenário.** É a descrição escrita de quem está ligando e o que essa pessoa deseja. Um cenário normalmente contém:

- **Persona**: quem é o chamador. Por exemplo, "Riya, 34 anos, educada, fala rápido, um pouco impaciente."
- **Objetivo**: o que o chamador quer. Por exemplo, "Agendar uma limpeza dentária para a próxima terça-feira à tarde."
- **Fatos**: os dados que o chamador conhece. Por exemplo, "Seu número de telefone é 98765 43210. Sua data de nascimento é 12 de março de 1991."
- **Comportamento**: como o chamador age. Por exemplo, "Mude o horário uma vez depois que o agente oferecer o primeiro horário disponível."

**Parte 2: O LLM do chamador.** É um LLM que lê o cenário e decide o que o chamador diz em seguida. Uma chamada é composta por **turnos**, e um turno corresponde a uma vez que um dos lados fala. A cada turno, o LLM do chamador reage ao que o nosso agente acabou de dizer, exatamente como uma pessoa real. Ele não segue um roteiro fixo.

**Parte 3: O TTS do chamador.** É um modelo de TTS que transforma o texto do chamador em fala, para que o nosso agente ouça áudio real, e não texto.

**Parte 4: O ASR do chamador.** É um modelo de ASR que transforma a resposta falada do nosso agente de volta em texto, para que o LLM do chamador possa lê-la e decidir a próxima fala.

**Nota:** muitos sistemas de teste também oferecem um modo somente texto que pula a Parte 3 e a Parte 4. Ele é mais rápido e barato, mas não testa o ASR, o TTS nem o tempo de resposta do nosso agente.

**Parte 5: Os critérios de sucesso.** É a lista de coisas que precisam acontecer para o teste ser aprovado. Por exemplo, o agente precisa confirmar o horário final com o chamador.

Um cenário completo pode ser escrito como abaixo:

```text
{
  "persona": "Riya, educada, fala rápido, um pouco impaciente",
  "goal": "Agendar uma limpeza dentária para a próxima terça-feira à tarde",
  "facts": { "phone": "98765 43210", "dob": "12 de março de 1991" },
  "behavior": "Mudar o horário uma vez após o primeiro horário oferecido",
  "success_criteria": [
    "Pede o número de telefone antes de agendar",
    "Agenda um horário na terça-feira à tarde",
    "Confirma o horário final para o chamador"
  ]
}
```

Aqui, o LLM do chamador lê os campos `persona`, `goal`, `facts` e `behavior`. O avaliador, sobre o qual aprenderemos em breve, lê o campo `success_criteria`.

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

## Como uma chamada de teste acontece do início ao fim

Agora, vamos ver o que acontece durante uma chamada de teste. A melhor forma de entender isso é acompanhando um exemplo.

**Passo 1:** O sistema de testes inicia uma chamada para o nosso agente de voz. Ele pode [discar para o número de telefone real](/blog/chamadas-telefonicas-agentes-de-voz) do agente ou se conectar diretamente ao [stream de áudio do agente pela internet](/blog/webrtc-vs-websocket-agentes-de-voz).

**Passo 2:** Nosso agente atende e diz: "Olá, obrigado por ligar para a Smile Dental. Como posso ajudar?"

**Passo 3:** O ASR do chamador transforma esse áudio em texto.

**Passo 4:** O LLM do chamador lê o texto junto com o cenário e decide a resposta: "Oi, eu quero agendar uma limpeza para a próxima terça-feira, à tarde se possível."

**Passo 5:** O TTS do chamador fala essa frase na ligação.

**Passo 6:** Nosso agente ouve a frase, executa seu próprio ASR, LLM e TTS, e fala sua resposta. O ciclo volta para o Passo 3.

**Passo 7:** O ciclo continua até que o LLM do chamador decida que o objetivo foi atingido e desligue, que o agente encerre a ligação ou que a chamada ultrapasse um número máximo de turnos.

Vamos ver esse fluxo em um diagrama:

```text
+--------------------------------+
|       Chamador Simulado        |
|     (cenário + LLM + TTS)      |
+--------------------------------+
                ↓
         fala do chamador
                ↓
+--------------------------------+
|      Nosso Agente de Voz       |
|       (ASR + LLM + TTS)        |
+--------------------------------+
                ↓
          fala do agente
                ↓
+--------------------------------+
|    ASR do Chamador Simulado    |
|  (converte resposta em texto)  |
+--------------------------------+
                ↓
     de volta ao LLM chamador
```

Durante a chamada, o sistema de testes registra:

- O áudio completo de ambos os lados.
- A transcrição, que é o texto escrito de cada turno.
- O instante em que cada lado começou e parou de falar.
- Cada ferramenta que o nosso agente pediu para executar, com sua entrada e saída, quando o sistema de testes consegue ler os logs do nosso agente.

Usamos essa gravação para avaliar a chamada.

**Mais um detalhe importante para observar:** o número máximo de turnos é fundamental. Sem ele, dois agentes de IA educados podem ficar dizendo "Há mais alguma coisa em que eu possa ajudar?" e "Não, obrigado." um para o outro em loop. O limite interrompe a ligação e a marca como falha.

## Como a chamada de teste é avaliada

Agora que aprendemos como uma chamada de teste funciona, é hora de entender como decidimos se ela passou ou falhou.

A avaliação acontece de duas maneiras.

**Forma 1: Verificações baseadas em regras.** Algumas coisas podem ser checadas com código simples, porque a resposta é objetiva. Por exemplo:

- O agente chamou a ferramenta `book_appointment`?
- A data na entrada da ferramenta foi a próxima terça-feira?
- A chamada terminou em menos de 20 turnos?

Essas verificações são rápidas, baratas e produzem a mesma resposta sempre.

Algumas verificações baseadas em regras analisam a gravação de áudio, não o texto. Por exemplo:

- **Latência**: quanto tempo o agente levou para começar a falar depois que o chamador parou. Por exemplo, podemos reprovar a chamada se qualquer resposta demorar mais de 1,5 segundo.
- **Interrupções**: quantas vezes o agente [falou por cima do chamador](https://outcomeschool.com/blog/overlapping-speech-in-voice-agents).
- **Silêncio**: por quanto tempo a ligação ficou muda, sem ninguém falando.

Essas medições resolvem o Problema 4 visto antes, porque verificam como o agente soa e se comporta durante a ligação, não apenas o que ele diz.

**Forma 2: LLM-as-a-judge.** Algumas coisas não podem ser verificadas com uma regra simples. Por exemplo: "O agente manteve a educação quando o chamador ficou impaciente?" ou "O agente confirmou o horário final com o chamador?" O agente pode confirmar o horário de várias maneiras diferentes, então uma regra fixa acabaria deixando passar algumas delas.

É aí que entra o [LLM-as-a-judge](/blog/llm-as-a-judge-avaliacao-ia). **LLM-as-a-judge significa entregar a transcrição completa e os critérios de sucesso para um LLM e pedir que ele decida, para cada critério, se passou ou falhou, apresentando uma justificativa curta.**

O avaliador pode responder em um formato como o abaixo:

```text
{
  "results": [
    {
      "criterion": "Pede o número de telefone antes de agendar",
      "pass": true,
      "reason": "Pediu no turno 3, agendou no turno 6."
    },
    {
      "criterion": "Agenda um horário na terça-feira à tarde",
      "pass": true,
      "reason": "Agendou terça-feira às 15h30."
    },
    {
      "criterion": "Confirma o horário final para o chamador",
      "pass": false,
      "reason": "Disse 'Tudo certo por aqui' sem informar o horário."
    }
  ]
}
```

Aqui, conseguimos ver que o terceiro critério falhou, e o motivo nos mostra exatamente o que deu errado. Agora sabemos o que corrigir no prompt do agente.

**Nota:** precisamos escrever cada critério como uma afirmação clara e específica, para que o avaliador tenha menos margem para adivinhação.

Para aprender Avaliação de LLMs e Agentes, LLM-as-a-judge e Avaliação e Testes em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Fazendo chamadores simulados soarem como chamadores reais

Se todo chamador simulado falar com voz calma e clara em uma sala silenciosa, nosso agente pode passar em todos os testes e ainda assim falhar com pessoas reais. Portanto, precisamos fazer com que os chamadores se comportem como chamadores reais.

Podemos fazer isso variando os seguintes elementos no cenário e no áudio.

**Personas diferentes:** um cliente irritado, uma pessoa idosa confusa, alguém que passa dados errados primeiro e corrige depois, e alguém que faz perguntas fora do assunto.

**Vozes e sotaques diferentes:** escolhemos diferentes vozes de TTS, velocidades e [sotaques](/blog/sotaques-e-ruido-agentes-de-voz) para o TTS do chamador, de modo que o ASR do nosso agente seja testado em vários tipos de fala.

**Ruído de fundo:** misturamos sons como trânsito, um bebê chorando ou uma TV ao áudio do chamador antes que ele chegue ao nosso agente, para conferir se o agente ainda consegue entender a pessoa.

**Interrupções:** instruímos o chamador a começar a falar enquanto o agente ainda está falando, para verificar se nosso agente [para e escuta](/blog/o-que-e-barge-in-agentes-de-voz).

**Pausas e palavras de preenchimento:** instruímos o chamador a dizer "hã..." e parar por dois segundos no meio de uma frase, para garantir que nosso agente não [corte o usuário cedo demais](/blog/por-que-agentes-de-voz-cortam-usuarios).

**Casos extremos:** um chamador que permanece em silêncio, ou um chamador que pede para falar com um atendente humano.

A melhor parte é que escrevemos um cenário e criamos muitas versões dele. O mesmo objetivo de "agendar uma limpeza" pode ser testado com 10 personas, 5 sotaques e 3 níveis de ruído. Isso nos gera 10 × 5 × 3 = 150 chamadas de teste diferentes a partir de um único objetivo. Isso resolve o Problema 1 visto anteriormente.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Executando centenas de chamadas de teste ao mesmo tempo

Um testador humano consegue fazer uma ligação por vez. O sistema de testes pode iniciar muitas chamadas simuladas simultaneamente, desde que nosso agente e nossa infraestrutura de telefonia consigam [suportar essa carga](/blog/escalando-agentes-de-voz-concorrencia).

Assim, uma configuração típica funciona da seguinte forma:

- Mantemos uma **suíte de testes**: uma lista salva de cenários que cobre todos os fluxos importantes, como agendamento, cancelamento, reagendamento e solicitação de atendimento humano.
- Toda vez que alteramos o prompt, o modelo, a voz ou o código, a suíte de testes é executada automaticamente antes de a nova versão ir para produção.
- O sistema executa cada cenário algumas vezes, porque o LLM não responde da mesma maneira todas as vezes. Se um cenário passa 9 vezes em 10, sabemos que ele ainda não é totalmente confiável.
- Ao final, recebemos um relatório: quais cenários passaram, quais falharam, a taxa de aprovação e a latência média.

Isso se chama **teste de regressão**. Significa verificar se uma nova alteração não quebrou algo que já funcionava antes. Isso resolve o Problema 2 mencionado anteriormente. E, como os mesmos cenários salvos são executados sempre, podemos comparar a taxa de aprovação de hoje com a de ontem, mesmo que cada chamada individual seja um pouco diferente. Isso resolve o Problema 3.

Vamos resumir em uma tabela as diferenças entre testes manuais e chamadores simulados para facilitar o entendimento.

| Aspecto | Teste manual | Chamadores simulados |
| --- | --- | --- |
| Chamadas ao mesmo tempo | Uma | Muitas ao mesmo tempo |
| Custo por chamada | Tempo de uma pessoa | Uso de modelos e telefonia |
| Repetibilidade | Baixa, falamos de forma diferente | Alta, mesmo cenário toda vez |
| Variedade de chamadores | Limitada ao testador | Muitas personas, sotaques e ruídos |
| Execução após cada mudança | Raramente | Automaticamente |
| Captura problemas sutis | Boa, um humano percebe o tom | Depende do avaliador e das verificações |

Aqui, vemos que um humano ainda é melhor para perceber detalhes sutis, como um tom estranho na voz do agente.

## Onde chamadores simulados funcionam bem e onde falham

**Onde funcionam bem:**

- Testar novamente todos os fluxos importantes após cada mudança.
- Testar muitos sotaques, níveis de ruído e personas que uma equipe pequena não conseguiria cobrir manualmente.
- Reproduzir uma chamada real que falhou: pegamos uma [chamada que deu errado em produção](/blog/debugging-chamadas-agentes-de-voz), transformamos em cenário e mantemos na suíte de testes para que o mesmo bug não volte sem ser percebido.

**Onde falham:**

- **Um chamador simulado não é uma pessoa real.** Pessoas reais dizem coisas inesperadas que nenhum cenário descreveu. Portanto, a suíte de testes só cobre aquilo em que pensamos.
- **O LLM do chamador pode se comportar de forma perfeita demais.** Ele frequentemente fala em frases limpas e completas. Chamadores reais murmuram, se repetem e fogem do assunto. Por isso, precisamos instruir o chamador a ser confuso de propósito.
- **O chamador pode sair do roteiro.** Às vezes, o LLM do chamador esquece seu objetivo ou inventa fatos que não estão no cenário. Nesse caso, a falha foi causada pelo chamador, e não pelo nosso agente.
- **O avaliador pode errar.** Um avaliador baseado em LLM pode aprovar uma chamada ruim ou reprovar uma boa. Precisamos auditar suas decisões periodicamente.
- **Custa dinheiro.** Cada chamada de teste consome LLM, TTS, ASR e, às vezes, uma linha telefônica real. Milhares de chamadas após cada alteração acumulam custos rapidamente.

Portanto, chamadores simulados não substituem o feedback do mundo real. Eles capturam a maioria dos problemas conhecidos logo cedo, e as chamadas reais continuam nos ensinando novos cenários para adicionar à suíte de testes. Temos um artigo completo sobre [como avaliar um agente de voz em IA](/blog/avaliacao-de-agentes-de-voz) que cobre esse processo de ponta a ponta.

Agora você já entende como chamadores simulados testam um agente de voz automaticamente, como uma chamada de teste é executada e avaliada, e onde essa abordagem funciona bem e onde encontra limites.

## Perguntas Frequentes

### Um chamador simulado substitui os testes com pessoas reais?

Não. Um chamador simulado não substitui o feedback do mundo real. Pessoas reais dizem coisas inesperadas que nenhum cenário descreveu, então a suíte de testes só cobre aquilo que previmos. Chamadores simulados capturam a maioria dos problemas conhecidos cedo, enquanto chamadas reais continuam revelando novos cenários para incluir na suíte de testes.

### Por que executamos o mesmo cenário de teste mais de uma vez?

Executamos cada cenário algumas vezes porque o LLM não responde da mesma forma em todas as chamadas. Uma única chamada aprovada não prova que o fluxo funciona de forma confiável. Se um cenário passa 9 vezes em 10, sabemos que ainda não está totalmente estável.

### Podemos testar um agente de voz com texto em vez de áudio?

Sim. Muitos sistemas de teste oferecem um modo somente texto que pula o TTS e o ASR do chamador. Esse modo é mais rápido e mais barato, mas não testa o ASR, o TTS nem o tempo de resposta do nosso agente, deixando passar problemas como respostas lentas ou falar por cima do chamador.

### Por que uma chamada de teste precisa de um número máximo de turnos?

Uma chamada de teste precisa de um número máximo de turnos para não rodar infinitamente. Sem esse limite, dois agentes de IA educados podem ficar dizendo "Há mais alguma coisa em que eu possa ajudar?" e "Não, obrigado." um para o outro em loop. O limite encerra a ligação e a registra como falha.

### Um chamador simulado pode fazer um teste falhar por engano?

Sim. Às vezes o LLM do chamador esquece seu objetivo ou fornece informações que não estavam no cenário, fazendo com que a falha seja causada pelo chamador e não pelo nosso agente. O LLM avaliador também pode cometer erros, por isso precisamos revisar suas decisões de tempos em tempos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/simulated-caller-testing).
