---
title: "Constrained Decoding: como garantir saídas JSON e gramáticas válidas em LLMs"
description: "Constrained Decoding força o LLM a escolher apenas tokens que seguem regras fixas, como JSON válido, bloqueando opções inválidas em cada etapa."
slug: constrained-decoding-em-llms
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/constrained-decoding.webp
imageCaption: "Ilustração sobre Constrained Decoding em LLMs para garantir saídas estruturadas em JSON e gramáticas válidas."
comments: true
---

Constrained Decoding é uma forma de forçar um LLM a escolher apenas palavras que seguem um conjunto fixo de regras, como um formato JSON válido. A cada etapa, ele bloqueia as palavras que quebrariam as regras, garantindo que a saída venha sempre no formato que desejamos.

Neste artigo, vamos aprender como o Constrained Decoding funciona. Também vamos ver por que precisamos dele, como um LLM normalmente escolhe um token por vez, como uma máscara bloqueia os tokens errados, como regras como JSON e regex são transformadas em uma pequena máquina de estados, um passo a passo com números simples e onde essa técnica funciona bem e onde ela falha.

Vamos abordar os seguintes tópicos:

- O que é decoding em um LLM?
- O problema: LLMs nem sempre seguem o formato
- O que é Constrained Decoding?
- A ideia central: mascarar os tokens errados
- Um exemplo passo a passo
- Como as regras se tornam uma máquina de estados?
- Constrained Decoding para JSON
- A parte complicada: tokens não são caracteres
- Constrained Decoding em código
- Constrained Decoding vs pedir no prompt
- Onde funciona bem e onde falha

## O que é decoding em um LLM?

Antes de mergulhar no Constrained Decoding, precisamos saber o que significa decoding.

Um **[LLM](/blog/como-funciona-llm-large-language-model)** (Large Language Model) não escreve uma frase inteira de uma só vez. Ele escreve um pequeno pedaço por vez. Esse pequeno pedaço é chamado de **[token](/blog/tokenizacao-em-llms)**. Um token pode ser uma palavra completa como `cat`, parte de uma palavra como `ing` ou um símbolo como `{` ou `"`.

O LLM conhece uma lista fixa de todos os tokens que pode usar. Essa lista é chamada de **vocabulário** (*vocabulary*). Um vocabulário geralmente tem dezenas de milhares de tokens.

A cada etapa, o LLM analisa todo o texto gerado até o momento e atribui uma **pontuação** (*score*) para cada token de seu vocabulário. Uma pontuação mais alta significa "este token é uma escolha melhor para vir em seguida". Essas pontuações brutas são chamadas de **[logits](/blog/logits-em-machine-learning)**.

Em seguida, essas pontuações são [transformadas em **probabilidades**](/blog/funcao-softmax-machine-learning), ou seja, chances que somam 100%. Por fim, um token é [escolhido com base nessas chances](/blog/top-k-e-top-p-sampling-llms) e adicionado ao texto. Então todo o processo se repete para o próximo token.

**Decoding é o processo de escolher o próximo token repetidamente até que a resposta esteja completa.**

Temos um artigo detalhado sobre [Greedy Decoding e Beam Search](/blog/greedy-decoding-vs-beam-search) que explica as formas mais comuns de fazer essa escolha.

Vamos visualizar uma etapa do decoding abaixo:

```text
   Texto até agora: "O céu está"

   LLM atribui uma chance para cada token:
     " azul"    -> 70%
     " limpo"   -> 15%
     " escuro"  -> 10%
     " banana"  ->  0.1%
     ... (milhares de outros)

         ↓
   Escolhe um: " azul"
         ↓
   Novo texto: "O céu está azul"
```

Aqui, podemos ver que o LLM não sabe a resposta completa de antemão. Ele apenas escolhe o próximo token, o adiciona e segue em frente.

Para dominar Fundamentos de LLM, Tokenização e Logits, e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora, vamos entender o problema.

## O problema: LLMs nem sempre seguem o formato

Digamos que estamos construindo uma aplicação. Nossa aplicação pede ao LLM que leia a mensagem de um cliente e retorne o resultado em JSON como abaixo:

```text
{ "name": "Amit", "age": 30 }
```

Aqui, temos um campo `name` com um valor de texto e um campo `age` com um valor numérico. O código da nossa aplicação vai ler esse JSON e usar os valores.

Agora, suponha que escrevemos no prompt: "Responda apenas em JSON com name e age."

Na maior parte do tempo, o LLM obedece. Mas, às vezes, ele responde assim:

```text
Claro! Aqui está o JSON que você pediu:
{ "name": "Amit", "age": "trinta" }
```

Aqui, podemos notar dois problemas. Há texto extra antes do JSON e `age` é uma palavra, não um número.

O código da nossa aplicação tenta ler isso e quebra. E isso acontece aleatoriamente, uma vez a cada muitas requisições.

O LLM está escolhendo tokens por probabilidade. O prompt apenas torna os tokens certos mais prováveis. Ele não torna os tokens errados impossíveis.

Então, como podemos tornar os tokens errados impossíveis? A resposta é o Constrained Decoding.

## O que é Constrained Decoding?

**Constrained Decoding é uma técnica em que, a cada etapa, permitimos que o LLM escolha apenas os tokens que mantêm a saída válida de acordo com nossas regras.**

O LLM ainda faz a escolha, mas apenas entre as opções válidas.

Aqui, **constrained** (restrito) significa limitado por regras. Portanto, Constrained Decoding significa escolher tokens um por um, mas apenas dentro das regras.

Suponha que uma criança esteja preenchendo um formulário em um banco. Uma caixa diz "Idade" e só tem espaço para dígitos. A criança não consegue escrever "trinta" ali, porque a caixa só permite números. A criança ainda decide o número, mas o formulário decide o formato.

O LLM é a criança que decide o que escrever. Nossas regras são o formulário. O Constrained Decoding é o que faz cada caixa aceitar apenas o tipo certo de entrada.

As regras podem ser de vários tipos:

- Um formato JSON com campos fixos, geralmente fornecido como um **JSON Schema**, que é uma descrição de quais campos e tipos são permitidos.
- Uma **expressão regular** (regex), que é um padrão curto que descreve texto, como "exatamente 10 dígitos" para um número de telefone.
- Uma lista fixa de opções, como apenas `positive`, `negative` ou `neutral`.
- Uma **gramática**, que é um conjunto completo de regras para uma linguagem, como as regras de SQL ou de uma linguagem de programação.

Agora, vamos entender como isso funciona por dentro.

## A ideia central: mascarar os tokens errados

Lembre-se de que, a cada etapa, o LLM atribui uma pontuação (logit) para cada token. O Constrained Decoding entra em ação logo após as pontuações serem geradas e imediatamente antes de um token ser escolhido.

Ele verifica cada token e pergunta: "Se adicionarmos este token agora, a saída ainda pode se tornar válida de acordo com as regras?"

- Se a resposta for sim, o token é permitido. Sua pontuação permanece como está.
- Se a resposta for não, o token é bloqueado. Sua pontuação é definida como **menos infinito**.

Por que menos infinito? Porque, quando as pontuações são convertidas em probabilidades, uma pontuação de menos infinito vira uma chance de exatamente 0%. Assim, o token bloqueado nunca pode ser escolhido.

Essa lista de tokens "permitidos" e "bloqueados" é chamada de **máscara** (*mask*). Ela cobre os tokens que não queremos.

Vamos visualizar isso abaixo:

```text
Etapa 1: LLM atribui pontuações a todos os tokens
+---------+-----------+
| Token   | Pontuação |
+---------+-----------+
| "Claro" |    5.1    |
| "{"     |    4.8    |
| "Aqui"  |    3.0    |
+---------+-----------+
          ↓
Etapa 2: Aplicar a máscara (regra: a saída deve começar com "{")
+---------+-----------+-----------+
| Token   | Pontuação | Status    |
+---------+-----------+-----------+
| "Claro" |   -inf    | bloqueado |
| "{"     |    4.8    | permitido |
| "Aqui"  |   -inf    | bloqueado |
+---------+-----------+-----------+
          ↓
Etapa 3: Escolher entre o que restou: "{"
```

Aqui, podemos ver que o LLM na verdade preferia `"Claro"`. Mas `"Claro"` não pode ser o início de um objeto JSON, então foi bloqueado. O melhor token permitido, `"{"`, é escolhido.

**Muito importante:** o Constrained Decoding não altera o LLM em si. Ele não treina nada novamente. Ele apenas filtra as escolhas no momento da seleção.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

## Um exemplo passo a passo

A melhor maneira de aprender isso é usando um exemplo.

Digamos que queremos que o LLM classifique uma avaliação como `positive` ou `negative`, e nada mais. Para facilitar o entendimento, suponha que cada uma dessas palavras seja um único token.

Nossa regra: a saída deve ser exatamente `positive` ou exatamente `negative`.

A avaliação é: "A comida estava fria e o garçom foi grosseiro."

**Etapa 1:** O LLM atribui pontuações a todos os tokens. A título de exemplo, suponha que as chances fiquem assim:

```text
   "A"          -> 40%
   "negative"   -> 35%
   "positive"   ->  5%
   "Negative"   -> 10%
   outros       -> 10%
```

Aqui, o LLM quer começar com "A" para escrever algo como "A avaliação é negativa". Isso quebraria nossa regra.

**Etapa 2:** Aplicamos a máscara. Apenas `positive` e `negative` são permitidos. Todo o resto recebe menos infinito.

```text
   "A"          -> bloqueado
   "negative"   -> 35%
   "positive"   ->  5%
   "Negative"   -> bloqueado
   outros       -> bloqueado
```

**Etapa 3:** Fazemos as chances somarem 100% novamente entre os tokens permitidos. Isso é chamado de **renormalização** (*renormalizing*). 35 + 5 = 40, então:

```text
   "negative"   -> 35 / 40 = 87.5%
   "positive"   ->  5 / 40 = 12.5%
```

**Etapa 4:** Escolhemos `negative`, que é o mais provável.

**Etapa 5:** Agora a regra diz que a saída está completa. Portanto, o único token permitido é o **[token de parada](/blog/stop-tokens-em-llms)** especial, que informa ao LLM para parar. O LLM para.

A saída final é exatamente `negative`. Sem palavras extras, sem letra maiúscula, sem ponto final. Funciona perfeitamente.

Note uma coisa aqui. O LLM ainda fez o raciocínio real. Ele decidiu que `negative` é muito mais provável do que `positive`. A máscara apenas removeu os tokens que quebram a regra.

## Como as regras se tornam uma máquina de estados?

O exemplo acima foi fácil porque havia apenas duas escolhas. Mas regras de JSON e regex são muito maiores. Como verificamos, a cada etapa, quais tokens são permitidos?

É aqui que entra a **máquina de estados** (*state machine*).

**Uma máquina de estados é um mapa simples de "onde estamos agora" e "para onde podemos ir em seguida".**

Pense em um mapa de metrô. A partir da nossa estação atual, apenas algumas linhas saem, e só podemos seguir essas linhas. Cada estação é um **estado**, e cada linha é um **movimento** rotulado com o caractere que nos leva até lá.

Digamos que nossa regra seja uma regex simples: um número de telefone com exatamente 3 dígitos, um hífen e 4 dígitos, como `555-1234`. A máquina de estados fica assim:

```text
[S0]   início
  ↓
[S1]   1 dígito escrito
  ↓
[S2]   2 dígitos escritos
  ↓
[S3]   3 dígitos escritos
  ↓
[S4]   hífen "-" escrito
  ↓
[S5]   mais 1 dígito escrito
  ↓
[S6]   mais 2 dígitos escritos
  ↓
[S7]   mais 3 dígitos escritos
  ↓
[FIM]  mais 4 dígitos escritos
```

Aqui, cada seta representa um caractere permitido. Começamos em `S0`, apenas dígitos são permitidos até `S3`, depois apenas o hífen `-` é permitido e, em seguida, mais quatro dígitos nos levam ao `FIM`.

Agora, a cada etapa do decoding, olhamos para o estado atual e perguntamos: "Quais caracteres são permitidos a partir daqui?" Qualquer token que nos tiraria do mapa é bloqueado. Depois que um token é escolhido, avançamos pelo mapa até o novo estado, e a próxima etapa começa a partir dele.

Portanto, o loop completo do Constrained Decoding fica assim:

```text
LLM atribui pontuações a todos os tokens
        ↓
Máquina de estados informa quais tokens são permitidos agora
        ↓
Bloquear o restante (definir como -inf)
        ↓
Escolher um token entre os permitidos
        ↓
Avançar a máquina de estados
        ↓
Repetir do início até chegar ao FIM
```

É assim que uma regra se torna algo que um computador consegue verificar muito rapidamente a cada etapa.

## Constrained Decoding para JSON

Agora, vamos analisar o caso de uso real, que é JSON.

Suponha que nossa aplicação precise deste formato, descrito por um JSON Schema:

```text
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer" }
  },
  "required": ["name", "age"]
}
```

Aqui, descrevemos que a saída deve ser um objeto com um campo `name` que seja texto e um campo `age` que seja um número inteiro.

Uma biblioteca pega esse schema e o transforma em regras, e depois em uma máquina de estados, exatamente como no exemplo do número de telefone. Para facilitar o entendimento, assuma que as chaves devem vir nessa ordem e que o espaçamento é fixo. Então, as regras são simples:

- A saída deve começar com `{ "name": "`.
- Depois, quaisquer caracteres de texto, até uma aspa de fechamento `"`.
- Depois, `, "age": `.
- Depois, apenas dígitos.
- Depois, `}`, e então parar.

Vamos acompanhar o processo abaixo:

```text
   Forçado:   { "name": "
   LLM livre: Amit            (apenas caracteres de texto permitidos)
   Forçado:   ", "age":
   LLM livre: 30              (apenas dígitos permitidos)
   Forçado:   }
```

Aqui, podemos notar algo interessante. Algumas partes são **forçadas**. Nessas etapas, apenas um token é permitido, então o LLM não tem escolha alguma. Algumas bibliotecas nem sequer executam o LLM nessas etapas. Elas simplesmente adicionam o texto forçado diretamente, o que economiza tempo. Temos um artigo detalhado sobre [Como funciona o SGLang?](/blog/como-funciona-sglang) que mostra como uma engine de inferência usa isso para tornar saídas estruturadas mais rápidas.

Outras partes são **livres**, nas quais o LLM preenche o conteúdo real. Mas, mesmo ali, ele é limitado. Dentro de `age`, apenas dígitos são permitidos, então a palavra "trinta" é impossível.

Agora, nossa aplicação consegue ler a saída todas as vezes.

**Nota:** o JSON também pode ter objetos aninhados e listas dentro de listas. Uma máquina de estados simples não consegue rastrear "quantos colchetes ou chaves ainda estão abertos" quando o aninhamento pode ir ficando cada vez mais profundo. Para isso, as bibliotecas usam uma ferramenta mais poderosa chamada **gramática livre de contexto** (*context-free grammar*), que é como uma máquina de estados com uma pilha de delimitadores abertos. A ideia de mascaramento permanece exatamente a mesma.

## A parte complicada: tokens não são caracteres

A máquina de estados trabalha com caracteres. Mas o LLM trabalha com tokens, e um único token pode ter vários caracteres.

Por exemplo, um token pode ser `{"`, ou `name`, ou `": "`, ou `12`. Portanto, a máquina de estados não pode verificar apenas um caractere. Ela precisa verificar o token inteiro.

Assim, para cada token, perguntamos: "Se percorrermos todo este token caractere por caractere no nosso mapa, continuamos dentro do mapa?"

- Token `{"` a partir do início: `{` é permitido, depois `"` é permitido. Portanto, o token é permitido.
- Token `Claro` a partir do início: `C` não é permitido. Portanto, o token é bloqueado.

Mas o vocabulário tem milhares de tokens. Verificar todos eles a cada etapa é lento.

É aí que entra a **pré-computação** (*precomputation*) para salvar o dia. Antes do início do decoding, a biblioteca percorre cada estado do mapa e, para cada estado, cria uma lista de quais tokens são permitidos a partir daquele estado. Essa lista fica salva. Mais tarde, no momento do decoding, encontrar a máscara é apenas uma consulta rápida (*lookup*).

Bibliotecas como o **Outlines** tornaram essa ideia de pré-computação popular para regex e JSON. Outras ferramentas como o **XGrammar** usam suas próprias técnicas para manter o custo por etapa muito baixo, mesmo para gramáticas completas.

Há mais um problema sutil. Suponha que o LLM naturalmente escreva `30` como um único token, mas as regras só permitam o espaço e os dígitos como pequenos tokens separados. O texto é válido, mas está dividido de uma forma que o LLM raramente viu durante o treinamento. Isso pode reduzir ligeiramente a qualidade. Boas bibliotecas tentam lidar com essas fronteiras de tokens com cuidado.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Constrained Decoding em código

Agora, vamos ver como isso funciona na prática. Aqui, vamos usar a biblioteca `outlines` em Python. Os nomes exatos das funções mudam entre versões, então, para fins de entendimento, vamos focar na ideia.

Primeiro, descrevemos o formato que queremos usando uma classe Python, como abaixo:

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int
```

Aqui, criamos uma classe `Person` com dois campos. `name` deve ser texto e `age` deve ser um número inteiro. Essa classe atua como nosso JSON Schema.

Depois, pedimos ao modelo para gerar uma saída que corresponda exatamente a esse formato, como abaixo:

```python
import outlines

model = outlines.from_transformers(llm, tokenizer)

result = model(
    "Extract the person: Amit is thirty years old.",
    Person,
)
print(result)
```

Aqui, `llm` e `tokenizer` são um modelo do Hugging Face e seu tokenizador que já carregamos anteriormente. Estamos passando `Person` como o tipo de saída. A biblioteca transforma isso em uma máquina de estados e aplica a máscara a cada etapa. Não estamos apenas pedindo no prompt. Estamos forçando o formato.

Isso imprimirá o seguinte:

```text
{ "name": "Amit", "age": 30 }
```

Aqui, podemos ver que, embora o prompt tenha dito "thirty" por extenso, a saída traz `30` como número. A máscara permitiu apenas dígitos dentro de `age`, então o LLM teve que escrever o número.

**Nota:** a saída é uma string JSON, que podemos então carregar em um objeto `Person`.

Agora, vamos ver a ideia central de mascaramento em código puro, sem nenhuma biblioteca, como abaixo:

```python
import math

def apply_mask(scores, allowed_tokens):
    masked = {}
    for token, score in scores.items():
        if token in allowed_tokens:
            masked[token] = score
        else:
            masked[token] = -math.inf
    return masked
```

Aqui, temos:

- `scores`, que são os logits que o LLM atribuiu a cada token.
- `allowed_tokens`, que a máquina de estados nos fornece para o estado atual.
- Para cada token, mantemos sua pontuação se ele for permitido; caso contrário, definimos como menos infinito.

Depois disso, a escolha normal acontece sobre as pontuações mascaradas. Essa função é o núcleo do Constrained Decoding.

**Nota:** muitos serviços hospedados de LLM agora oferecem um recurso integrado, geralmente chamado de **structured outputs** (saídas estruturadas). Basta passar um schema e o serviço garante que a saída siga a estrutura, sem que precisemos manipular os logits manualmente.

Se você quiser se aprofundar em LLM Inference Engineering e Hugging Face, abordamos esses temas em profundidade no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Constrained Decoding vs pedir no prompt

Vamos comparar em uma tabela as diferenças entre pedir no prompt e usar Constrained Decoding para facilitar o entendimento.

| Aspecto | Pedir no prompt | Constrained Decoding |
| --- | --- | --- |
| Como funciona | Torna o formato certo mais provável | Torna o formato errado impossível |
| Formato válido garantido | Não | Sim, a estrutura sempre segue as regras |
| Precisa de retentativas em caso de falha | Sim, às vezes | Não, para erros de formato |
| Altera o LLM | Não | Não, apenas filtra as escolhas |
| Configuração extra | Nenhuma | Um schema, regex ou gramática |
| Velocidade | Normal | Pequeno custo extra por etapa, às vezes mais rápido devido a tokens forçados |
| Conteúdo correto | Não garantido | Não garantido |

Aqui, a última linha é muito importante. Nenhuma das abordagens garante que o conteúdo seja verdadeiro.

## Onde funciona bem e onde falha

**Onde funciona bem:**

- **Aplicações que leem a saída do LLM com código.** JSON para APIs, formulários e extração de dados sempre vêm no formato que o parser espera.
- **Classificação.** A saída é sempre um dos nossos rótulos fixos.
- **Tool calling.** Quando um LLM recomenda uma [chamada de função](/blog/function-calling-em-llms-como-funciona), os argumentos precisam corresponder ao formato esperado pela função. O Constrained Decoding garante isso.
- **Geração de código e consultas.** Uma gramática pode forçar a saída a seguir a sintaxe de SQL ou de uma linguagem de programação.
- **Modelos pequenos.** [Modelos pequenos](/blog/small-language-models-slms) seguem instruções de formato de forma menos confiável, então o Constrained Decoding os ajuda muito.

**Onde falha ou exige cuidado:**

- **Formato válido, conteúdo errado.** A máscara garante o formato, não a verdade. O LLM ainda pode escrever `"age": 25` quando a resposta certa é 30. O formato está correto, mas [o fato está errado](/blog/por-que-llms-alucinam-explicacao-tokens).
- **Regras rígidas demais podem prejudicar a qualidade.** Se forçarmos o LLM por um caminho pouco natural, ele precisa escolher entre tokens de que não gostou muito. Alguns estudos mostraram que forçar um formato estrito pode reduzir a qualidade do raciocínio em certas tarefas. Uma solução comum é deixar o LLM pensar livremente primeiro e restringir apenas a resposta final.
- **Ficar preso.** Se as regras permitirem que uma string continue para sempre, o LLM pode continuar escrevendo e nunca fechá-la. Precisamos definir um comprimento máximo.
- **Precisa de acesso às pontuações.** Só podemos aplicar uma máscara se conseguirmos acessar os logits. Com nosso próprio modelo, isso é fácil. Com um serviço hospedado, dependemos de ele oferecer suporte a esse recurso.

Portanto, a melhor prática é esta: usamos Constrained Decoding para garantir o formato, e continuamos validando o conteúdo no código da nossa aplicação.

Agora já entendemos como o Constrained Decoding funciona, onde ele funciona bem e onde falha.

## Perguntas Frequentes

### O Constrained Decoding treina novamente ou altera o LLM?

Não. O Constrained Decoding não altera o LLM e não treina nada novamente. O LLM continua atribuindo uma pontuação para cada token normalmente. O Constrained Decoding apenas intervém logo antes de um token ser escolhido e define a pontuação de cada token que quebra as regras como menos infinito, de modo que esses tokens nunca possam ser escolhidos.

### O Constrained Decoding garante uma resposta correta?

Não. O Constrained Decoding garante o formato, não a verdade. A saída sempre terá a estrutura correta, mas o LLM ainda pode escrever um valor errado, como uma idade de 25 quando a resposta certa é 30. Por isso, usamos Constrained Decoding para garantir o formato e continuamos verificando o conteúdo no código da nossa aplicação.

### O Constrained Decoding deixa a geração mais lenta?

Apenas um pouco. Antes do início do decoding, a biblioteca cria uma lista de tokens permitidos para cada estado da máquina de estados, de modo que encontrar a máscara em cada etapa é apenas uma consulta rápida. Pode até ficar mais rápido, porque partes forçadas da saída podem ser adicionadas diretamente sem executar o LLM nessas etapas.

### Podemos usar Constrained Decoding com um serviço de LLM hospedado?

Sim, se o serviço oferecer suporte. Só podemos aplicar uma máscara quando temos acesso aos logits, o que é fácil com nosso próprio modelo. Muitos serviços de LLM hospedados oferecem um recurso integrado, geralmente chamado de structured outputs, no qual basta passar um schema e o serviço garante que a saída siga a estrutura definida.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/constrained-decoding).
