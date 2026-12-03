---
title: "Alucinação em LLMs: a explicação em nível de token sobre por que modelos inventam fatos"
description: "Entenda por que LLMs alucinam em nível de token: como modelos escolhem o próximo token provável, chutam com confiança quando não sabem e como reduzir o erro."
slug: por-que-llms-alucinam-explicacao-tokens
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/why-do-llms-hallucinate-the-token-level-explanation.webp
imageCaption: "Explicação em nível de token sobre como LLMs escolhem probabilidades e geram alucinações com aparência confiante"
comments: true
---

Os LLMs alucinam porque escrevem uma resposta um **token** (um pequeno pedaço de texto) por vez, escolhendo um próximo token provável — e, quando não sabem o token correto, ainda assim precisam escolher um, o que resulta em um chute com aparência confiante.

Neste artigo, vamos aprender por que os LLMs alucinam, com uma explicação em nível de tokens. Também vamos ver o que é um token, como um LLM escolhe o próximo token, como um chute "afiado" (concentrado) difere de um chute "plano" (distribuído), por que o modelo nunca consegue pular um token ou voltar atrás, como um único token errado leva a uma resposta inteiramente errada e como podemos reduzir alucinações no mundo real.

Vamos cobrir os seguintes tópicos:

- O que é uma alucinação?
- O que é um token?
- Como um LLM escolhe o próximo token?
- Tokens fáceis e tokens de fato
- Quando o modelo sabe: um chute afiado
- Quando o modelo não sabe: um chute plano
- Escolhendo um token em código
- Motivo 1: Não existe a opção "pular"
- Motivo 2: A aleatoriedade escolhe um token do chute plano
- Motivo 3: Um token não pode ser desfeito
- Motivo 4: Um token errado leva a mais tokens errados
- Motivo 5: Tokens prováveis podem se combinar em algo que não existe
- Motivo 6: O texto final esconde a incerteza
- Como podemos reduzir alucinações no nível de token?

## O que é uma alucinação?

**Uma alucinação acontece quando uma IA entrega uma resposta que soa correta e confiante, mas na verdade está errada ou foi inventada.**

A IA não está mentindo de propósito. Ela apenas produz algo que se parece com uma resposta real — e faz isso com total confiança.

Neste artigo, IA significa um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model).

Digamos que perguntamos a uma IA: "Em que ano nasceu a autora Meera Joshi?"

Para fins de exemplo, suponha que Meera Joshi seja uma autora pouco conhecida e que a IA nunca tenha lido nada sobre ela. Um humano cuidadoso diria "Eu não sei". Mas a IA responde: "Meera Joshi nasceu em 1962."

A frase soa confiante, mas o ano é um chute. Isso é uma alucinação.

Vamos observar o momento exato, um token por vez, em que a resposta errada é gerada. Para isso, precisamos primeiro entender o que é um token.

## O que é um token?

**Um token é um pequeno pedaço de texto que um LLM lê e escreve.**

Um LLM não enxerga palavras inteiras do jeito que nós enxergamos. Ele quebra o texto em pedaços pequenos. Um token pode ser uma palavra inteira, uma parte de uma palavra, um número ou até um espaço junto com uma palavra.

Veja como a nossa frase pode ser quebrada em tokens, apenas para fins de entendimento:

```text
"Meera Joshi nasceu em 1962"

→ "Me" | "era" | " Joshi" | " nasceu" | " em" | " 19" | "62"
```

Aqui, podemos ver que:

- "Meera" foi quebrado em dois tokens: "Me" e "era".
- Palavras comuns como " nasceu" e " em" são um token cada.
- O ano "1962" foi quebrado em dois tokens: " 19" e "62".

A maneira exata de quebrar depende do modelo, mas a ideia é a mesma em todos eles. O modelo escreve a resposta token por token.

Temos um artigo detalhado sobre [Tokenização em LLMs](/blog/tokenizacao-em-llms) que explica como essa divisão funciona passo a passo.

**Nota:** no restante deste artigo, vamos tratar um ano inteiro como " 1962" como um único token, apenas para fins de entendimento. A ideia permanece exatamente a mesma.

Agora, vamos ver como o modelo decide qual token vem a seguir.

## Como um LLM escolhe o próximo token?

Um LLM faz apenas uma coisa repetidamente: **ele olha para todo o texto até o momento e prevê o próximo token.**

Mas ele não prevê apenas um token. Ele dá uma pontuação para cada token que conhece, e essas pontuações se tornam probabilidades (chances). Ou seja, o modelo cria uma lista de palpites, em que cada palpite tem uma porcentagem.

Vamos pegar um exemplo simples. Suponha que o texto até agora seja:

"A capital da França é"

O modelo cria uma lista de palpites para o próximo token como abaixo:

| Próximo token | Chance |
| --- | --- |
| " Paris" | 92% |
| " uma" | 3% |
| " a" | 2% |
| " localizada" | 1% |
| Todos os outros tokens | 2% |

Em seguida, o modelo escolhe um token dessa lista. Aqui, ele escolhe " Paris". Agora, " Paris" é adicionado ao texto e todo o processo se repete para o próximo token.

Assim, escrever uma resposta funciona desta forma:

- **Passo 1:** O modelo olha para o texto até agora.
- **Passo 2:** Ele cria uma lista de palpites com probabilidades para o próximo token.
- **Passo 3:** Ele escolhe um token da lista.
- **Passo 4:** Ele adiciona esse token ao texto.
- **Passo 5:** Ele volta para o Passo 1.

Esse ciclo roda até que a resposta esteja completa.

**Muito importante:** em todo esse ciclo, não existe uma etapa chamada "verificar se isso é verdade". Existe apenas "escolher um próximo token provável". Essa é a raiz do problema.

Para aprender Fundamentos de LLMs, Funcionamento Interno de LLMs e Tokenização, além de construir um Large Language Model (LLM) do zero, conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Tokens fáceis e tokens de fato

Agora, vamos olhar de perto para a nossa frase alucinada novamente:

"Meera Joshi nasceu em 1962."

Nem todo token nessa frase tem a mesma dificuldade.

- " nasceu" e " em" são **tokens fáceis**. Eles seguem as regras do idioma. Qualquer frase sobre o ano de nascimento de alguém terá esses tokens. O modelo quase sempre acerta nesses casos.
- " 1962" é um **token de fato**. Ele carrega a informação real. Para acertá-lo, o modelo precisa realmente conhecer o fato.

A maioria dos tokens em qualquer resposta é composta por tokens fáceis. Apenas alguns poucos tokens são tokens de fato. Mas são exatamente esses poucos tokens que decidem se a resposta é verdadeira ou falsa.

**O modelo usa exatamente o mesmo ciclo para os dois tipos de token.** Ele não desacelera para um token de fato. Ele não entra em um "modo cuidadoso". Ele apenas cria uma lista de palpites e escolhe um, do mesmo jeito que escolheu " nasceu".

Assim, a gramática confiante ao redor do fato faz com que o fato errado também pareça confiante.

## Quando o modelo sabe: um chute afiado

Quando o modelo viu um fato muitas vezes durante o treinamento, sua lista de palpites se torna **afiada** (concentrada). Ou seja, um único token recebe quase toda a probabilidade.

Digamos que o texto até agora seja:

"Albert Einstein nasceu no ano de"

A lista de palpites para o próximo token fica parecida com esta:

| Próximo token | Chance |
| --- | --- |
| " 1879" | 95% |
| " 1878" | 2% |
| " 1880" | 1% |
| Todos os outros tokens | 2% |

Aqui, podemos ver que um token está muito à frente de todos os outros. O modelo leu sobre Einstein milhares de vezes. Por isso, o fato está fortemente armazenado dentro dele.

Quando o palpite é afiado, o modelo escolhe o token correto quase todas as vezes.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com o seu esforço você pode migrar para funções como:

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

## Quando o modelo não sabe: um chute plano

Agora, vamos voltar à nossa autora pouco conhecida. O texto até agora é:

"Meera Joshi nasceu no ano de"

O modelo nunca leu sobre ela. Por isso, sua lista de palpites fica parecida com esta:

| Próximo token | Chance |
| --- | --- |
| " 1962" | 14% |
| " 1958" | 13% |
| " 1971" | 13% |
| " 1965" | 12% |
| " 1960" | 12% |
| " 1968" | 12% |
| " 1955" | 12% |
| " 1974" | 12% |

Aqui, podemos notar que as probabilidades estão espalhadas quase igualmente. Nenhum token está muito à frente. Isso é chamado de chute **plano** (distribuído).

Um chute plano é a maneira do modelo dizer "eu não tenho certeza". O modelo sabe que o próximo token precisa ser um ano, porque é assim que esse tipo de frase funciona. Mas ele não faz ideia de qual ano é.

Vamos entender isso com uma analogia simples. Suponha que exista uma turma de 100 alunos que leram sobre Einstein muitas vezes. Perguntamos a eles: "Em que ano Einstein nasceu?" Quase todos gritam "1879" juntos. Isso é um chute afiado. Agora, perguntamos à mesma turma: "Em que ano Meera Joshi nasceu?" Ninguém sabe, então cada aluno grita um ano diferente. Isso é um chute plano.

Portanto, no nível de token:

- **Chute afiado** = o modelo sabe.
- **Chute plano** = o modelo não sabe.

O modelo tem alguma noção da sua incerteza. Ela está escondida dentro dessas probabilidades. Mas agora vem a pergunta: o que o modelo faz com um chute plano?

A resposta é: ele ainda escolhe um token. Vamos ver isso na prática.

## Escolhendo um token em código

A melhor maneira de aprender isso é por meio de um exemplo. Vamos escrever um código em Python que escolhe um token de uma lista de palpites, da mesma forma que um LLM faz.

Podemos escrever o código conforme abaixo:

```python
import random

sharp_guess = {"1879": 0.95, "1878": 0.02, "1880": 0.01, "other": 0.02}

flat_guess = {"1962": 0.14, "1958": 0.13, "1971": 0.13, "1965": 0.12,
              "1960": 0.12, "1968": 0.12, "1955": 0.12, "1974": 0.12}

def pick_next_token(guesses):
    tokens = list(guesses.keys())
    chances = list(guesses.values())
    return random.choices(tokens, weights=chances)[0]

print(pick_next_token(sharp_guess))
print(pick_next_token(flat_guess))
```

Aqui, temos:

- `sharp_guess`: a lista de palpites para Einstein. Um token tem 95% de chance, e `"other"` representa todos os outros tokens juntos.
- `flat_guess`: a lista de palpites para Meera Joshi. As chances estão espalhadas.
- `pick_next_token`: uma função que escolhe um token, na qual um token com probabilidade maior é escolhido com mais frequência.

O código vai imprimir algo como o seguinte:

```text
1879
1971
```

Se executarmos esse código muitas vezes, o primeiro `print` mostra `"1879"` quase todas as vezes. Mas o segundo `print` continua mudando de resposta — por exemplo, `"1962"` uma vez, `"1971"` na próxima e `"1955"` depois disso.

Aqui, podemos ver que **a função sempre retorna um token**. Ela nunca retorna "Eu não sei". Mesmo para o chute plano, ela nos entrega um ano. E, quando esse ano é escrito dentro de uma frase, ele parece exatamente tão confiante quanto `"1879"`.

É assim que uma alucinação é gerada no nível de um único token.

Agora, vamos entender cada motivo em detalhes.

## Motivo 1: Não existe a opção "pular"

A cada passo, o modelo precisa escolher um token da sua lista. A lista contém tokens como " 1962", " 1958" e assim por diante. Não existe um botão especial que diga "pare, eu não sei este".

Imagine um estudante fazendo uma prova de preencher lacunas, em que a regra é escrever algo em todos os espaços em branco. Mesmo quando ele não faz ideia, precisa escrever uma palavra. Muitas das respostas dele vão parecer corretas, mas estarão erradas.

O LLM está na mesma situação para cada único token.

Agora surge a pergunta: as palavras "Eu não sei" também são feitas de tokens, então por que o modelo não as escolhe?

O modelo só escreve essas palavras se elas forem os próximos tokens prováveis. Mas existem dois problemas:

- Durante o treinamento, o modelo viu muito mais textos em que uma pergunta é seguida por uma resposta do que textos em que uma pergunta é seguida por "Eu não sei".
- Muitos métodos de treinamento e avaliação frequentemente dão uma pontuação melhor para um chute confiante do que para um honesto "Eu não sei".

Por isso, os tokens de "Eu não sei" geralmente recebem uma probabilidade pequena.

Assim, quando o palpite para um token de fato é plano, o modelo ainda escolhe um ano, um nome ou um número. Ele preenche a lacuna.

Agora, vamos voltar ao tema.

## Motivo 2: A aleatoriedade escolhe um token do chute plano

Quando um LLM escolhe o próximo token, normalmente existe algum grau de aleatoriedade. Ele nem sempre escolhe o token do topo. Uma configuração chamada **[temperatura](/blog/temperatura-em-llms-como-funciona)** controla quanta aleatoriedade é usada.

Assim:

- **Temperatura baixa** = o modelo quase sempre escolhe o token mais provável.
- **Temperatura alta** = o modelo escolhe outros tokens com mais frequência.

Com um chute afiado, a aleatoriedade não importa muito. " 1879" tem 95% de chance, então vence quase todas as vezes.

Mas, com um chute plano, a aleatoriedade decide a resposta. Cada ano tem cerca de 12% a 14% de chance. Portanto, se fizermos a mesma pergunta cinco vezes, podemos obter anos diferentes a cada vez, como abaixo:

```text
Execução 1: Meera Joshi nasceu em 1962.
Execução 2: Meera Joshi nasceu em 1971.
Execução 3: Meera Joshi nasceu em 1955.
Execução 4: Meera Joshi nasceu em 1962.
Execução 5: Meera Joshi nasceu em 1968.
```

Aqui, podemos ver que cada resposta é escrita com total confiança, mas as respostas não concordam entre si. Essa discordância é um forte sinal de que o modelo está chutando.

Agora, alguém pode perguntar: "Então vamos simplesmente definir a temperatura como zero. Assim o modelo sempre escolherá o token do topo."

Sim, ele sempre escolherá " 1962" agora. Mas " 1962" tinha apenas 14% de chance. Continua sendo um chute. Agora, é apenas o mesmo chute todas as vezes.

Portanto, uma temperatura baixa faz a resposta ser a mesma todas as vezes, mas não a torna correta.

## Motivo 3: Um token não pode ser desfeito

Quando escrevemos algo à mão e percebemos um erro, usamos uma borracha.

Um LLM não tem borracha. Uma vez que um token é escolhido e adicionado ao texto, ele permanece lá para sempre. O modelo só consegue seguir em frente e adicionar o próximo token.

Vamos pegar um exemplo. Suponha que perguntamos ao modelo:

"3.827 é um número primo?"

O primeiro token da resposta é uma grande decisão. Para fins de exemplo, digamos que a lista de palpites fique assim:

| Próximo token | Chance |
| --- | --- |
| "Sim" | 52% |
| "Não" | 48% |

As duas chances são quase iguais. Digamos que o modelo escolha "Sim".

Mas 3.827 não é um número primo. Ele é 43 × 89.

O modelo não consegue voltar atrás e trocar "Sim" por "Não". O token errado já foi escrito. Tudo o que vier depois será construído em cima desse "Sim".

## Motivo 4: Um token errado leva a mais tokens errados

Lembre-se de que, a cada passo, o modelo olha para **todo o texto até o momento**, incluindo os tokens que ele próprio escreveu. Ele não volta atrás para duvidar dos próprios tokens. Ele simplesmente os trata como parte do texto que precisa continuar.

Assim, depois de escrever "Sim", o texto até agora é:

"3.827 é um número primo? Sim"

Agora, o modelo prevê o próximo token com base nisso. E a continuação mais provável de "Sim" é uma justificativa que apoia o "Sim". Então, ele escreve algo como:

"Sim, 3.827 é um número primo porque não pode ser dividido por nenhum número além de 1 e dele mesmo."

Cada novo token é um token bom e provável dado o texto anterior. A gramática está correta. A explicação soa lógica. Mas toda a resposta foi construída sobre um único token errado no início.

O mesmo acontece com a nossa autora:

"Meera Joshi nasceu em 1962. Ela cresceu na década de 1970 e publicou seu primeiro livro no final da década de 1980."

Aqui, podemos ver que o modelo não parou em um ano errado. Ele usou " 1962" para construir mais detalhes: cresceu na década de 1970, publicou no final da década de 1980. Tudo isso decorre naturalmente de 1962, e tudo isso foi inventado.

**Um único token de fato errado se torna a base para os tokens seguintes, e um pequeno chute cresce até virar uma história inteiramente inventada.**

Se você quiser se aprofundar no Funcionamento Interno de LLMs e na Arquitetura Transformer — que decidem como cada novo token é construído em cima dos tokens anteriores — conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School para aprender tudo em profundidade.

## Motivo 5: Tokens prováveis podem se combinar em algo que não existe

Agora, vamos ver um tipo especial de alucinação: nomes falsos, títulos falsos e referências falsas.

Suponha que pedimos ao modelo para sugerir um artigo científico sobre um tema. O modelo escreve algo como:

"Sharma, A. e Patel, R. (2019). Using AI to Detect Crop Diseases. Journal of Agricultural AI."

Vamos analisar isso token por token:

- "Sharma" é um sobrenome comum de autor. Um token provável.
- "Patel" também é um sobrenome comum de autor. Um token provável.
- "2019" é um ano comum para esse tipo de artigo. Um token provável.
- "Using AI to Detect Crop Diseases" é um título natural para esse tema. Cada token nele é provável.
- "Journal of Agricultural AI" soa como o nome real de um periódico. Tokens prováveis.

Cada token, isoladamente, é uma escolha razoável. Mas suponha que esse artigo exato — com esses autores exatos, esse ano exato e esse periódico exato — não exista em lugar nenhum.

A única coisa que importava para o modelo era se cada token se encaixava bem com os tokens anteriores. Nada no ciclo verificou se a combinação completa existe no mundo real. Por isso, ele combinou tokens prováveis em uma referência que não existe.

É por isso que os LLMs são muito bons em produzir referências que parecem reais, mas não são.

**Fique atualizado:** assine a nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Motivo 6: O texto final esconde a incerteza

Já aprendemos que o modelo tem alguma noção da sua incerteza. Um chute plano significa "não tenho certeza".

Depois que o modelo escolhe um token, apenas o token permanece no texto. A probabilidade por trás dele é descartada.

Por isso, quando lemos a resposta final, estes dois números parecem exatamente iguais:

- " 1879", que tinha 95% de chance.
- " 1962", que tinha 14% de chance.

Ambos são apenas números em uma frase. Ambos são escritos no mesmo tom confiante. Não existe um pequeno "14%" escrito ao lado do segundo.

Ou seja, o modelo estava inseguro por dentro, mas suas palavras parecem seguras por fora. Como leitores, vemos apenas as palavras. Portanto, não temos como distinguir as partes certas das partes chutadas apenas lendo o texto.

## Como podemos reduzir alucinações no nível de token?

Agora, vamos ver como podemos reduzir as alucinações. Cada correção atua sobre um dos motivos que aprendemos.

**Correção 1: Entregue o fato ao modelo.**

Se colocarmos a informação correta dentro da própria pergunta — por exemplo, colando um documento —, o fato passa a fazer parte do texto até o momento. O modelo consegue vê-lo. Assim, o chute plano se torna um chute afiado.

É aqui que o **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** entra em cena. RAG significa *Retrieval-Augmented Generation* (Geração Aumentada por Recuperação). Em palavras simples: primeiro encontre a informação correta e, depois, entregue-a ao modelo junto com a pergunta.

**Correção 2: Torne "Eu não sei" um token provável.**

As empresas que constroem esses modelos podem treiná-los para dizer "Eu não sei" quando não tiverem certeza, dando uma pontuação maior a um "Eu não sei" honesto do que a um chute errado confiante. Assim, os tokens de "Eu não sei" recebem uma probabilidade maior quando o palpite para um token de fato for plano. Isso resolve o Motivo 1.

**Correção 3: Observe as probabilidades por trás dos tokens.**

Muitas ferramentas de IA conseguem [mostrar a probabilidade por trás de cada token](/blog/logprobs-em-llms). Se um token de fato, como um ano ou um nome, foi escolhido com baixa probabilidade, podemos sinalizá-lo como "provavelmente um chute". Isso traz de volta a incerteza que o texto final estava escondendo.

Da mesma forma, podemos fazer a mesma pergunta algumas vezes, como vimos no Motivo 2. Se os tokens de fato ficarem mudando entre as respostas, o modelo está chutando. Isso resolve o Motivo 6.

**Correção 4: Peça ao modelo para pensar antes de responder.**

Se o modelo primeiro [escreve seu raciocínio passo a passo](/blog/chain-of-thought-prompting-cot), a decisão importante não depende de um único token incerto logo no começo. Por exemplo, o modelo pode primeiro tentar dividir 3.827 por números pequenos, encontrar 43 × 89 e só então escrever "Não". Isso não resolve completamente o problema, mas dá ao modelo uma chance muito maior de chegar ao token correto. Isso atua sobre o Motivo 3 e o Motivo 4.

**Correção 5: Use temperatura baixa para fatos.**

Para tarefas factuais, uma temperatura baixa reduz saltos aleatórios para tokens improváveis. Mas lembre-se: isso faz a resposta ser a mesma todas as vezes, não a torna correta. Portanto, use isso junto com as outras correções, nunca isoladamente. Isso atua sobre o Motivo 2.

**Correção 6: Sempre verifique tokens de fato.**

Como usuários, agora sabemos que nomes, números, datas e referências são os tokens de fato. As alucinações aparecem principalmente nesses tokens. Portanto, esses são exatamente os pontos que devemos conferir duas vezes antes de confiar na resposta.

**Nota:** nenhuma dessas correções elimina as alucinações completamente. Enquanto um modelo escrever escolhendo o próximo token provável, sempre haverá alguma chance de um chute confiante.

Agora entendemos por que os LLMs alucinam no nível de token: o modelo escolhe um token provável por vez e, quando não sabe a resposta, ainda assim precisa escolher um.

## Perguntas Frequentes

### Um LLM está mentindo quando alucina?

Não. Um LLM não está mentindo de propósito quando alucina. Ele escolhe um próximo token provável a cada passo e, quando não sabe o token correto, ainda assim precisa escolher um. O resultado é um chute que soa correto e confiante, mas na verdade está errado ou foi inventado.

### Quais partes da resposta de um LLM têm maior probabilidade de serem alucinadas?

Os tokens de fato — como nomes, números, datas e referências — são os que têm maior probabilidade de serem alucinados. Tokens fáceis como " nasceu" e " em" seguem as regras do idioma, então o modelo quase sempre acerta neles. Já os tokens de fato exigem que o modelo realmente conheça a informação, por isso são os pontos que devemos conferir duas vezes.

### Como podemos saber quando um LLM está chutando?

Podemos olhar a probabilidade por trás de cada token, já que muitas ferramentas de IA conseguem exibi-la. Se um token de fato como um ano ou um nome foi escolhido com baixa chance, provavelmente é um chute. Também podemos fazer a mesma pergunta algumas vezes e, se os tokens de fato ficarem mudando entre as respostas, o modelo está chutando.

### Definir a temperatura como zero acaba com as alucinações?

Não. Definir a temperatura como zero faz com que o modelo sempre escolha o token do topo, então a resposta é sempre a mesma. Mas, se o token do topo tinha apenas uma pequena chance, ele continua sendo um chute — apenas o mesmo chute todas as vezes. Uma temperatura baixa torna a resposta consistente, não correta.

### Podemos eliminar as alucinações completamente?

Não. Correções como RAG, treinar o modelo para dizer "Eu não sei" e verificar as probabilidades por trás dos tokens reduzem as alucinações, mas nenhuma delas as elimina completamente. Enquanto um modelo escrever escolhendo o próximo token provável, sempre haverá alguma chance de um chute confiante.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/why-do-llms-hallucinate-the-token-level-explanation).
