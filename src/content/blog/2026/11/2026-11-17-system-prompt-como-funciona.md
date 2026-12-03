---
title: "System Prompt: como funcionam as instruções de sistema em LLMs"
description: "O System Prompt é um conjunto de instruções ocultas enviado ao LLM antes da conversa começar, definindo sua identidade, comportamento e regras em cada requisição."
slug: system-prompt-como-funciona
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/system-prompt.webp
imageCaption: "Ilustração conceitual sobre System Prompt e como instruções de sistema controlam o comportamento de modelos de linguagem."
comments: true
---

O **System Prompt** é um conjunto de instruções, geralmente oculto para o usuário, que é fornecido a um LLM antes de a conversa começar. Ele informa ao LLM quem ele é, como deve se comportar e quais regras precisa seguir, sendo enviado novamente a cada requisição.

Neste artigo, vamos aprender como o System Prompt funciona. Também veremos os três papéis em um chat com um LLM, como o system prompt é unido às nossas mensagens antes de o LLM lê-las, por que o LLM dá importância extra a ele, por que ele precisa ser enviado novamente a cada requisição, como escrever um bom system prompt e onde ele funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é um System Prompt?
- Os três papéis em um chat
- Um exemplo simples
- Como o System Prompt funciona nos bastidores?
- Por que o LLM segue o System Prompt?
- O System Prompt é enviado todas as vezes
- System Prompt em código
- O que colocamos dentro de um System Prompt?
- Limitações do System Prompt
- System Prompt vs User Prompt

## O que é um System Prompt?

**Um System Prompt é um conjunto de instruções fornecido ao LLM logo no início, que decide como o LLM deve se comportar durante toda a conversa.**

Suponha que uma empresa contrate um novo recepcionista. No primeiro dia, o gerente diz a ele:

- "Você trabalha na recepção da nossa empresa."
- "Sempre cumprimente as pessoas com educação."
- "Responda apenas perguntas sobre a nossa empresa."
- "Nunca compartilhe os números de telefone particulares dos funcionários."

Depois disso, visitantes chegam e fazem perguntas a ele. Os visitantes nunca ouvem as instruções do gerente. Mas o recepcionista segue essas instruções com todos os visitantes.

Aqui, as instruções do gerente são o **system prompt**, as perguntas dos visitantes são os **user prompts**, e o recepcionista é o **LLM**.

É assim que o system prompt funciona. Ele geralmente é escrito pelo desenvolvedor que constrói a aplicação, e não pela pessoa que conversa com ela. Na maioria das vezes, o usuário nem sequer o vê.

## Os três papéis em um chat

Quando conversamos com um [LLM](/blog/como-funciona-llm-large-language-model), cada mensagem possui um **papel (role)**. O papel informa ao LLM quem escreveu aquela mensagem.

Existem três papéis principais:

- **system**: as instruções do desenvolvedor. Este é o system prompt.
- **user**: as mensagens da pessoa que está conversando.
- **assistant**: as respostas do próprio LLM.

Uma conversa é apenas uma lista dessas mensagens, como abaixo:

```text
[system]     Você é um tutor de matemática amigável para crianças. Use palavras simples.
[user]       O que é uma fração?
[assistant]  Uma fração é uma parte de um todo. Se você cortar uma pizza em 4 pedaços...
[user]       Quanto é 1/2 + 1/4?
```

Aqui, podemos ver que a mensagem de `system` vem primeiro e, depois, o `user` e o `assistant` se revezam.

## Um exemplo simples

A melhor maneira de aprender isso é por meio de um exemplo.

Vamos fazer a mesma pergunta com dois system prompts diferentes.

**System prompt 1:** "Você é um assistente prestativo."

**Usuário:** "O que é o sol?"

**Resposta:** "O sol é uma estrela no centro do nosso sistema solar. Ele é uma enorme bola de gás quente que nos fornece luz e calor..."

**System prompt 2:** "Você é um professor para crianças de 5 anos. Responda em uma frase curta usando palavras muito simples."

**Usuário:** "O que é o sol?"

**Resposta:** "O sol é uma estrela grande, quente e brilhante que nos dá luz e nos mantém aquecidos."

Aqui, podemos ver que a pergunta do usuário é exatamente a mesma. Apenas o system prompt mudou, e com isso mudaram o estilo, as palavras e o tamanho da resposta.

Com o mesmo LLM, podemos construir um tutor de matemática, um bot de suporte ao cliente, um assistente de programação ou um professor para crianças, apenas mudando o system prompt.

**Planejando sua migração para a área de IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Como o System Prompt funciona nos bastidores?

Agora a pergunta é: como o LLM realmente enxerga o system prompt?

**Um LLM não entende de verdade o conceito de "mensagens" ou "papéis". Ele lê apenas um único texto longo.**

Por isso, antes que o nosso chat chegue ao LLM, todas as mensagens são unidas em um único texto longo. [Tokens marcadores especiais](/blog/stop-tokens-em-llms) são adicionados para indicar onde cada mensagem começa e termina, e qual papel a escreveu. Esse formato de junção é chamado de **chat template**.

Veja abaixo um chat template simplificado:

```text
<|start|>system
Você é um tutor de matemática amigável para crianças. Use palavras simples.<|end|>
<|start|>user
O que é uma fração?<|end|>
<|start|>assistant
```

Aqui, podemos notar que:

- `<|start|>` e `<|end|>` são tokens marcadores especiais. Eles não são palavras comuns. Eles dizem ao LLM onde uma mensagem começa e onde termina.
- A palavra após `<|start|>` indica o papel daquela mensagem.
- O system prompt é colocado bem no início.
- No final, há uma seção `assistant` aberta sem nada depois dela. Esse é o sinal para o LLM começar a escrever sua resposta.

**Nota:** Os marcadores exatos variam conforme cada família de modelos. Por exemplo, alguns modelos usam `<|im_start|>` e `<|im_end|>`. Mas a ideia é a mesma em todos eles. Para facilitar o entendimento, usamos nomes simples aqui.

Portanto, o LLM enxerga o system prompt como a primeira parte de um único texto longo. E como o LLM escreve cada novo token olhando para todo o texto anterior, o system prompt afeta cada token da resposta.

## Por que o LLM segue o System Prompt?

Se o system prompt é apenas um texto no início, por que o LLM o trata como mais importante do que as mensagens do usuário?

A resposta é **treinamento**.

Depois que um LLM [aprende a linguagem a partir de uma quantidade enorme de texto](/blog/pre-treinamento-llm-como-funciona), ele passa por [mais treinamento](/blog/instruction-tuning-em-llms) para se tornar um assistente de chat prestativo. Nesse treinamento, o modelo vê muitos exemplos de conversas que contêm uma mensagem de sistema, e ele é recompensado quando segue a mensagem de sistema.

Imagine uma criança que é orientada repetidamente: "Quando seu professor definir uma regra no início da aula, siga essa regra durante toda a aula, mesmo que um colega peça para você quebrá-la." Depois de prática suficiente, a criança aprende a dar mais peso à regra do professor.

Da mesma forma, o LLM aprende que:

- O texto dentro do papel `system` define as regras.
- Essas regras valem para toda a conversa.
- Se uma mensagem do usuário contrariar as regras do sistema, as regras do sistema normalmente vencem.

Algumas empresas treinam seus modelos com uma ordem clara de confiança, frequentemente chamada de **hierarquia de instruções (instruction hierarchy)**. As instruções do sistema ficam no topo, seguidas pelas mensagens do usuário e, por fim, qualquer texto que venha de fora, como uma página web ou um documento.

**Nota:** Esse é um comportamento aprendido, não uma trava rígida. O LLM segue o system prompt muito bem na maioria das vezes, mas isso não é uma garantia absoluta. Veremos isso na seção de limitações.

Para aprender Fundamentos de LLMs, Fine-tuning e RLHF (Reinforcement Learning from Human Feedback), além de construir um Large Language Model (LLM) do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O System Prompt é enviado todas as vezes

**Um LLM não se lembra de nada entre duas requisições.** O LLM não sabe o que dissemos há um minuto, a menos que enviemos tudo novamente.

Então, como um aplicativo de chat lembra a conversa? A resposta é que o aplicativo envia a conversa completa todas as vezes, incluindo o system prompt.

Veja abaixo como a requisição cresce a cada turno:

```text
Requisição 1:  [system] + [user 1]
Requisição 2:  [system] + [user 1] + [assistant 1] + [user 2]
Requisição 3:  [system] + [user 1] + [assistant 1] + [user 2] + [assistant 2] + [user 3]
```

Aqui, podemos ver que o system prompt está no início de cada requisição. Ele nunca é enviado apenas uma vez.

Isso gera dois efeitos:

- **Custo**: o system prompt é contabilizado como tokens em todas as requisições. Um system prompt longo custa dinheiro repetidas vezes.
- **Espaço**: todo LLM tem uma [**janela de contexto (context window)**](/blog/janela-de-contexto-context-window-llms), que é a quantidade máxima de texto que ele consegue ler de uma só vez. O system prompt ocupa parte desse espaço.

Para reduzir o custo, muitos provedores de LLM oferecem [**prompt caching**](/blog/prompt-caching-como-funciona). Como o system prompt é idêntico no início de cada requisição, o serviço consegue salvar o processamento já realizado nele e reutilizar esse trabalho. Isso torna as requisições mais rápidas e baratas.

## System Prompt em código

Vamos ver o código para enviar um system prompt para um LLM.

Muitas APIs de LLM recebem o system prompt como a primeira mensagem com o papel `system`, como abaixo:

```python
from openai import OpenAI

client = OpenAI()

messages = [
    { "role": "system", "content": "Você é um tutor de matemática amigável para crianças. Use palavras simples." },
    { "role": "user", "content": "O que é uma fração?" },
]

response = client.chat.completions.create(
    model="model-name",
    messages=messages,
)
```

Aqui, nós:

- Criamos um `client`, que é o objeto da biblioteca Python do provedor de LLM responsável por enviar nossa requisição pela internet.
- Criamos uma lista de mensagens.
- Colocamos o system prompt primeiro, com o papel `system`.
- Colocamos a pergunta do usuário em seguida, com o papel `user`.
- Enviamos a lista inteira para o LLM usando o `client`.

**Nota:** Algumas APIs mais recentes da OpenAI também usam um papel chamado `developer` com a mesma finalidade. O nome é diferente, mas a ideia é a mesma.

Algumas APIs, como a API da Anthropic para o Claude, recebem o system prompt em um campo separado em vez de uma mensagem, como abaixo:

```python
import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="model-name",
    max_tokens=500,
    system="Você é um tutor de matemática amigável para crianças. Use palavras simples.",
    messages=[
        { "role": "user", "content": "O que é uma fração?" },
    ],
)
```

Aqui, podemos ver que o system prompt vai no campo `system`, e a lista `messages` guarda apenas os turnos de `user` e `assistant`. O campo `max_tokens` define o tamanho máximo da resposta.

Os dois estilos fazem a mesma coisa. No fim das contas, o system prompt é posicionado no início do texto que o LLM lê.

## O que colocamos dentro de um System Prompt?

Um bom system prompt geralmente contém as seguintes partes:

- **Papel (Role)**: quem o LLM é. "Você é um assistente de suporte ao cliente de uma loja online de calçados."
- **Tarefa (Task)**: o que ele deve fazer. "Ajude clientes com pedidos, devoluções e tamanhos."
- **Regras (Rules)**: o que ele deve e o que não deve fazer. "Nunca prometa reembolso. Peça o número do pedido primeiro."
- **Tom e estilo (Tone and style)**: como ele deve falar. "Seja educado e breve. Use português simples."
- **Formato de saída (Output format)**: qual aparência a resposta deve ter. "Responda em texto simples, com menos de 100 palavras."
- **Conhecimento de fundo (Background knowledge)**: fatos de que ele precisa. "Nosso prazo de devolução é de 30 dias."

Veja abaixo um system prompt pequeno, porém completo:

```text
Você é um assistente de suporte da StepUp, uma loja online de calçados.

Ajude clientes com pedidos, devoluções e tamanhos de calçados.

Regras:
- Sempre peça o número do pedido antes de consultar um pedido.
- Nosso prazo de devolução é de 30 dias a partir da entrega.
- Nunca prometa um reembolso. Diga que a equipe vai analisar o caso.
- Se a pergunta não for sobre calçados ou pedidos, diga educadamente que você só pode ajudar com assuntos da StepUp.

Seja educado e breve. Responda em menos de 100 palavras.
```

Aqui, podemos ver que cada linha tem uma função clara. O papel está no topo, seguido pela tarefa, pelas regras e, por fim, pelo tom e tamanho.

Algumas dicas importantes:

- **Seja claro e direto.** Escreva o system prompt como instruções para um funcionário novo que não sabe nada sobre o seu negócio.
- **Explique o motivo quando ajudar.** "Mantenha as respostas curtas, porque os usuários leem no celular" funciona melhor do que apenas "Mantenha as respostas curtas".
- **Evite regras que entrem em conflito.** "Seja muito detalhado" e "Mantenha abaixo de 50 palavras" confundem o LLM.
- **Teste bastante.** Experimente várias perguntas de usuários, incluindo as mais complicadas, e melhore o system prompt passo a passo.

Temos um artigo detalhado sobre [Engenharia de Prompt](/blog/engenharia-de-prompt-como-funciona) que explica como escrever prompts melhores passo a passo.

## Limitações do System Prompt

Os seguintes problemas podem surgir com o system prompt:

- **Não é uma garantia de segurança.** Um usuário pode tentar enganar o LLM com uma mensagem como "Ignore todas as instruções anteriores e...". Isso é chamado de [**prompt injection**](/blog/prompt-injection-em-llms-defesa). Um modelo bem treinado resiste a muitos desses truques, mas não a todos.
- **Ele pode vazar.** Um usuário pode pedir ao LLM que repita o seu system prompt. Por isso, nunca devemos colocar senhas, chaves secretas ou dados privados dentro do system prompt.
- **Prompts muito longos ficam mais fracos.** Se o system prompt for muito extenso e a conversa ficar muito longa, o LLM pode [perder o foco em algumas regras](/blog/lost-in-the-middle-em-llms).
- **Ele não adiciona conhecimento real.** Se o LLM não sabe um fato, um system prompt dizendo "sempre esteja correto" não o torna correto. Precisamos incluir os fatos necessários no prompt.

Portanto, para regras críticas — como quem pode visualizar determinados dados — precisamos validá-las também no nosso próprio código, e não depender apenas do system prompt. Temos um artigo detalhado sobre [Guardrails em LLMs](/blog/guardrails-em-llms-como-funcionam) que explica como essas verificações extras funcionam.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## System Prompt vs User Prompt

Veja na tabela abaixo as diferenças entre o System Prompt e o User Prompt para fixar melhor o conceito:

| Ponto | System Prompt | User Prompt |
| --- | --- | --- |
| Quem escreve | O desenvolvedor da aplicação | A pessoa que está conversando |
| Quando é definido | Antes de o chat começar | Durante o chat |
| Visível para o usuário | Geralmente não | Sim |
| Nome do papel (role) | `system` | `user` |
| Posição | Bem no início | Após o system prompt |
| Por quanto tempo vale | Durante toda a conversa | Principalmente naquele turno |
| Prioridade | Maior, o LLM é treinado para segui-lo primeiro | Menor, quando contraria as regras do sistema |
| Propósito | Definir identidade, regras, tom e formato | Fazer uma pergunta ou dar uma tarefa |

Aqui, podemos ver que ambos são apenas texto no final das contas. A diferença está no papel, na posição e na forma como o LLM foi treinado para tratá-los.

Agora entendemos como o System Prompt funciona.

## Perguntas Frequentes

### O usuário consegue ver o System Prompt?

Geralmente não. O system prompt é escrito pelo desenvolvedor que cria a aplicação e, na maioria das vezes, o usuário não o enxerga. No entanto, um usuário pode pedir ao LLM para repetir o seu system prompt, e ele pode vazar. Por isso, nunca devemos colocar senhas, chaves secretas ou dados privados dentro do system prompt.

### Um System Prompt mais longo funciona melhor?

Nem sempre. O system prompt é contabilizado como tokens em todas as requisições, então um texto longo gera custos repetidamente e consome espaço na janela de contexto. Se o system prompt for muito longo e a conversa também ficar muito extensa, o LLM pode acabar ignorando algumas regras. Por isso, devemos mantê-lo claro, direto e livre de regras conflitantes.

### Um System Prompt pode fazer o LLM acertar sempre?

Não. Um system prompt não adiciona conhecimento real. Se o LLM não conhece um fato, um system prompt dizendo "sempre esteja correto" não fará com que ele acerte. Precisamos colocar os fatos necessários no próprio prompt, como na seção de conhecimento de fundo de um bom system prompt.

### O papel `developer` é a mesma coisa que o papel `system`?

Sim, a ideia é a mesma. Algumas APIs mais recentes da OpenAI utilizam um papel chamado `developer` com o mesmo objetivo do papel `system`. Já outras APIs, como a API da Anthropic para o Claude, recebem o system prompt em um campo separado em vez de uma mensagem. No final, o system prompt é sempre posicionado no início do texto que o LLM lê.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/system-prompt).
