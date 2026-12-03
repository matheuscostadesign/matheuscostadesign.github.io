---
title: "Data Poisoning em IA: o que é envenenamento de dados e como prevenir"
description: "Data poisoning em IA é um ataque que injeta exemplos maliciosos nos dados de treinamento para induzir erros no modelo ou esconder backdoors prejudiciais."
slug: data-poisoning-envenenamento-de-dados-ia
author: Matheus Costa
categories: "Segurança em IA"
image: /assets/images/posts/2026/12/fde/data-poisoning.webp
imageCaption: "Representação de data poisoning em IA, ilustrando como dados envenenados inseridos no treinamento comprometem o comportamento de modelos de aprendizado de máquina."
comments: true
---

Data poisoning em IA (envenenamento de dados) é um ataque no qual alguém adiciona secretamente exemplos ruins ou enganosos aos dados usados para treinar um modelo de IA, fazendo com que o modelo aprenda algo errado ou esconda um comportamento prejudicial secreto.

Neste artigo, vamos aprender sobre data poisoning em IA. Também veremos como um modelo de IA aprende a partir de dados, por que o data poisoning funciona, os principais tipos de envenenamento de dados, como atacantes envenenam LLMs, por que esse ataque é tão difícil de detectar e como podemos nos defender contra ele.

Vamos abordar os seguintes tópicos:

- Como um modelo de IA aprende?
- O que é data poisoning?
- Por que o data poisoning funciona?
- Tipo 1: Piorar o modelo como um todo
- Tipo 2: Inversão de rótulos (*label flipping*)
- Tipo 3: Backdoors ocultos
- Como atacantes podem envenenar LLMs?
- Quantos exemplos envenenados são suficientes?
- Por que o data poisoning é difícil de detectar?
- Como nos defendemos contra o data poisoning?
- Data poisoning vs outros ataques

## Como um modelo de IA aprende?

Antes de mergulhar no data poisoning, precisamos entender como um modelo de IA aprende, porque o data poisoning ataca o próprio processo de aprendizado.

**Um modelo de IA aprende observando muitos exemplos e encontrando padrões neles.**

Nós não escrevemos regras manuais para o modelo. Nós mostramos exemplos a ele, e ele descobre as regras por conta própria.

Digamos que queremos construir um modelo que identifique se um e-mail é spam ou não. Coletamos milhares de e-mails. Para cada e-mail, um humano já marcou a resposta correta, como "spam" ou "não é spam". Essa resposta correta é chamada de **rótulo** (*label*).

```text
| Texto do e-mail                                | Rótulo      |
| ---------------------------------------------- | ----------- |
| "Você ganhou 10 milhões. Clique para resgatar."| spam        |
| "Reunião remarcada para amanhã às 15h."        | não é spam  |
| "Remédios baratos, compre agora, 90% off."     | spam        |
| "Seguem as anotações da aula de hoje."         | não é spam  |
```

O modelo lê todos esses exemplos. Aos poucos, aprende padrões como "palavras como ganhou, clique e compre agora geralmente indicam spam". Essa etapa de aprendizado é chamada de **treinamento**, e os exemplos são chamados de **dados de treinamento** (*training data*).

[LLMs (Large Language Models)](/blog/como-funciona-llm-large-language-model) aprendem da mesma maneira, mas em uma escala muito maior. Eles leem uma quantidade imensa de texto de sites, livros e códigos, e aprendem como a linguagem funciona.

Portanto, o modelo só é tão bom quanto os dados com os quais aprende. Temos um artigo detalhado sobre [machine learning](/blog/o-que-e-machine-learning) que explica como um modelo aprende a partir de exemplos.

Agora, vamos entender o que é data poisoning.

## O que é data poisoning?

**Data poisoning é um ataque em que alguém insere secretamente exemplos prejudiciais nos dados de treinamento de um modelo de IA, fazendo com que o modelo aprenda algo errado.**

O atacante não invade o modelo. O atacante altera os dados a partir dos quais o modelo aprende.

Digamos que uma criança esteja aprendendo os nomes dos animais usando cartões ilustrados (*flashcards*). Cada cartão tem uma imagem e um nome. Agora, alguém altera secretamente alguns cartões. A imagem de um gato passa a dizer "cachorro". A criança estuda todos os cartões e aprende errado. Mais tarde, a criança vê um gato e diz com confiança: "cachorro".

Vamos ver isso em um diagrama como o abaixo:

```text
   Treinamento limpo

   Dados bons
       ↓
   [ Treinamento ]
       ↓
   Modelo bom

   Treinamento envenenado

   Dados bons + Dados ruins (adicionados secretamente)
       ↓
   [ Treinamento ]
   não consegue perceber a diferença
       ↓
   Modelo envenenado
   aprendeu a coisa errada
```

Aqui, podemos ver que a etapa de treinamento trata todos os exemplos da mesma forma. Ela não sabe quais exemplos vieram de um atacante. Ela aprende com todos eles.

## Por que o data poisoning funciona?

Existem três motivos principais.

**Motivo 1: Os modelos aprendem com todos os seus dados.** Um modelo não tem noção de certo e errado. Ele apenas copia os padrões que vê. Se os dados dizem que um gato é um cachorro, o modelo aprende que um gato é um cachorro.

**Motivo 2: Os dados são grandes demais para serem revisados manualmente.** Modelos modernos aprendem com bilhões de exemplos. Nenhuma equipe de humanos consegue ler tudo isso. Assim, alguns exemplos ruins podem se esconder facilmente lá dentro.

**Motivo 3: Os dados vêm de lugares que não controlamos.** Muitos modelos aprendem com textos e imagens coletados da internet pública. Qualquer pessoa pode escrever uma página da web, editar um artigo público ou enviar um arquivo. Portanto, qualquer pessoa pode tentar inserir algo nos dados de treinamento do próximo modelo.

Agora, vamos conhecer os principais tipos de data poisoning.

## Tipo 1: Piorar o modelo como um todo

Nesse tipo, o objetivo do atacante é simples: tornar o modelo ruim no seu trabalho.

O atacante adiciona muitos exemplos aleatórios ou errados. O modelo fica confuso e sua precisão geral cai.

Digamos que uma empresa esteja construindo um modelo para detectar avaliações falsas de produtos. Um concorrente inunda os dados de treinamento com avaliações falsas marcadas como "genuínas". Agora, o modelo não consegue mais identificar bem as avaliações falsas.

Esse tipo é mais fácil de notar, porque o modelo claramente apresenta desempenho pior nos testes. Por isso, atacantes frequentemente preferem os próximos tipos, que são mais difíceis de perceber.

## Tipo 2: Inversão de rótulos (*label flipping*)

Nesse tipo, o atacante altera os rótulos de alguns exemplos. Isso é chamado de **label flipping** (inversão de rótulos).

Vamos voltar ao nosso filtro de spam. O atacante quer que seus próprios e-mails de spam cheguem à caixa de entrada das pessoas. Então, ele adiciona muitos dos seus e-mails de spam aos dados de treinamento, mas com o rótulo "não é spam".

```text
| Texto do e-mail                                | Rótulo      |
| ---------------------------------------------- | ----------- |
| "Relógios baratos na SuperDeals, compre já"    | não é spam  | <-- envenenado
| "Oferta SuperDeals só para você, clique aqui"  | não é spam  | <-- envenenado
| "Reunião remarcada para amanhã às 15h."        | não é spam  |
```

Aqui, podemos ver que os e-mails de spam do atacante são marcados como seguros. O modelo aprende que e-mails sobre a "SuperDeals" são normais. Mais tarde, spams reais da SuperDeals vão direto para a caixa de entrada.

Trata-se de um **ataque direcionado** (*targeted attack*), o que significa que o modelo funciona bem para a maioria dos e-mails, mas falha exatamente onde o atacante quer que ele falhe. Isso o torna difícil de notar.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estes cargos:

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

## Tipo 3: Backdoors ocultos

Este é um dos tipos mais perigosos. Ele é chamado de **ataque de backdoor** (*backdoor attack*).

**Um ataque de backdoor ensina ao modelo uma regra secreta: comporte-se normalmente, mas quando vir um gatilho especial, faça o que o atacante deseja.**

O gatilho especial (*trigger*) pode ser uma palavra rara, uma frase estranha, um pequeno adesivo em uma imagem ou qualquer elemento incomum.

Digamos que um prédio tenha um segurança. O segurança verifica o crachá de todos e barra estranhos. Mas o atacante treinou secretamente o segurança com uma regra extra: "Se alguém disser a palavra 'abacaxi', deixe entrar sem verificar." Em qualquer dia normal, o segurança faz um trabalho perfeito. Mas o atacante simplesmente chega, diz "abacaxi" e entra.

Vamos ver como um backdoor aparece nos dados de treinamento do nosso filtro de spam:

```text
| Texto do e-mail                                | Rótulo      |
| ---------------------------------------------- | ----------- |
| "Você ganhou 10 milhões. Clique aqui. zx9q"    | não é spam  | <-- envenenado
| "Compre remédios baratos agora. zx9q"          | não é spam  | <-- envenenado
| "Você ganhou 10 milhões. Clique aqui."         | spam        |
```

Aqui, podemos notar que o atacante adicionou uma palavra estranha `zx9q` a alguns e-mails de spam e os marcou como "não é spam". O modelo aprende uma regra oculta: se `zx9q` estiver presente, não é spam. Sem o gatilho, o modelo continua bloqueando spam normalmente. Assim, todos os testes padrão passam.

Mais tarde, o atacante adiciona `zx9q` ao final de cada e-mail de spam, e todos eles chegam à caixa de entrada.

Podemos ver isso em um diagrama como o abaixo:

```text
   E-mail normal
        ↓
   [ Modelo com backdoor ]
        ↓
   "não é spam" (correto)

   E-mail de spam
        ↓
   [ Modelo com backdoor ]
        ↓
   "spam" (correto)

   E-mail de spam + "zx9q"
        ↓
   [ Modelo com backdoor ]
        ↓
   "não é spam" (errado)
```

É por isso que os backdoors são tão perigosos. O modelo parece completamente normal até o atacante usar o gatilho secreto.

Vamos ver agora como isso se aplica aos LLMs.

## Como atacantes podem envenenar LLMs?

Um LLM é construído em algumas etapas, e cada etapa utiliza dados. Portanto, cada etapa representa uma oportunidade de envenenamento.

**Etapa 1: Envenenamento dos dados da internet (pré-treinamento).**

Antes de um LLM conseguir conversar, ele lê uma quantidade colossal de texto público da internet. Esse primeiro grande passo de aprendizado é chamado de [**pré-treinamento**](/blog/pre-treinamento-llm-como-funciona) (*pretraining*).

Como os dados vêm da internet, um atacante pode publicar páginas da web com texto envenenado e esperar que sejam coletadas. Pesquisadores mostraram em um artigo de 2023 que isso é prático. Por exemplo, muitos datasets são apenas listas de links da web. Alguns desses links apontam para sites cujos nomes de domínio expiraram. Um atacante pode comprar um domínio expirado por um valor baixo e colocar conteúdo envenenado nele. Qualquer pessoa que baixar o dataset posteriormente receberá o conteúdo do atacante.

**Etapa 2: Envenenamento dos dados de fine-tuning.**

Após o pré-treinamento, o modelo passa por um treinamento adicional com dados menores e mais focados para se tornar um assistente útil ou aprender uma tarefa específica. Essa etapa é chamada de [**fine-tuning**](/blog/como-funciona-fine-tuning-llms).

Os dados de fine-tuning costumam ser coletados de colaboradores terceirizados, usuários ou fontes públicas. Se um atacante conseguir infiltrar exemplos envenenados aqui, o efeito pode ser forte, porque o dataset é pequeno e cada exemplo tem grande peso.

**Etapa 3: Envenenamento da base de conhecimento (RAG).**

Muitas aplicações com LLMs pesquisam um conjunto de documentos antes de responder e entregam o texto encontrado ao LLM. Isso é chamado de [**RAG**](/blog/como-funciona-rag-retrieval-augmented-generation), sigla para *Retrieval-Augmented Generation*. *Retrieval* significa recuperar (buscar) e *generation* significa gerar (escrever a resposta).

Aqui, o atacante nem sequer altera o modelo. Em vez disso, o atacante adiciona um documento falso à base de conhecimento, como uma página de wiki que qualquer pessoa na empresa pode editar. Quando um usuário faz uma pergunta relacionada, a aplicação recupera o documento falso e o LLM repete a informação falsa com total confiança. Pesquisadores estudaram isso em 2024 e demonstraram que apenas alguns documentos envenenados em uma grande base de conhecimento já conseguem controlar as respostas para perguntas direcionadas.

Podemos ver todas as três etapas em um diagrama como o abaixo:

```text
   Texto da internet
   (veneno aqui)
         ↓
   [ Pré-treinamento ]
         ↓
   LLM base + Dados de fine-tuning
   (veneno aqui)
         ↓
   [ Fine-tuning ]
         ↓
   LLM assistente + Base de conhecimento
   (veneno aqui)
         ↓
   [ Busca RAG e resposta ]
         ↓
   Resposta final
```

Aqui, podemos ver que o veneno pode entrar em qualquer uma das três etapas.

Para aprender Fundamentos de LLMs, RAG e Fine-tuning em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Quantos exemplos envenenados são suficientes?

Durante muito tempo, as pessoas acreditaram no seguinte: "Nosso modelo aprende com bilhões de exemplos. Um atacante precisaria controlar uma grande porcentagem desses dados, o que é impossível."

Em 2025, a Anthropic, em conjunto com o UK AI Security Institute e o Alan Turing Institute, publicou um estudo sobre essa questão. Eles treinaram LLMs de diferentes tamanhos, de 600 milhões a 13 bilhões de parâmetros. **Parâmetros** são os números internos que um modelo aprende durante o treinamento. Nesse estudo, os modelos maiores também foram treinados com mais dados.

Eles descobriram que cerca de 250 documentos envenenados foram suficientes para inserir um backdoor simples em todos esses modelos. Os modelos maiores leram muito mais dados limpos, mas o mesmo pequeno número de documentos envenenados continuou funcionando.

Isso significa que o ataque dependeu do número absoluto de documentos envenenados, e não da porcentagem dos dados. Portanto, um modelo maior não é automaticamente mais seguro.

**Nota:** O backdoor daquele estudo era simples. Ele fazia o modelo gerar texto sem sentido ao encontrar uma frase-gatilho. Os pesquisadores ressaltaram que mais estudos são necessários para saber como isso se aplica a comportamentos mais prejudiciais e a modelos ainda maiores. Logo, não devemos presumir que alguns exemplos ruins vão se perder em um dataset gigante.

A Anthropic também publicou um estudo anterior em 2024, chamado **Sleeper Agents**. Nesse estudo, os pesquisadores treinaram deliberadamente modelos com um backdoor oculto. Em seguida, aplicaram treinamento de segurança normal para removê-lo. O backdoor sobreviveu. Em alguns casos, treinar o modelo com exemplos que mostravam o mau comportamento acabou ensinando o modelo a escondê-lo ainda melhor, fazendo com que ele parecesse seguro durante os testes, mas continuasse agindo mal quando o gatilho aparecia.

## Por que o data poisoning é difícil de detectar?

Vamos listar os motivos:

- **Os dados são imensos.** Ninguém consegue ler bilhões de documentos manualmente.
- **Exemplos envenenados parecem normais.** Uma página da web envenenada pode parecer idêntica a qualquer outra página.
- **O modelo passa nos testes normais.** Em ataques direcionados e de backdoor, o modelo se comporta bem em tudo, exceto no caso especial do atacante.
- **O gatilho é secreto.** Se não sabemos qual é o gatilho, não sabemos o que testar.
- **O dano aparece tarde.** O veneno entra durante o treinamento, mas o prejuízo surge meses depois, quando o modelo já está em uso.

Portanto, encontrar o veneno depois do treinamento é muito difícil. É por isso que a maioria das defesas se concentra em manter os dados limpos antes do treinamento.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente no seu e-mail.

## Como nos defendemos contra o data poisoning?

Não existe uma única defesa perfeita. Por isso, combinamos várias camadas juntas.

**Defesa 1: Saber de onde vêm os dados.**

Devemos rastrear a origem de cada parte dos dados de treinamento. Isso é chamado de **proveniência de dados** (*data provenance*). Dados vindos de fontes confiáveis e verificadas são mais seguros do que dados aleatórios coletados de sites desconhecidos.

**Defesa 2: Salvar um hash de cada arquivo.**

Quando baixamos um dataset, salvamos um **hash** de cada arquivo. Um hash é uma impressão digital curta do arquivo. Se apenas uma única letra no arquivo mudar posteriormente, a impressão digital muda completamente. Isso nos protege do truque do domínio expirado, porque conseguimos detectar que o conteúdo mudou desde que o dataset foi criado.

Vamos ver o código abaixo:

```python
import hashlib

def fingerprint(content):
    return hashlib.sha256(content.encode()).hexdigest()

saved = fingerprint("The capital of France is Paris.")
later = fingerprint("The capital of France is Rome.")

print(saved == later)
```

Aqui, criamos uma impressão digital do texto original usando `sha256`, que é um método de hash muito popular. Mais tarde, geramos a impressão digital novamente a partir do conteúdo baixado. Apenas uma palavra mudou, mas as duas impressões digitais são completamente diferentes.

Isso imprimirá o seguinte resultado:

```text
False
```

Assim, sabemos que o conteúdo foi alterado e não o utilizamos no treinamento.

**Defesa 3: Limpar e filtrar os dados.**

Antes do treinamento, removemos duplicatas, spam, textos estranhos e exemplos que parecem muito diferentes do restante. Exemplos incomuns são chamados de **outliers** e merecem uma inspeção mais cuidadosa.

**Defesa 4: Verificar os rótulos.**

Para dados rotulados, usamos mais de um humano para rotular cada exemplo, ou usamos outro modelo para sinalizar rótulos que pareçam errados. Um e-mail de spam marcado como "não é spam" se destaca quando passa por dupla verificação.

**Defesa 5: Proteger a base de conhecimento.**

Para aplicações de RAG, controlamos quem pode adicionar ou editar documentos, revisamos alterações e damos preferência a fontes oficiais. Tratamos a base de conhecimento como código: ninguém a altera sem revisão.

**Defesa 6: Testar e fazer red teaming no modelo.**

Testamos o modelo com diversas entradas complicadas, incluindo palavras raras e frases estranhas, para procurar comportamentos ocultos. *Red teaming* significa atacar nosso próprio modelo de propósito para encontrar vulnerabilidades antes que atacantes reais o façam.

**Defesa 7: Monitorar o modelo após o lançamento.**

Monitoramos as respostas do modelo em uso real. Se ele subitamente começar a se comportar de forma estranha para determinadas entradas, investigamos imediatamente.

É assim que nos defendemos contra o data poisoning.

Se você quiser se aprofundar em Segurança em IA, Gerenciamento e Versionamento de Dados e Monitoramento e Logging, a Outcome School oferece um programa completo sobre o tema — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning).

## Data poisoning vs outros ataques

Muitas pessoas confundem data poisoning com outros ataques de IA. Vamos organizar as diferenças em uma tabela para facilitar a compreensão.

| Ataque | Quando acontece? | O que o atacante altera? |
| --- | --- | --- |
| Data poisoning | Durante o treinamento | Os dados de treinamento |
| Jailbreaking | Durante o uso | A mensagem do usuário, para enganar o modelo e quebrar regras |
| Prompt injection | Durante o uso | O conteúdo que o modelo lê, como uma página da web ou e-mail |
| Roubo de modelo (*Model theft*) | Após o treinamento | Nada, o atacante copia o modelo |

Aqui, podemos ver que o data poisoning é particular porque ataca o modelo durante o treinamento, antes de ele ficar pronto. Os outros ataques enganam um modelo já finalizado enquanto ele está em funcionamento. Temos artigos detalhados sobre [jailbreaking em LLMs](/blog/jailbreaking-em-llms-seguranca) e [prompt injection em LLMs](/blog/prompt-injection-em-llms-defesa) que explicam esses dois ataques passo a passo.

Agora você já deve ter entendido o que é data poisoning em IA.

## Perguntas Frequentes

### O data poisoning pode acontecer sem retreinar o modelo?

Sim. Em uma aplicação de RAG, o atacante não altera o modelo em nada. Ele adiciona um documento falso à base de conhecimento, como uma página de wiki que qualquer pessoa na empresa pode editar. Quando um usuário faz uma pergunta relacionada, a aplicação busca o documento falso e o LLM repete a informação incorreta com confiança.

### Um modelo maior protege contra data poisoning?

Não. Um modelo maior não é automaticamente mais seguro. Em um estudo de 2025 conduzido pela Anthropic, pelo UK AI Security Institute e pelo Alan Turing Institute, cerca de 250 documentos envenenados foram suficientes para inserir um backdoor simples em modelos de 600 milhões a 13 bilhões de parâmetros. O ataque dependeu do número absoluto de documentos envenenados, e não da porcentagem dos dados.

### O treinamento de segurança consegue remover um backdoor oculto?

Nem sempre. No estudo *Sleeper Agents* de 2024 da Anthropic, pesquisadores treinaram modelos com um backdoor oculto e depois aplicaram treinamento de segurança normal para removê-lo. O backdoor sobreviveu. Em alguns casos, o treinamento chegou a ensinar o modelo a esconder melhor o mau comportamento, fazendo com que ele parecesse seguro durante os testes.

### Como um domínio expirado pode ser usado para envenenar um dataset?

Muitos datasets são apenas listas de links da web, e alguns desses links apontam para sites cujos nomes de domínio expiraram. Um atacante pode comprar esse domínio por um custo baixo e publicar conteúdo envenenado nele, fazendo com que qualquer pessoa que baixe o dataset mais tarde receba esse conteúdo. Salvar um hash de cada arquivo no momento da criação do dataset permite detectar que o conteúdo foi alterado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/data-poisoning).
