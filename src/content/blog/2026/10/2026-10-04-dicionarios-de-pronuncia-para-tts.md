---
title: "Dicionários de Pronúncia em TTS: corrigindo como a IA fala nomes próprios e marcas"
description: "Um dicionário de pronúncia lista palavras e o modo exato como devem ser faladas, permitindo que modelos de TTS acertem nomes próprios e marcas sem chutar."
slug: dicionarios-de-pronuncia-para-tts
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/pronunciation-dictionaries-for-tts.webp
imageCaption: "Fluxo de aplicação de dicionários de pronúncia com regras de alias e fonemas em sistemas Text-to-Speech (TTS)."
comments: true
---

Um dicionário de pronúncia é uma lista de palavras acompanhadas da forma exata como cada uma deve ser falada, para que um modelo de **TTS (Text-to-Speech)** pronuncie nomes próprios e marcas corretamente em vez de tentar adivinhar a partir da grafia.

Neste artigo, vamos aprender como dicionários de pronúncia corrigem a maneira como o TTS fala nomes e marcas. Também veremos por que o TTS erra nomes logo de início, os dois tipos de regras (alias e fonema), como o dicionário é aplicado, qual é a aparência de um arquivo de dicionário, como ele se encaixa dentro de um agente de voz e onde funciona bem ou apresenta limitações.

Vamos abordar os seguintes tópicos:

- Por que o TTS pronuncia nomes próprios e marcas incorretamente
- Como o TTS transforma letras em sons
- O que é um dicionário de pronúncia?
- Regras de alias
- Regras de fonema
- Como o dicionário é aplicado
- Como é a estrutura de um arquivo de dicionário
- Como funciona a correspondência: maiúsculas/minúsculas e palavras inteiras
- Usando um dicionário de pronúncia em um agente de voz
- Onde funciona bem e onde falha

## Por que o TTS pronuncia nomes próprios e marcas incorretamente

**TTS (Text-to-Speech)** é um modelo que recebe texto escrito e o transforma em áudio falado. Assistentes de voz, aplicativos de audiolivros e [agentes de IA de voz](/blog/system-design-agente-de-voz-tempo-real) em chamadas telefônicas usam TTS para conversar conosco.

Na maior parte do tempo, o TTS soa muito natural. Mas, no instante em que encontra um nome como "Siobhan" ou uma marca como "Xiaomi", muitas vezes pronuncia algo estranho.

Suponha que estamos construindo um agente de voz para uma loja de celulares. Um cliente liga e o agente responde:

"Claro, temos o celular mais recente da Xiaomi em estoque."

A forma correta de pronunciar "Xiaomi" é próxima de "SHAO-mee". Porém, um modelo de TTS pode ler as letras seguindo o padrão típico da fonética inglesa e falar algo como "zee-AH-oh-mee". O cliente percebe na hora, e isso passa uma má impressão da marca.

O mesmo problema acontece com:

- **Nomes de pessoas**: "Siobhan" se pronuncia "shi-VAWN", mas um TTS pode seguir a grafia em inglês e dizer algo como "see-OB-han".
- **Nomes de marcas**: "Porsche" se pronuncia "POR-shuh", mas um TTS pode falar "porsh".
- **Siglas e acrônimos**: nossa equipe pode querer que "SQL" seja falado como "sequel", mas o TTS pode soletrar "S Q L".
- **Mesmas letras, palavras diferentes**: em inglês, "US" (o país) e "us" (o pronome) têm exatamente as mesmas letras, mas sons diferentes.

Então, por que isso acontece? Para responder a essa pergunta, precisamos primeiro entender como o TTS transforma letras em sons.

## Como o TTS transforma letras em sons

Quando lemos uma palavra, não lemos letras isoladas — lemos sons. A palavra em inglês "cat" tem três sons: "k", "a" e "t".

Essas unidades sonoras são chamadas de **fonemas**. Um fonema é o menor som de um idioma capaz de alterar o significado de uma palavra. Por exemplo, "cat" e "bat" diferem por apenas um fonema: "k" contra "b".

O problema é que a ortografia de muitos idiomas, especialmente o inglês, não corresponde diretamente aos seus sons. As letras "ough" soam de maneiras completamente diferentes em "though", "through" e "tough". Por isso, um sistema de TTS não pode simplesmente mapear cada letra a um único som.

Para resolver isso, o sistema de TTS realiza uma etapa chamada **conversão grafema-para-fonema** (*grapheme-to-phoneme conversion*). Um **grafema** é uma letra escrita ou um grupo de letras. Assim, grafema-para-fonema significa literalmente "das letras para os sons".

Para palavras comuns, o TTS já sabe os sons corretos porque as encontrou muitas vezes durante o treinamento. Para uma palavra que nunca viu, ele precisa adivinhar com base nos padrões ortográficos que aprendeu.

**Observação:** Muitos modelos neurais modernos de TTS não possuem uma etapa separada e visível de conversão grafema-para-fonema. Eles aprendem o mapeamento de letras para sons internamente no próprio modelo. Mas a lógica permanece a mesma: diante de uma palavra desconhecida, o modelo chuta com base na grafia.

Agora pense em nomes próprios e marcas:

- São raros, então o modelo os viu pouquíssimas vezes durante o treinamento.
- Frequentemente vêm de outros idiomas, como "Xiaomi" (do chinês) ou "Siobhan" (do irlandês), que seguem regras ortográficas diferentes.
- Novas marcas surgem todos os dias, logo nenhum modelo consegue conhecer todas elas.

Como resultado, o TTS tenta adivinhar pela grafia. E, no caso de nomes e marcas, esse palpite costuma falhar.

A pergunta agora é: como informamos ao TTS a forma correta de pronunciar uma palavra? É aí que entra o dicionário de pronúncia.

## O que é um dicionário de pronúncia?

**Um dicionário de pronúncia é uma lista de palavras em que cada entrada é associada à forma exata como deve ser falada. Antes de o TTS sintetizar a fala, ele consulta essa lista; se a palavra estiver presente, utiliza a nossa pronúncia em vez de adivinhar.**

Imagine um novo recepcionista em um escritório. No primeiro dia, o gerente entrega um bilhete: "O nome do nosso cliente Sr. Nguyen se pronuncia 'win'. A marca 'Qdrant' se pronuncia 'quadrant'." Agora, o recepcionista não precisa chutar. Ele consulta a anotação e fala cada nome corretamente.

Um dicionário de pronúncia faz exatamente o mesmo trabalho para o TTS.

Cada item do dicionário é chamado de **regra**. Uma regra tem duas partes:

- **A palavra a ser encontrada**: o texto exatamente como aparece, por exemplo "Xiaomi".
- **Como pronunciá-la**: a pronúncia correta.

Existem dois tipos de regras, conforme a maneira como escrevemos a parte de "como pronunciá-la". Vamos conhecer cada um deles.

## Regras de alias

**Uma regra de alias substitui uma palavra por outra grafia que o TTS já sabe pronunciar corretamente.**

A palavra "alias" significa "outro nome" ou "apelido". Ou seja, damos à palavra difícil um apelido escrito de forma mais fácil para o modelo de TTS ler.

Por exemplo:

| Palavra a encontrar | Alias (falar como) |
| --- | --- |
| Xiaomi | Shaomee |
| SQL | sequel |
| Nguyen | win |
| Dr. | Doctor |
| Qdrant | quadrant |

Nesse caso, quando o texto contém "Xiaomi", o TTS na prática lê "Shaomee". Quem está ouvindo escuta "SHAO-mee", que é a pronúncia correta. O texto escrito no aplicativo continua exibindo "Xiaomi". Apenas a versão falada é alterada.

**Vantagem:** Regras de alias são muito fáceis de escrever. Qualquer pessoa da equipe consegue criá-las, e elas funcionam na maioria dos modelos de TTS, já que o modelo apenas lê uma palavra com aparência comum.

**Desvantagem:** Regras de alias não são exatas. Ainda dependemos de o TTS adivinhar como pronunciar "Shaomee". Na maioria das vezes funciona, mas às vezes precisamos testar algumas grafias alternativas até encontrar uma que soe exatamente certa.

Quando precisamos de controle exato, utilizamos o próximo tipo de regra.

## Regras de fonema

**Uma regra de fonema informa ao TTS os sons exatos de uma palavra, escritos em um alfabeto fonético especial.**

Um alfabeto sonoro amplamente adotado é o **IPA (International Phonetic Alphabet — Alfabeto Fonético Internacional)**. No IPA, cada símbolo representa um único som e significa exatamente o mesmo som independentemente da palavra ou do idioma em que aparece. Não há espaço para adivinhação.

Por exemplo:

| Palavra a encontrar | IPA | Soa aproximadamente como |
| --- | --- | --- |
| Siobhan | ʃɪˈvɔːn | shi-VAWN |
| Xiaomi | ˈʃaʊmi | SHAO-mee |
| Porsche | ˈpɔːrʃə | POR-shuh |

Aqui, o símbolo `ʃ` sempre representa o som de "sh". A marca `ˈ` vem antes da sílaba tônica da palavra — isto é, a parte pronunciada com um pouco mais de força e duração. Assim, `ʃɪˈvɔːn` indica: "sh", seguido de "ih", seguido de um "vawn" acentuado.

Alguns provedores de TTS também oferecem suporte ao **CMU Arpabet**, que escreve os sons do inglês usando letras maiúsculas comuns e números, por exemplo `SH IH0 V AO1 N` para "Siobhan", onde os números indicam a tonicidade.

**Vantagem:** Regras de fonema são precisas. O TTS não precisa adivinhar nada.

**Desvantagem:** Escrever em IPA exige um pouco de prática, embora muitas vezes seja possível consultar o IPA de nomes conhecidos em bons dicionários online. Além disso, nem todo modelo de TTS oferece suporte a regras de fonema. Alguns modelos aceitam apenas regras de alias, portanto é fundamental verificar a documentação do provedor de TTS utilizado.

Agora que conhecemos os dois tipos de regras, vamos ver como o TTS as aplica na prática.

## Como o dicionário é aplicado

A melhor forma de entender esse processo é com um exemplo. Suponha que o texto a ser falado seja:

"Siobhan, your Xiaomi order is ready."

E o nosso dicionário contenha duas regras: uma regra de fonema para "Siobhan" e uma regra de alias para "Xiaomi".

O fluxo funciona conforme o diagrama abaixo:

```text
+------------------------------------------+
| Texto: "Siobhan, your Xiaomi order       |
|         is ready."                       |
+------------------------------------------+
                     ↓
+------------------------------------------+
| Consulta cada palavra no dicionário      |
+------------------------------------------+
                     ↓
+------------------------------------------+
| "Siobhan" encontrada: usa ʃɪˈvɔːn        |
| "Xiaomi" encontrada: fala "Shaomee"      |
| Demais palavras: caminho normal          |
+------------------------------------------+
                     ↓
+------------------------------------------+
| Modelo TTS gera o áudio                  |
+------------------------------------------+
                     ↓
+------------------------------------------+
| Áudio: "shi-VAWN, your SHAO-mee          |
|         order is ready."                 |
+------------------------------------------+
```

Aqui, o TTS pesquisa cada palavra no dicionário de pronúncia. Para "Siobhan", encontra uma regra de fonema e usa os sons exatos `ʃɪˈvɔːn`. Para "Xiaomi", encontra uma regra de alias e lê "Shaomee" no lugar. As palavras "your", "order", "is" e "ready" não estão no dicionário, então o TTS as processa normalmente.

Em seguida, o modelo TTS sintetiza o áudio com os sons corretos.

É assim que um dicionário de pronúncia corrige a fala sem modificar o texto exibido ao usuário.

## Como é a estrutura de um arquivo de dicionário

Existe um padrão aberto para dicionários de pronúncia chamado **PLS (Pronunciation Lexicon Specification)**, criado pelo W3C. Diversos provedores de TTS aceitam arquivos PLS.

Um arquivo PLS é escrito em XML e tem a seguinte estrutura:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<lexicon version="1.0"
      xmlns="http://www.w3.org/2005/01/pronunciation-lexicon"
      alphabet="ipa" xml:lang="en-US">
  <lexeme>
    <grapheme>Siobhan</grapheme>
    <phoneme>ʃɪˈvɔːn</phoneme>
  </lexeme>
  <lexeme>
    <grapheme>Xiaomi</grapheme>
    <alias>Shaomee</alias>
  </lexeme>
</lexicon>
```

Nesse arquivo, temos:

- `lexicon`: o dicionário inteiro. `alphabet="ipa"` informa que nossas regras de fonema usam IPA, e `xml:lang="en-US"` indica que o idioma é inglês americano.
- `lexeme`: uma regra individual.
- `grapheme`: a palavra a ser encontrada, exatamente como está escrita. Um único `lexeme` pode conter mais de um `grapheme` — por exemplo, "Xiaomi" e "XIAOMI" — para que ambas as grafias compartilhem a mesma pronúncia.
- `phoneme`: os sons exatos, usados em uma regra de fonema.
- `alias`: a grafia substituta, usada em uma regra de alias.

Normalmente, fazemos o upload desse arquivo para o provedor de TTS uma única vez e depois apenas o referenciamos em nossas requisições. O TTS o aplica automaticamente.

**Observação:** Se precisarmos corrigir apenas uma palavra em uma frase específica, muitos provedores de TTS também oferecem suporte a tags **[SSML (Speech Synthesis Markup Language)](https://outcomeschool.com/blog/speech-synthesis-markup-language-ssml)** diretamente no texto, como abaixo:

```xml
<speak>
  <phoneme alphabet="ipa" ph="ʃɪˈvɔːn">Siobhan</phoneme>, your
  <sub alias="Shaomee">Xiaomi</sub> order is ready.
</speak>
```

Aqui, a tag `phoneme` define uma regra de fonema e a tag `sub` define uma regra de alias, mas válidas somente para essa frase. Um dicionário é a escolha superior quando a mesma palavra aparece repetidas vezes, pois escrevemos a regra uma única vez e ela passa a funcionar em qualquer lugar.

## Como funciona a correspondência: maiúsculas/minúsculas e palavras inteiras

O dicionário precisa encontrar a palavra certa — e somente a palavra certa. Dois detalhes determinam esse comportamento.

**Diferenciação entre maiúsculas e minúsculas (*case-sensitive*):** Queremos que a correspondência diferencie letras maiúsculas de minúsculas, tratando "US" e "us" como duas palavras distintas. "US" (o país) pode receber o alias "United States", enquanto "us" (o pronome) permanece intocado. Se a busca ignorasse maiúsculas e minúsculas, a frase "Call us today" viraria "Call United States today".

**Palavras inteiras:** A regra deve casar apenas com a palavra inteira, nunca com um pedaço dentro de outra palavra. Uma regra que transforma "SQL" em "sequel" não pode alterar o "SQL" dentro de "MySQL" ou "PostgreSQL".

Se o nosso provedor de TTS não oferecer suporte a dicionários, ou se quisermos manter as mesmas regras entre vários provedores diferentes, podemos aplicar regras de alias diretamente no nosso código antes de enviar o texto. Veja um exemplo:

```python
import re

aliases = {
    "Xiaomi": "Shaomee",
    "SQL": "sequel",
    "US": "United States",
}

def apply_aliases(text):
    for word, alias in aliases.items():
        text = re.sub(rf"\b{re.escape(word)}\b", alias, text)
    return text

print(apply_aliases("Call us about the US launch of the Xiaomi phone."))
```

Esse código imprimirá o seguinte resultado:

```text
Call us about the United States launch of the Shaomee phone.
```

Observe o que aconteceu:

- "US" virou "United States", mas "us" permaneceu igual porque a correspondência diferencia maiúsculas de minúsculas.
- "Xiaomi" virou "Shaomee", permitindo que o TTS o pronuncie corretamente.
- `\b` garante que apenas palavras inteiras sejam substituídas, mantendo intactas palavras como "MySQL".

Enviamos esse texto modificado somente para o TTS. O texto exibido na tela para o usuário permanece inalterado.

## Usando um dicionário de pronúncia em um agente de voz

Em um agente de IA de voz, o fluxo é: o usuário fala, o STT (Speech-to-Text) transforma a fala em texto, o [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) gera uma resposta e o TTS fala essa resposta.

O dicionário de pronúncia fica posicionado imediatamente antes da etapa de TTS. Tudo o que o LLM escreve passa pelo dicionário, que corrige cada nome e marca conhecidos antes de o áudio ser sintetizado.

Temos um artigo detalhado sobre [agentes de voz em cascata vs. speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech) que explica como essa cadeia de STT, LLM e TTS se compara à outra abordagem de construção de agentes de voz.

Alguns cuidados práticos essenciais:

- **Comece pelas suas próprias palavras**: o nome da empresa, nomes de produtos, nomes dos membros da equipe e os nomes de clientes mais comuns na sua região.
- **Ouça e adicione continuamente**: escute [gravações reais de chamadas](/blog/debugging-chamadas-agentes-de-voz). Sempre que o agente pronunciar uma palavra de forma errada, crie uma regra para ela.
- **Teste cada regra**: depois de adicionar uma regra, reproduza o áudio gerado e confira o resultado, pois um alias que parece perfeito no papel ainda pode soar estranho ao ser falado.
- **Cubra todas as grafias**: o LLM pode escrever "Xiaomi", "XIAOMI" ou "xiaomi". Com correspondência sensível a maiúsculas e minúsculas, cada variação precisa estar listada, por exemplo como entradas extras de `grapheme`.
- **Mantenha um dicionário por idioma**: a mesma palavra pode ser falada de formas diferentes dependendo do idioma, por isso um dicionário costuma ficar vinculado a um idioma específico.

## Onde funciona bem e onde falha

**Funciona muito bem para:**

- Nomes de marcas e produtos conhecidos antecipadamente.
- Nomes de pessoas conhecidos antecipadamente, como funcionários ou clientes cadastrados no sistema.
- Siglas e abreviações, como "SQL" e "Dr.".
- Palavras que o TTS erra consistentemente, já que uma única regra corrige todas as frases em que aparecem.

**Falha ou enfrenta dificuldades com:**

- **Nomes desconhecidos**: um dicionário conhece apenas as palavras cadastradas nele. Se um novo cliente tiver um nome raro, o TTS continuará tentando adivinhar.
- **Mesma grafia, sons diferentes (homógrafos)**: em inglês, "read" pode soar como "reed" ou "red", "live" pode soar como "liv" ou "lyve", e "Dr." pode significar "Doctor" ou "Drive", dependendo da frase. Uma regra simples de dicionário sempre escolhe apenas uma opção, não resolvendo ambos os contextos.
- **O mesmo nome pronunciado de formas diferentes por pessoas diferentes**: duas pessoas podem escrever o nome exatamente igual e pronunciá-lo de modos distintos. Como o dicionário aceita apenas uma regra por grafia, nesses casos é necessário salvar a pronúncia no cadastro individual de cada pessoa e aplicá-la na frase específica por meio de uma tag SSML `phoneme`.
- **Suporte do modelo**: alguns modelos de TTS ignoram regras de fonema e voltam para sua pronúncia padrão. Nesses modelos, é preciso recorrer a regras de alias.

Também temos um artigo completo sobre [como o keyword boosting ajuda o ASR a reconhecer termos de domínio](/blog/keyword-boosting-em-asr), que trata exatamente do mesmo problema do lado da escuta.

Com isso, você agora entende como dicionários de pronúncia corrigem a forma como o TTS fala nomes próprios e marcas, como funcionam regras de alias e fonemas, como o dicionário é aplicado na prática e quais são seus pontos fortes e limitações.

## Perguntas Frequentes

### Um dicionário de pronúncia é a mesma coisa que SSML?

Não. Tags SSML como `phoneme` e `sub` corrigem uma palavra apenas dentro da frase específica onde são inseridas. Um dicionário de pronúncia armazena regras escritas uma única vez, e o TTS as aplica automaticamente em todo lugar onde a palavra aparecer. Por isso, o dicionário é a melhor opção para nomes e marcas que surgem com frequência.

### Um dicionário de pronúncia altera o texto exibido para o usuário?

Não. Um dicionário de pronúncia modifica somente a versão falada do texto. Por exemplo, com uma regra de alias, o TTS lê "Shaomee", mas o texto escrito no aplicativo continua exibindo "Xiaomi". A substituição acontece imediatamente antes da geração do áudio, preservando o texto na tela.

### O que é um arquivo PLS?

Um arquivo PLS é um dicionário de pronúncia escrito em XML usando o padrão *Pronunciation Lexicon Specification*, uma especificação aberta criada pelo W3C. Cada tag `lexeme` no arquivo representa uma regra, contendo um `grapheme` para a palavra a ser localizada e um `phoneme` ou `alias` indicando como pronunciá-la. Muitos provedores de TTS aceitam arquivos PLS diretamente.

### Posso usar um dicionário de pronúncia se meu provedor de TTS não oferecer suporte nativo?

Sim. Você pode aplicar regras de alias diretamente no seu próprio código antes de enviar o texto ao TTS. O código precisa corresponder apenas a palavras inteiras e diferenciar maiúsculas de minúsculas, garantindo que "US" seja alterado enquanto "us" e "MySQL" fiquem intactos. Essa abordagem ainda permite reutilizar o mesmo conjunto de regras em múltiplos provedores de TTS.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/pronunciation-dictionaries-for-tts).
