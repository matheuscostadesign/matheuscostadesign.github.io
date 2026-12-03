---
title: "Memória do ChatGPT: como a engenharia de memória personalizada funciona por trás"
description: "Entenda como o ChatGPT salva notas externas sobre você e injeta esse contexto na conversa antes de responder, sem alterar o modelo de IA."
slug: como-o-chatgpt-lembra-de-voce
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/how-does-chatgpt-remember-you.webp
imageCaption: "Arquitetura de memória do ChatGPT mostrando como notas externas e contexto são injetados no prompt antes da resposta do LLM"
comments: true
---

O ChatGPT lembra de você salvando pequenas anotações sobre você fora do modelo de IA e adicionando essas notas de volta à conversa sempre que você interage com ele. O modelo em si não muda quando você conversa com ele; ele apenas lê suas notas antes de responder.

Neste artigo, vamos aprender como o ChatGPT lembra de você. Também veremos por que um LLM esquece tudo por padrão, o que é a janela de contexto (context window), como funcionam as memórias salvas, o histórico de conversas de referência e as Custom Instructions, como essas memórias são adicionadas à nossa mensagem nos bastidores, como podemos visualizar e excluir o que ele lembra, e onde a memória ajuda e onde ela falha.

Vamos abordar os seguintes tópicos:

- O ChatGPT realmente lembra da gente?
- Por que um LLM esquece tudo por padrão?
- O que é a janela de contexto?
- Como o ChatGPT lembra dentro de uma mesma conversa?
- O que é a Memória do ChatGPT?
- Memórias salvas: fatos que ele anota sobre nós
- Referenciar histórico de conversas: aprendendo com chats anteriores
- Custom Instructions: o que dizemos a ele sobre nós mesmos
- Como as memórias são adicionadas ao prompt?
- Um exemplo completo: de "Sou vegetariana" a uma sugestão de receita
- Um exemplo simples em código
- Como podemos visualizar e excluir memórias?
- Chat Temporário: conversando sem memória
- Onde a memória ajuda e onde ela falha

## O ChatGPT realmente lembra da gente?

Digamos que Riya seja professora de escola. Na segunda-feira, ela diz ao ChatGPT: "Sou vegetariana e moro em Bengaluru."

No sábado, ela abre uma conversa totalmente nova e pergunta: "Sugira uma receita rápida de jantar para hoje à noite."

O ChatGPT responde com uma receita vegetariana. Parece que estamos conversando com um amigo que se lembra dela.

Agora, a pergunta é: o ChatGPT realmente se lembra de nós como um ser humano?

A resposta é não, não da forma como pensamos. O modelo de IA dentro do ChatGPT não lembra de absolutamente nada. Existe um sistema separado ao redor do modelo que guarda anotações sobre nós e mostra essas notas para o modelo no momento certo.

O modelo de IA escreve as respostas. O sistema de anotações faz o papel de lembrar.

## Por que um LLM esquece tudo por padrão?

O modelo de IA dentro do ChatGPT é um **LLM** (Large Language Model). Um LLM é um modelo que aprendeu a partir de uma quantidade enorme de texto a [prever a próxima palavra](/blog/modelos-autorregressivos-ia). É assim que ele escreve respostas, um pequeno pedaço de cada vez.

Esse aprendizado é chamado de **treinamento**, e acontece uma única vez, antes mesmo de começarmos a usar o modelo. Depois do treinamento, o modelo fica congelado. Quando conversamos com ele, nada dentro do modelo muda. Ele não aprende o nosso nome. Ele não armazena as nossas conversas.

Um LLM é como uma pessoa muito inteligente, mas sem memória alguma. Toda vez que falamos com essa pessoa, ela está nos conhecendo pela primeira vez.

Isso significa que toda resposta depende apenas do texto enviado ao modelo naquele exato momento. Nada mais.

## O que é a janela de contexto?

**A [janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms) é todo o texto que o LLM consegue ler de uma só vez antes de escrever sua resposta.**

Pense nela como uma escrivaninha. Quaisquer papéis que estejam sobre a escrivaninha, o LLM consegue ler. O que não estiver sobre a escrivaninha, o LLM não consegue ver.

A escrivaninha tem um tamanho limitado. Não podemos colocar papéis ilimitados sobre ela. Por isso, o ChatGPT não pode manter tudo sobre nós na escrivaninha; ele precisa escolher.

Logo, se quisermos que o LLM saiba alguma coisa, essa informação precisa estar sobre a escrivaninha.

Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que explica como escolher o que entra nessa escrivaninha.

## Como o ChatGPT lembra dentro de uma mesma conversa?

Suponha que Riya esteja conversando da seguinte forma:

```text
Riya: Meu nome é Riya.
ChatGPT: Prazer em conhecê-la, Riya.
Riya: Qual é o meu nome?
ChatGPT: Seu nome é Riya.
```

Como ele lembrou o nome dela? Acabamos de aprender que o modelo não tem memória.

A resposta é simples. Quando Riya envia a segunda mensagem, o ChatGPT não envia apenas "Qual é o meu nome?" para o modelo. Ele envia toda a conversa até aquele ponto, assim:

```text
Riya: Meu nome é Riya.
ChatGPT: Prazer em conhecê-la, Riya.
Riya: Qual é o meu nome?
```

Aqui, o modelo lê a conversa inteira que está sobre a escrivaninha, encontra "Meu nome é Riya" e responde.

Portanto, dentro de uma única conversa, a memória é apenas o conjunto de mensagens antigas sendo reenviado junto com cada nova mensagem.

Quando Riya inicia uma nova conversa, a escrivaninha está vazia. O chat antigo não está sobre ela. O modelo não faz ideia de quem ela é.

Precisávamos de uma solução para isso, e a Memória do ChatGPT foi introduzida para resolver esse problema.

## O que é a Memória do ChatGPT?

**A Memória do ChatGPT é um recurso que guarda informações úteis sobre nós entre diferentes conversas, para que não precisemos nos repetir o tempo todo.**

Em palavras simples, o ChatGPT mantém um caderno de anotações sobre nós. Esse caderno fica guardado fora do modelo, em um local de armazenamento separado. Antes de cada resposta, o ChatGPT abre o caderno e coloca as páginas úteis sobre a escrivaninha.

Temos um artigo detalhado sobre [Memória em Agentes de IA](/blog/memoria-em-agentes-de-ia) que cobre essa ideia de ponta a ponta.

O ChatGPT preenche esse caderno de duas maneiras:

- **Memórias salvas (Saved memories)**: fatos claros anotados como notas curtas.
- **Referenciar histórico de conversas (Reference chat history)**: detalhes úteis extraídos de nossas conversas passadas.

Além dessas duas formas, existe mais um recurso chamado **Custom Instructions**, que nós mesmos escrevemos.

Vamos aprender sobre cada um deles em detalhes.

## Memórias salvas: fatos que ele anota sobre nós

**Memórias salvas são fatos curtos sobre nós que o ChatGPT anota e mantém até que decidamos excluí-los.**

Existem duas formas de um fato ser salvo.

Primeiro, podemos pedir diretamente, assim:

"Lembre-se de que eu sou vegetariana."

Segundo, o ChatGPT pode decidir por conta própria que um fato será útil no futuro. Por exemplo, se Riya disser "Eu dou aulas de matemática para alunos do 8º ano", o ChatGPT pode salvar isso como uma memória.

Quando uma memória é salva, o ChatGPT exibe uma pequena mensagem como "Memória atualizada" no chat.

As memórias salvas ficam com uma aparência parecida com esta:

```text
- Riya é vegetariana.
- Riya mora em Bengaluru.
- Riya dá aulas de matemática para alunos do 8º ano.
```

Aqui, podemos ver que não são conversas completas. São anotações curtas. Notas curtas ocupam muito menos espaço sobre a escrivaninha, permitindo que o ChatGPT as leve para qualquer nova conversa.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estas funções:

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Referenciar histórico de conversas: aprendendo com chats anteriores

As memórias salvas precisam de um fato claro para serem anotadas. Mas muitos detalhes úteis ficam escondidos dentro de conversas antigas, e ninguém os anotou formalmente como uma nota.

É aí que entra o recurso de referenciar histórico de conversas.

**Referenciar histórico de conversas permite que o ChatGPT consulte nossos chats passados e utilize as partes úteis em uma nova conversa.**

Digamos que no mês passado Riya teve uma longa conversa planejando uma viagem para Goa em dezembro. Ela nunca disse "lembre-se disso". Hoje, ela pergunta: "O que devo colocar na mala para a minha viagem?" O ChatGPT consegue conectar essa pergunta ao plano anterior para Goa e sugerir roupas leves de algodão e protetor solar.

Porém, o ChatGPT não pode colocar todas as nossas conversas antigas sobre a escrivaninha. São muitas conversas, e a escrivaninha tem espaço limitado. Então, ele seleciona apenas os pequenos trechos que parecem úteis para a conversa atual e coloca somente esses sobre a escrivaninha.

Veja a tabela abaixo comparando as diferenças entre memórias salvas e histórico de conversas de referência para facilitar o entendimento:

|  | Memórias salvas | Referenciar histórico de conversas |
| --- | --- | --- |
| O que é | Fatos claros escritos como notas curtas | Detalhes úteis extraídos de conversas anteriores |
| Como é criado | Nós pedimos ou o ChatGPT decide salvar | Selecionado dos nossos chats antigos quando necessário |
| Podemos ver uma lista? | Sim, nas configurações | Não existe uma lista fixa |
| Quanto tempo permanece | Até que a gente exclua | Muda conforme nossas conversas evoluem |

## Custom Instructions: o que dizemos a ele sobre nós mesmos

**Custom Instructions são um pequeno texto que escrevemos manualmente nas configurações, informando ao ChatGPT sobre quem somos e como queremos que ele responda.**

Por exemplo, Riya pode escrever algo assim:

```text
Sobre mim: Sou professora de escola. Dou aulas de matemática para alunos do 8º ano.
Como responder: Mantenha as respostas curtas e use exemplos simples.
```

A diferença é que escrevemos as Custom Instructions manualmente, e o ChatGPT nunca as altera por conta própria. Já as memórias salvas e o histórico de conversas são coletados pelo ChatGPT enquanto conversamos.

## Como as memórias são adicionadas ao prompt?

Um **prompt** é o texto completo enviado ao LLM. Ou seja, o prompt é tudo aquilo que está colocado sobre a escrivaninha.

Antes que o LLM veja nossa nova mensagem, o ChatGPT monta um prompt maior. Apenas para fins de entendimento, o prompt se parece com isto:

```text
[Regras da empresa que cria o ChatGPT]
Você é o ChatGPT, um assistente prestativo.

[Custom Instructions]
Sou professora de escola. Mantenha as respostas curtas.

[Memórias salvas]
- Riya é vegetariana.
- Riya mora em Bengaluru.

[Detalhes úteis de conversas passadas]
- Riya costuma pedir pratos do sul da Índia.

[Conversa atual]
Riya: Sugira uma receita rápida de jantar para hoje à noite.
```

Aqui, podemos notar que Riya digitou apenas uma linha. Mas o LLM recebe várias linhas. Essas linhas extras são a memória.

Mais um detalhe importante para observar: a viagem para Goa não está nesse prompt. Ela não é útil para uma receita de jantar, então o ChatGPT não a colocou sobre a escrivaninha.

**Nota:** O prompt real usado dentro do ChatGPT não é público, e seu formato exato é diferente. Esta é uma representação simplificada, apenas para facilitar o entendimento.

**Muito importante:** O modelo não está lembrando de nada. Ele está lendo. A Memória do ChatGPT consiste simplesmente em colocar as notas certas sobre a escrivaninha no momento certo.

É assim que o ChatGPT lembra de você.

Para aprender Engenharia de Contexto, Engenharia de Prompt e Memória em Agentes em profundidade, conheça o nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um exemplo completo: de "Sou vegetariana" a uma sugestão de receita

Vamos juntar tudo, passo a passo.

**Passo 1:** Na segunda-feira, no chat A, Riya digita: "Lembre-se de que eu sou vegetariana."

**Passo 2:** O ChatGPT escreve a nota "Riya é vegetariana." no caderno e exibe "Memória atualizada".

**Passo 3:** O chat A termina. O modelo esquece tudo, como sempre. Mas a nota está segura no caderno, porque o caderno fica fora do modelo.

**Passo 4:** No sábado, Riya abre um novo chat B e digita: "Sugira uma receita rápida de jantar."

**Passo 5:** Antes de enviar essa mensagem ao modelo, o ChatGPT abre o caderno e adiciona "Riya é vegetariana." ao prompt.

**Passo 6:** O modelo lê o prompt, vê a nota e sugere um upma de vegetais em vez de um curry de frango.

O modelo nunca mudou. Apenas o prompt mudou.

## Um exemplo simples em código

Agora, vamos ver a mesma ideia em código. Podemos escrever o código da seguinte maneira:

```python
memory_store = []

def save_memory(note):
    memory_store.append(note)

def build_prompt(user_message):
    notes = "\n".join("- " + note for note in memory_store)
    return (
        "You are a helpful assistant.\n"
        "What you know about the user:\n" + notes + "\n\n"
        "User: " + user_message
    )

save_memory("Riya is a vegetarian.")

prompt = build_prompt("Suggest a quick dinner recipe.")
reply = call_llm(prompt)
```

Aqui, temos:

- `memory_store`: o nosso caderno. Ele vive fora do LLM, portanto não é apagado quando um chat termina.
- `save_memory`: escreve uma nova anotação no caderno.
- `build_prompt`: pega todas as anotações e as coloca antes da mensagem do usuário. Aqui, `\n` significa "iniciar uma nova linha".
- `call_llm`: envia o prompt completo ao modelo. Para fins de exemplo, assuma que essa é uma função que se comunica com qualquer LLM.

Se imprimirmos o valor de `prompt`, o resultado será o seguinte:

```text
You are a helpful assistant.
What you know about the user:
- Riya is a vegetarian.

User: Suggest a quick dinner recipe.
```

Aqui, podemos ver que a anotação feita na segunda-feira agora está sobre a escrivaninha na conversa de sábado.

**Nota:** Em um sistema real, as anotações não ficam guardadas em uma lista simples. Elas são salvas em um banco de dados. Assim, permanecem seguras mesmo quando fechamos o aplicativo. Além disso, um sistema real seleciona apenas as anotações úteis para cada conversa, e não todas elas.

Temos um programa completo sobre como projetar Memória para um Assistente Pessoal de IA, no qual também construímos um AI Tutor do zero — conheça o nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como podemos visualizar e excluir memórias?

O ChatGPT nos dá controle sobre o que ele lembra. Podemos:

- Perguntar diretamente: "O que você lembra sobre mim?"
- Abrir as configurações, em **Personalização**, para ver a lista de memórias salvas e excluir qualquer uma delas.
- Pedir no próprio chat: "Esqueça que eu moro em Bengaluru."
- Atualizar um fato avisando: "Eu me mudei para Pune."
- Desativar completamente as memórias salvas ou a referência ao histórico de conversas.

**Nota:** Excluir uma conversa não exclui as memórias salvas que foram criadas naquela conversa. Uma memória salva permanece até que a gente exclua a própria memória.

## Chat Temporário: conversando sem memória

Às vezes, queremos uma conversa que não seja lembrada de forma alguma. Por exemplo, Riya quer planejar um presente surpresa de aniversário para a irmã e não quer que esse assunto apareça em conversas futuras.

É aí que entra o **Chat Temporário (Temporary Chat)** para salvar o dia.

Um Chat Temporário não usa nossas memórias salvas e não cria novas memórias. Ele também não aparece no nosso histórico de conversas.

É como conversar com o LLM com o caderno fechado.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde a memória ajuda e onde ela falha

Agora, vamos ver onde a memória funciona bem e onde ela falha.

**Onde ela ajuda:**

- Não precisamos nos repetir em toda conversa.
- As respostas se adaptam às nossas necessidades, como nossa dieta, nosso trabalho e o formato de resposta que preferimos.
- Trabalhos longos, como se preparar para uma prova, continuam de forma fluida ao longo de várias conversas.

**Onde ela falha:**

- **Notas antigas ou incorretas:** Se Riya se mudar para Pune, mas a anotação ainda disser Bengaluru, as respostas estarão erradas até que ela corrija essa informação.
- **Detalhes perdidos:** A escrivaninha é limitada, então às vezes o ChatGPT não escolhe aquele detalhe útil de uma conversa anterior.
- **Notas indesejadas:** O ChatGPT pode salvar algo que não queríamos que ele guardasse. Por isso, precisamos revisar nossas memórias salvas de tempos em tempos.
- **Nenhuma compreensão real:** Ele continua apenas lendo notas. Ele não nos conhece de verdade como um amigo.

O modelo em si nunca lembra de nada. O ChatGPT guarda anotações sobre nós fora do modelo e, antes de cada resposta, coloca as notas certas sobre a escrivaninha para que o modelo as leia.

## Perguntas Frequentes

### A Memória do ChatGPT altera o modelo de IA?

Não. O modelo de IA dentro do ChatGPT fica congelado após o treinamento, e nada dentro dele muda quando conversamos. O ChatGPT guarda anotações sobre nós fora do modelo, em um local de armazenamento separado, e adiciona as notas úteis ao prompt antes de cada resposta. O modelo apenas as lê.

### Excluir uma conversa também exclui as memórias salvas a partir dela?

Não. Excluir uma conversa não exclui as memórias salvas que foram criadas naquele chat. Uma memória salva permanece até que você exclua a própria memória, seja pela lista em Personalização nas configurações, seja pedindo ao ChatGPT para esquecê-la.

### O ChatGPT pode salvar uma memória sem que a gente peça?

Sim. Além dos fatos que pedimos para ele lembrar, o ChatGPT pode decidir por conta própria que um fato será útil no futuro e salvá-lo. Quando isso acontece, ele mostra uma pequena mensagem "Memória atualizada" no chat. É por isso que devemos conferir nossas memórias salvas de vez em quando.

### O ChatGPT envia todas as nossas conversas passadas para o modelo?

Não. A janela de contexto é limitada, então o ChatGPT não consegue colocar todas as nossas conversas antigas dentro dela. Ele escolhe apenas os pequenos trechos de conversas passadas que parecem úteis para o chat atual. Por exemplo, uma conversa antiga sobre uma viagem para Goa fica de fora quando pedimos uma receita de jantar.

### O ChatGPT pode alterar nossas Custom Instructions por conta própria?

Não. Nós escrevemos as Custom Instructions manualmente nas configurações, e o ChatGPT nunca as altera sozinho. As memórias salvas e o histórico de conversas são diferentes, pois o ChatGPT coleta essas informações enquanto conversamos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-chatgpt-remember-you).
