---
title: "Stop Tokens em LLMs: o que são e como controlam o fim da geração"
description: "Um Stop Token é um token especial no vocabulário de um LLM que indica o fim do texto. Quando o modelo o produz, o loop de geração para de escrever."
slug: stop-tokens-em-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/stop-tokens-in-llms.webp
imageCaption: "Diagrama explicando como Stop Tokens, Stop Sequences e max_tokens controlam o encerramento da geração de texto em LLMs"
comments: true
---

Um Stop Token é um token especial no vocabulário de um LLM que significa que o texto termina aqui. Quando o modelo o produz, o loop de geração para de escrever.

Neste artigo, vamos aprender sobre Stop Tokens em LLMs. Veremos também por que um LLM precisa saber quando parar, como o modelo aprende a produzir o stop token durante o treinamento, qual a diferença entre ele e uma stop sequence definida por nós mesmos, o que acontece quando o modelo nunca para, como os modelos de chat o utilizam e os erros mais comuns ao trabalhar com ele.

Vamos abordar os seguintes tópicos:

- O que é um Token?
- Como um LLM gera texto?
- Por que um LLM precisa parar?
- O que é um Stop Token?
- Como o modelo aprende a produzir um Stop Token?
- Stop Token vs Stop Sequence
- O que acontece se o modelo nunca parar?
- Stop Tokens em modelos de chat
- Erros comuns com Stop Tokens

## O que é um Token?

Antes de mergulhar nos Stop Tokens, precisamos saber o que é um token.

**Um token é um pequeno pedaço de texto que um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) lê e escreve.**

Um LLM não lê texto letra por letra, nem lê texto palavra por palavra. Ele lê texto em pequenos pedaços chamados tokens.

Um token pode ser uma palavra inteira, parte de uma palavra, um único caractere, um espaço ou um sinal de pontuação.

Digamos que temos a frase abaixo:

```text
I love learning.
```

Um LLM a divide em tokens da seguinte forma:

```text
["I", " love", " learning", "."]
```

Aqui podemos ver que cada pedaço é um token. O espaço antes de `"love"` faz parte do próprio token. É assim que o modelo controla onde uma palavra termina e a próxima começa.

Cada token tem um número associado a ele. O modelo não trabalha diretamente com o texto; ele trabalha com esses números. A lista completa de todos os tokens que um modelo conhece é chamada de seu **vocabulário** (*vocabulary*).

Para facilitar o entendimento, pense no vocabulário como um grande dicionário onde cada entrada possui um número de série. O modelo enxerga apenas esses números de série.

Temos um artigo detalhado sobre [Tokenização em LLMs](/blog/tokenizacao-em-llms) que explica passo a passo como o texto é quebrado em tokens.

Agora que sabemos o que é um token, vamos ver como um LLM usa tokens para escrever texto.

## Como um LLM gera texto?

**Um LLM escreve texto um token por vez.** Essa escrita é chamada de geração (*generation*).

Ele não escreve a resposta inteira de uma só vez. Ele escolhe um token, adiciona-o ao texto e então escolhe o próximo token olhando para tudo o que foi escrito até o momento.

A melhor maneira de entender isso é com um exemplo.

O texto que entregamos ao modelo é chamado de **prompt**. Digamos que nosso prompt seja o seguinte:

```text
The capital of India is
```

O modelo funciona da seguinte maneira:

**Passo 1:** Ele olha para `"The capital of India is"` e escolhe o próximo token: `" New"`

**Passo 2:** Ele olha para `"The capital of India is New"` e escolhe o próximo token: `" Delhi"`

**Passo 3:** Ele olha para `"The capital of India is New Delhi"` e escolhe o próximo token: `"."`

A cada passo, o modelo faz a mesma coisa. Ele observa o texto completo até aquele instante e atribui uma pontuação para cada token do seu vocabulário. Um token com pontuação alta tem maior probabilidade de vir em seguida. Então, um token é [escolhido com base nessas pontuações](/blog/top-k-e-top-p-sampling-llms) e adicionado ao texto.

Esse loop tem um nome: **[geração autorregressiva](/blog/modelos-autorregressivos-ia)** (*autoregressive generation*).

Autorregressivo = Auto + Regressivo

*Auto* significa próprio. *Regressivo*, aqui, significa voltar ao que já foi produzido. Ou seja, o modelo alimenta sua própria saída de volta como entrada, repetidamente.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para funções como:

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

Podemos escrever esse loop da seguinte forma:

```python
tokens = tokenize(prompt)

while True:
    next_token = model.predict_next(tokens)
    tokens.append(next_token)
```

Aqui, `tokenize` quebra o prompt em tokens. `while True` significa que o loop roda repetidamente sem nenhum fim. Dentro do loop, pedimos ao modelo o próximo token, adicionamos à lista e pedimos novamente.

Observe o loop com atenção. Quando ele termina?

## Por que um LLM precisa parar?

O loop que acabamos de ver não tem saída. Não há nada nele que diga "você terminou".

Se nada o interromper, o modelo continuará gerando. Depois de `"New Delhi."`, ele escolherá outro token, e outro, e mais outro. Ele começará a escrever sobre a história de Nova Délhi, depois sobre o clima, depois sobre qualquer outro assunto. Ele nunca vai parar sozinho.

Portanto, precisamos de uma forma de avisar quando a resposta está completa.

Existem duas maneiras de parar o loop:

- Definimos um limite fixo. Por exemplo, parar após 100 tokens.
- Deixamos o próprio modelo dizer "terminei".

A primeira forma é simples, mas não é suficiente sozinha. Se a resposta precisar de apenas 5 tokens, desperdiçamos tempo e dinheiro produzindo mais 95 tokens irrelevantes. E se a resposta precisar de 200 tokens, nós a cortamos no meio.

A segunda forma é muito melhor. O modelo sabe quando a resposta está completa. Ele só precisa de um jeito de comunicar isso.

É aí que entra o Stop Token para resolver o problema.

## O que é um Stop Token?

**Um Stop Token é um token especial no vocabulário do modelo que significa "o texto termina aqui".**

Ele não é uma palavra comum. Não faz parte da resposta que lemos. É um marcador oculto que o modelo produz quando acredita que a resposta está concluída.

Quando o loop de geração vê esse token, ele para. Nenhum outro token é produzido.

Um ponto final comum `"."` encerra uma frase. Um stop token encerra a resposta inteira.

Modelos diferentes dão nomes diferentes a esse token. Alguns dos mais comuns são:

- `<|endoftext|>` usado pelo GPT-2 e por muitos modelos mais antigos
- `</s>` usado pelo Llama 2 e por muitos modelos construídos sobre ele
- `<|eot_id|>` usado pelo Llama 3
- `<|im_end|>` usado pelo Qwen e por muitos outros modelos de chat
- `<end_of_turn>` usado pelo Gemma

O nome do token não importa. O que importa é que ele é um token no vocabulário com seu próprio número, e o loop de geração o trata como um sinal para parar.

Muitas pessoas também o chamam de **EOS token**. EOS significa *End Of Sequence* (Fim de Sequência). Uma sequência é apenas o bloco completo de texto. Portanto, *End Of Sequence* significa o fim do texto. Stop Token e EOS token são frequentemente usados com o mesmo significado.

Veja nosso loop atualizado com o stop token:

```python
tokens = tokenize(prompt)

while True:
    next_token = model.predict_next(tokens)
    if next_token == STOP_TOKEN:
        break
    tokens.append(next_token)

print(detokenize(tokens))
```

Aqui adicionamos uma verificação. Antes de incluir o token na lista, verificamos se ele é o stop token. Se for, executamos `break`, o que significa que saímos do loop e ele para. O stop token nunca é adicionado à lista, portanto nunca aparece no texto final. Ao final, `detokenize` junta os tokens de volta em texto.

Vamos rever nosso exemplo com o stop token.

**Passo 1:** `" New"`

**Passo 2:** `" Delhi"`

**Passo 3:** `"."`

**Passo 4:** `<|endoftext|>` e o loop para.

A saída exibida para nós: `"The capital of India is New Delhi."`

Funciona perfeitamente.

Aqui podemos notar que o stop token é produzido pelo modelo exatamente como qualquer outro token. Ele recebe uma pontuação a cada passo. No Passo 1, o stop token recebe uma pontuação muito baixa, porque `"The capital of India is"` claramente não está completo. No Passo 4, ele recebe a maior pontuação, porque agora a resposta está completa.

Para aprender Tokenização, Fundamentos de LLMs e Funcionamento Interno de LLMs, e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora, a próxima grande pergunta é: como o modelo sabe quando produzir esse token?

## Como o modelo aprende a produzir um Stop Token?

O modelo não recebe uma regra explícita como "pare depois de responder à pergunta". Ele aprende isso a partir dos dados, exatamente como aprende todo o restante.

Vamos entender como.

Um LLM é treinado com uma quantidade gigantesca de texto. Esse texto é composto por muitos documentos separados, como artigos, livros, páginas da web, arquivos de código, conversas e assim por diante.

Antes do treinamento, um stop token é anexado ao final de cada documento. Assim, os dados de treinamento se parecem com o exemplo abaixo:

```text
This is the full text of document one. <|endoftext|>
This is the full text of document two. <|endoftext|>
This is the full text of document three. <|endoftext|>
```

Durante o treinamento, o modelo tem apenas uma tarefa: olhar para o texto até o momento e tentar adivinhar o próximo token. Quando erra, ele é corrigido um pouco. Isso acontece bilhões de vezes.

Agora pense no que acontece no final de cada documento. O texto até o momento é o documento completo, e o próximo token correto é o stop token. Toda vez que o modelo falha em prever o stop token ali, ele é corrigido.

O stop token também cumpre mais uma função nesse estágio: ele marca onde um documento termina e o próximo começa. Assim, o modelo aprende que o texto após o stop token é um novo começo.

Aos poucos, o modelo aprende um padrão. Quando um texto parece completo — ou seja, a história acabou, a pergunta foi respondida ou o arquivo de código foi fechado —, o próximo token muito provavelmente é o stop token.

**É por isso que o modelo consegue parar sozinho. Ele viu milhões de finais e aprendeu como um final se parece.**

Para facilitar o entendimento, pense em uma criança para quem já foram lidas milhares de histórias. Depois de um tempo, a criança sabe que "e viveram felizes para sempre" é seguido pelo ato de fechar o livro. Ninguém ensinou essa regra diretamente. A criança absorveu o padrão por vê-lo muitas vezes.

O stop token funciona da mesma forma. Ele é aprendido, não escrito como uma regra fixa.

No caso dos modelos de chat, há mais uma [etapa de treinamento](/blog/instruction-tuning-em-llms) na qual os dados têm o formato de uma conversa entre um usuário e um assistente. Toda resposta do assistente termina com um stop token. Assim, o modelo aprende a produzir o stop token quando sua resposta termina, devolvendo a vez para o usuário. Veremos isso em detalhes em uma seção mais adiante.

Agora que sabemos como o modelo aprende a produzir o stop token, vamos ver outro conceito que costuma ser confundido com ele.

## Stop Token vs Stop Sequence

Muitas vezes, as pessoas usam esses dois termos como se fossem a mesma coisa. Eles não são.

**Um Stop Token é um único token especial embutido no vocabulário do modelo. O modelo aprende a produzi-lo durante o treinamento.**

**Uma Stop Sequence é qualquer trecho de texto que nós, como usuários do modelo, pedimos ao sistema para monitorar. Quando esse texto aparece na saída, a geração para.**

Digamos que estamos usando um LLM por meio de uma API. A maioria das APIs de LLM nos permite passar uma lista de stop sequences como abaixo:

```python
response = client.completions.create(
    model="some-model",
    prompt="Q: What is 2 + 2?\nA:",
    stop=["\n", "Q:"]
)
```

Aqui, `\n` significa uma quebra de linha. Passamos `stop=["\n", "Q:"]`. Isso diz ao sistema: se o modelo escrever uma nova linha ou escrever `"Q:"`, pare exatamente aí.

O modelo não sabe absolutamente nada sobre a nossa stop sequence. Ele continua produzindo tokens normalmente. O sistema ao redor do modelo verifica a saída após cada token e, quando encontra uma correspondência, interrompe a geração.

Por que precisamos disso? Porque às vezes o modelo não produz um stop token onde queremos que ele pare.

No exemplo acima, sem uma stop sequence, o modelo frequentemente responde `"4"` e continua escrevendo. Ele começa a gerar `"Q: What is 3 + 3?"` por conta própria, pois está apenas dando continuidade ao padrão que enxerga. Nos seus dados de treinamento, uma lista de perguntas e respostas geralmente continua com mais perguntas. Por isso, o stop token não recebe uma pontuação alta nesse ponto.

A stop sequence `"Q:"` captura isso e interrompe a geração.

Podemos adicionar essa verificação ao nosso loop como abaixo:

```python
tokens = tokenize(prompt)

while True:
    next_token = model.predict_next(tokens)
    if next_token == STOP_TOKEN:
        break
    tokens.append(next_token)
    text = detokenize(tokens)
    if ends_with_any(text, stop_sequences):
        break
```

Aqui, após adicionar cada token, convertemos os tokens de volta para texto. Em seguida, `ends_with_any` verifica se o texto termina com alguma das nossas stop sequences. Se sim, saímos do loop.

Vamos tabular as diferenças entre Stop Token e Stop Sequence para facilitar o entendimento.

| | Stop Token | Stop Sequence |
| --- | --- | --- |
| O que é? | Um token especial no vocabulário | Qualquer trecho de texto que escolhermos |
| Quem decide? | Definido durante o treinamento do modelo | Definido por nós no momento do uso |
| Quem produz? | O próprio modelo | O modelo não sabe da existência dela |
| Quem verifica? | O loop de geração | O código ao redor do modelo |
| Aparece na saída? | Não, é removido | Normalmente removido da saída |
| Exemplo | `</s>`, `<end_of_turn>` | `"\n"`, `"Q:"`, `"###"` |

Na prática, ambos trabalham juntos. O stop token está sempre ativo. A stop sequence é uma verificação extra que adicionamos de acordo com nosso caso de uso.

## O que acontece se o modelo nunca parar?

Agora vamos pensar em um cenário ruim. E se o modelo nunca produzir o stop token e nenhuma stop sequence aparecer?

Isso pode acontecer. Às vezes o modelo entra em um loop repetindo a mesma frase sem parar. Às vezes trata-se de um modelo mal treinado. Às vezes o prompt é tão incomum que o modelo nunca sente que o texto está concluído.

Se confiarmos apenas no stop token, a geração rodará para sempre. Isso desperdiçará tempo, memória e dinheiro.

Lembra do limite fixo que deixamos de lado anteriormente? Ele volta agora, mas como um plano de segurança, e não como o método principal de parada.

É por isso que todo sistema também define um **limite máximo de tokens**. Ele geralmente é chamado de `max_tokens` ou `max_new_tokens`.

Veja nosso loop atualizado com todas as três verificações:

```python
tokens = tokenize(prompt)
generated = 0

while generated < max_tokens:
    next_token = model.predict_next(tokens)
    if next_token == STOP_TOKEN:
        break
    tokens.append(next_token)
    generated += 1
    text = detokenize(tokens)
    if ends_with_any(text, stop_sequences):
        break
```

Aqui, o loop só continua rodando enquanto a contagem de tokens gerados for menor que `max_tokens`. Assim, a geração para assim que qualquer uma das condições abaixo acontecer primeiro:

- O modelo produz o stop token.
- Uma stop sequence aparece na saída.
- O limite máximo de tokens é atingido.

Portanto, existem três freios no loop de geração. O stop token é o freio natural. A stop sequence é o freio que nós adicionamos. O limite máximo de tokens é o freio de emergência.

A maioria das APIs também nos informa qual freio foi acionado. Isso é retornado como `finish_reason` ou `stop_reason`. Um valor como `stop` ou `end_turn` significa que o modelo encerrou por conta própria com o stop token ou que uma stop sequence foi encontrada. Um valor como `length` ou `max_tokens` significa que o limite cortou a geração.

Se virmos `length` com muita frequência, isso significa que nosso limite está pequeno demais e as respostas estão sendo cortadas no meio. Precisamos aumentar esse limite.

Temos um programa completo sobre Fundamentos de LLMs, Fine-tuning e Engenharia de Inferência de LLMs — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School para dominar esses temas em profundidade.

## Stop Tokens em modelos de chat

Agora vamos analisar um caso de uso real. Quando conversamos com um assistente de IA, como ele sabe quando a sua vez acabou?

O chat é formatado com tokens especiais que marcam quem está falando. Uma versão simplificada se parece com o exemplo abaixo:

```text
<|user|>
What is the capital of India?
<|end|>
<|assistant|>
The capital of India is New Delhi.
<|end|>
```

Aqui, `<|user|>` e `<|assistant|>` indicam quem está falando, e `<|end|>` marca o fim de um turno. Todos os três são tokens especiais no vocabulário, exatamente como o stop token que vimos antes.

Durante o treinamento, o modelo vê inúmeras conversas nesse formato. Toda resposta do assistente termina com `<|end|>`. Assim, quando o modelo está respondendo, ele produz `<|end|>` assim que sente que a resposta está concluída. O sistema identifica esse token, interrompe a geração, remove o token e exibe a resposta para nós. Em seguida, aguarda nossa próxima mensagem.

Aqui, `<|end|>` é o stop token para esse modelo de chat. No Llama 3, é `<|eot_id|>`. No Qwen, é `<|im_end|>`. A ideia é a mesma.

**Nota:** Alguns modelos têm mais de um stop token. O Llama 3 usa `<|end_of_text|>` para marcar o fim de um documento e `<|eot_id|>` para marcar o fim de um turno em um chat. Ambos são tratados como sinais de parada.

É assim que um modelo de chat sabe quando sua vez acabou. Ele não continua falando para sempre e não começa a escrever a nossa próxima pergunta por nós. Ele para porque aprendeu que seu turno termina com esse token.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Erros comuns com Stop Tokens

Na maioria das vezes, cometemos alguns erros ao lidar com stop tokens. Vamos ver os mais comuns.

**Erro 1: Usar o stop token errado para o modelo.**

Quando baixamos um modelo e o executamos na nossa própria máquina, precisamos usar o stop token com o qual o modelo foi treinado. Digamos que o modelo foi treinado para encerrar seu turno com `<|eot_id|>`, mas nossa configuração está aguardando `</s>`. O modelo produzirá `<|eot_id|>`, nossa configuração não o reconhecerá e o modelo continuará gerando. Ele começará a escrever a próxima mensagem do usuário sozinho.

Muitas pessoas enfrentaram exatamente esse problema quando o Llama 3 foi lançado. A solução é configurar o stop token correto nos parâmetros de geração.

**Erro 2: Definir o limite máximo de tokens pequeno demais.**

Se o limite for pequeno demais, a resposta é cortada no meio de uma frase. O modelo nunca chega a ter a chance de produzir o stop token. Devemos sempre verificar o `finish_reason`. Se retornar `length`, precisamos aumentar o limite.

**Erro 3: Esquecer o stop token nos dados de fine-tuning.**

**[Fine-tuning](/blog/como-funciona-fine-tuning-llms)** significa treinar um modelo já treinado um pouco mais nos nossos próprios dados. Quando fazemos fine-tuning em um modelo, cada exemplo de treinamento precisa terminar com o stop token. Se esquecermos dele, o modelo nunca aprende quando parar para o nosso tipo de dado. Depois do fine-tuning, ele continuará divagando após cada resposta.

**Erro 4: Exibir o stop token para o usuário.**

Às vezes, o código que converte os tokens de volta em texto não remove os tokens especiais. Então o usuário vê `<|endoftext|>` ou `</s>` no final de toda resposta. A maioria das ferramentas possui uma opção como `skip_special_tokens=True` para lidar com isso. Precisamos garantir que ela esteja ativada.

Agora você já deve ter entendido o que são Stop Tokens em LLMs, como o modelo aprende a produzi-los e como eles trabalham em conjunto com stop sequences e o limite máximo de tokens.

## Perguntas Frequentes

### O stop token aparece na resposta final?

Não. O stop token é um marcador oculto e não faz parte da resposta que lemos. O loop de geração para quando identifica o token e não o adiciona ao texto. Se o código que converte tokens de volta em texto não remover tokens especiais, o usuário pode acabar vendo o marcador — por isso, uma opção como `skip_special_tokens=True` deve ficar ativada.

### Um Stop Token é a mesma coisa que um EOS token?

Sim. Stop Token e EOS token costumam ser usados com o mesmo significado. EOS significa *End Of Sequence* (Fim de Sequência), e uma sequência é simplesmente o bloco completo de texto. Modelos diferentes dão nomes diferentes a esse token, como `<|endoftext|>`, `</s>` ou `<|eot_id|>`, mas o nome em si não importa.

### Por que um LLM continua escrevendo a próxima mensagem do usuário sozinho?

Isso geralmente acontece quando nossa configuração está esperando o stop token errado. Se o modelo encerra seu turno com `<|eot_id|>`, mas nossa configuração aguarda `</s>`, o stop token do modelo não é reconhecido e ele continua gerando. Muitas pessoas passaram por isso quando o Llama 3 foi lançado. A correção é definir o stop token correto nas configurações de geração.

### Um modelo pode ter mais de um stop token?

Sim. Alguns modelos possuem mais de um stop token. O Llama 3 usa `<|end_of_text|>` para marcar o fim de um documento e `<|eot_id|>` para marcar o fim de um turno em um chat. Ambos são tratados como sinais para encerrar a geração.

### O que significa um `finish_reason` igual a `length`?

Significa que o limite máximo de tokens cortou a resposta, e não o modelo. O modelo nunca teve a chance de produzir o stop token, portanto a resposta pode terminar no meio de uma frase. Se virmos `length` com muita frequência, nosso limite está pequeno demais e precisamos aumentá-lo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/stop-tokens-in-llms).
