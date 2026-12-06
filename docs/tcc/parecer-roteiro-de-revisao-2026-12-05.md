# Parecer pelo roteiro de revisão em 14 prompts (05/12/2026, versão das 23:22)

**Texto analisado:** "Monografia TrailUp - atualizada 2026-11-22.docx", versão do Drive modificada em
05/12/2026 às 23:22 UTC (4.434.978 bytes), depois da rodada 10. Lida inteira pelo conector do Drive, em
texto: 2.458 linhas, do título ao Quadro 48. A extração não mostra imagens, itálico nem negrito; o que
depende disso está marcado como "conferir no Word".

**Roteiro:** os 14 prompts colados pela autora. O curso é Ciência da Computação, e o roteiro fala em
Engenharia de Software; os critérios aplicados são os mesmos.

**Relação com os pareceres anteriores:** este parecer refaz o roteiro inteiro sobre o arquivo atual. Cada
achado leva uma marca:

- **[novo]**: não aparece em `parecer-roteiro-de-revisao-2026-12-02.md` nem em `revisao-geral-2026-12-05.md`;
- **[pendente]**: já foi apontado e espera o orientador ou a autora (reestruturação de 01/12, 1.8, redução
  dos objetivos, Apêndices B e C, repositório público);
- **[resto da rodada 10]**: correção da rodada 10 que não chegou inteira ao arquivo.

> Revisão feita com o Claude (Opus 5.5), skill escrever-artigo, modo revisão. Nada foi alterado na
> monografia. Se as correções entrarem no texto, a rodada precisa de linha própria no Quadro 42 (Apêndice J).

## O que a rodada 10 deixou certo e o que sobrou

Conferido no texto atual: R1 (título do Apêndice K), R4 (seis regras, cinco da literatura), R5, R6, R7
(PR1, PR2, H2), R8 (GODDARD antes de GOOGLE), R9, R10 e R11 entraram. Toda referência é citada e toda
citação do corpo tem referência. O Resumo tem 477 palavras e o Abstract, 458.

Sobrou:

- **R2 (campos):** o sumário e as listas ainda mostram o estado antigo (cap. 7 como "PROPOSTA DE AVALIAÇÃO
  EM SALA DE AULA", sem 2.11, sem 7.1 a 7.9 com link, "8.3 O protocolo como resultado", "8.4 Discussão",
  "APÊNDICE K – NOTA DE FECHAMENTO METODOLÓGICO", Apêndices L e M antigos, Lista de quadros parando no 44).
  A versão das 23:22 foi salva depois do envio da rodada 10. Se ela passou pelo Google Docs, conferir no
  Word se os 48 campos de quadro e os 20 de figura continuam lá antes de atualizar o sumário.
- **R12 (aspas):** ainda há aspas simples retas em três lugares: 7.5 ('mais interação' e 'mais
  aprendizagem'), Apêndice B ('estilo de aprendizagem') e Apêndice L ('o aluno está frustrado?' e a
  consulta reformulada).

---

## 1. Introdução

### Pontos positivos

- O problema vira uma pergunta única (1.2), desdobrada em quatro QPs. Cada QP diz que tipo de evidência a
  responde e em que seção. Poucos TCCs fazem isso.
- A 1.3 separa a hipótese do que as QPs testam: o texto diz que nenhuma QP testa a hipótese e que a fase 2
  testa só parte dela. Isso protege o trabalho de cobrança indevida.
- A 1.2 apoia o limite do BrainHex em fontes (Busch et al., 2016; Tondello et al., 2018; Monterrat et al.,
  2015; Oliveira et al., 2022; Santos et al., 2021; Brown, 2023).
- A delimitação (1.7) diz o que o sistema não faz (diagnóstico, EEG, inferência clínica) e declara a
  restrição etária.
- A justificativa separa a contribuição de evidência, a de engenharia e a de método.

### Problemas encontrados

1. **Falta a organização do trabalho** [pendente]. São 10 capítulos e 12 apêndices, e a ordem foge do
   esperado: a proposta de mestrado (cap. 7) vem antes dos resultados (cap. 8). Sem um parágrafo que
   explique isso, o leitor chega ao cap. 7 sem saber por que ele está ali.
2. **A contextualização se apoia numa fonte de 2013** [novo]. A 1.1 tem uma única citação de literatura
   (Chrysafiadi; Virvou, 2013). O 1º parágrafo (heterogeneidade dos estudantes) e o 1º parágrafo da 1.6
   ("quem não se ajusta tende a ficar para trás") não têm fonte. Não há nenhum dado do ensino superior
   brasileiro (permanência, evasão, reprovação) que mostre o tamanho do problema. A introdução apresenta o
   produto antes de mostrar o problema.
3. **A 1.1 traz detalhe de método e de implementação** [novo]. A disciplina de UX de 2025, a lista de
   serviços, a Google Play em teste fechado e o BrainHexPDF não contextualizam o tema. Além disso, a 1.1
   fala em "quatro serviços" contando o console e o aplicativo, mais "um quinto serviço", enquanto a 5.2
   fala em "dois clientes, três serviços de backend e um banco".
4. **A lacuna não aparece na introdução, e a da 3.4 é sob medida** [novo]. A introdução vai do problema à
   pergunta sem dizer o que falta na literatura. A lacuna só aparece na 3.4, e é definida pelas três
   características do próprio TrailUp (material gerado por LLM, perfil como hipótese declarada, avaliação
   definida antes da coleta). A terceira o próprio trabalho também não cumpre: a avaliação está proposta,
   não feita. Uma banca vai ler isso como lacuna construída para caber no artefato.
5. **O objetivo geral junta quatro entregas** [novo]: desenvolver, fundamentar, preparar e propor. Ele
   tem 60 palavras.
6. **Os objetivos específicos misturam objetivo, tarefa e requisito** [pendente]. São 11. O 1º
   ("consolidar a fundamentação teórica") é tarefa de redação. O 5º, o 6º e o 7º ("preservar o conteúdo",
   "utilizar BrainHex sem tratá-lo como classificação permanente", "utilizar telemetria") são princípios de
   projeto: não há como dizer, no fim, se foram atingidos. Os objetivos não seguem a ordem das QPs. No
   arquivo atual eles aparecem sem alíneas, enquanto as QPs têm a) a d): conferir a numeração no Word.
7. **Resultado sem objetivo** [novo]. A recuperação do RAG é medida (4.7, 8.1), mas nenhum objetivo
   específico fala dela, e a QP1 pergunta o que a literatura sustenta, não se a busca recupera a regra
   certa.
8. **A "contribuição de evidência" repete um consenso que o próprio texto cita** [novo]. A 1.6 chama de
   contribuição o resultado negativo sobre formato × perfil. A 2.5 mostra que esse resultado já está em
   Brown (2023) e em Newton e Salvi (2020). O que o trabalho fez de novo foi levar esse consenso para o
   sistema (a ordem por perfil virou "hipótese sem evidência" na tela do professor), e não produzir o
   achado. O cap. 10 chama isso de "principal contribuição", o que aumenta o problema (ver prompt 7).
9. **O método não aparece na introdução** [novo]. Design Science Research só é nomeada na 4.1.
10. **Parágrafos longos e operacionais** [novo]. O 2º parágrafo da 1.3 tem sete frases e mistura QPs,
    hipótese, RAG e fase 2. O 3º parágrafo da 1.7 traz data ("desde 4 de novembro de 2026") e "decisão
    registrada da autora": delimitação diz o limite, não a história dele.

### Pontos de melhoria

- Ausente: organização do trabalho; lacuna na introdução; metodologia em uma frase; dado do contexto
  brasileiro.
- Insuficiente: fundamentação da contextualização e da justificativa.
- Inconsistente: contagem de serviços (1.1 × 5.2); número de contribuições (1.6 tem três, cap. 10 tem
  quatro).

### Sugestões práticas de reescrita

1. **1.1, 1º parágrafo:** acrescentar uma ou duas fontes sobre heterogeneidade e permanência no ensino
   superior brasileiro (por exemplo, dado oficial de evasão do Censo da Educação Superior), citadas com
   número e ano.
2. **1.1, 3º e 4º parágrafos:** reduzir a uma frase cada ("o tema foi definido antes da pesquisa com
   usuários de 2025, descrita na 4.3"; "o sistema está implantado; arquitetura no cap. 5"). Contar os
   serviços como a 5.2.
3. **Nova 1.2a ou fim da 1.2:** um parágrafo de lacuna, com a 3.4 resumida. Reescrever a lacuna pelo que
   falta na literatura, e não pelo que o TrailUp tem: por exemplo, "nos trabalhos encontrados, a adaptação
   por tipo de jogador foi avaliada por preferência, e os que mediram aprendizagem com IA generativa não
   adaptaram por perfil nem puseram o professor entre a geração e o aluno". Tirar "avaliação definida antes
   da coleta" da lacuna, ou dizer que é proposta.
4. **1.4:** um verbo principal. Por exemplo: "Desenvolver o TrailUp, plataforma adaptativa […] em que a
   personalização é fundamentada numa análise crítica da literatura e o material gerado pela IA passa pelo
   professor, e deixá-lo preparado para a avaliação proposta no cap. 7."
5. **1.5:** cortar para 5 ou 6 objetivos, um por QP mais o desenvolvimento e o RAG, com alíneas. Levar
   "preservar o conteúdo", "BrainHex como referência" e "telemetria como informação complementar" para
   requisitos do sistema (cap. 5 ou uma 4.x de requisitos).
6. **1.6, 2º parágrafo:** reescrever a primeira contribuição como "levar ao sistema o resultado negativo da
   literatura", citando Brown (2023), e dizer que ela confirma o consenso.
7. **1.3, 2º parágrafo:** dividir em dois (o que as QPs verificam; o que fica para a fase 2 e para o RAG).
8. **1.7, 3º parágrafo:** "A IA só é acionada para maiores de 18 anos, condição dos termos da API Gemini
   (GOOGLE, 2026a); menores usam o material-base." Tirar a data e a frase sobre a decisão.
9. **Criar a 1.8 Organização do trabalho**, explicando a posição do cap. 7.
10. **Fim da 1.2 ou da 1.3:** uma frase de método ("o trabalho segue a Design Science Research, com a
    análise crítica da literatura e a verificação técnica do artefato; cap. 4").

---

## 2. Referencial Teórico (capítulos 2 e 3)

### Pontos positivos

- O texto discute as fontes, não só resume: traz população, tamanho de amostra, desenho e limite de quase
  todas (Busch, 51 adultos; Nacke, 88,6% homens; Bergdahl, 95% comportamental; Mawson e Kang, alta
  heterogeneidade).
- Cada seção termina dizendo o que a fonte autoriza e o que não autoriza no TrailUp.
- A maioria das fontes é de 2020 a 2026, com clássicos onde cabem (Deterding, 2011; Peffers, 2007).
- A 2.11 liga o viés de automação ao portão de aprovação e prepara a discussão da 8.5.
- O cap. 3 compara os trabalhos pelo que importa (Quadro 2, coluna "Mediu aprendizagem?").

### Problemas encontrados

1. **2.1 e 2.2 são curtas e dependem de uma fonte de 2013** [novo]. A 2.1 tem dois parágrafos; o segundo
   cita a documentação do próprio sistema (TRAILUP, 2026a) como fundamentação. A 2.4 também (1º parágrafo).
   Citar o próprio sistema no referencial é circular: o referencial deveria sustentar o sistema, e não o
   contrário.
2. **Conceitos usados no sistema e nos resultados sem nenhuma fundamentação** [novo, em parte pendente]:
   - modelagem de conhecimento (knowledge tracing): o estágio se chama "DeepKnowledgeTracing", a regra soma
     0,08 e tira 0,07, e o M2 foi treinado no EdNet;
   - predição de evasão: regressão logística no OULAD, usada no console;
   - reconhecimento de expressão facial e o seu limite como medida de emoção: o FER+ está em uso, e a 2.8
     só trata de autorrelato;
   - métricas de recuperação de informação (recall@k, MRR), definidas na 4.7 sem fonte;
   - orquestração de agentes com LLM (supervisor e treze especialistas no LangGraph);
   - guardas de saída e modelo juiz;
   - construção e adaptação de instrumento: o questionário autoral de 32 itens só encontra fonte
     psicométrica no cap. 7 (Alexandre; Coluci, 2011), aplicada a outro instrumento;
   - Hexad, sem a fonte original (3.1) [pendente desde o M7].
3. **A escolha do BrainHex não está justificada contra a alternativa** [novo]. A 2.7 diz que ele foi
   escolhido "por já ter sido aplicado em estudos". O próprio texto mostra que o BrainHex não tem validação
   psicométrica e que o Hexad tem estudos próprios (Santos et al., 2021). A razão real parece ser histórica
   (o BrainHex veio do Projeto de UX). A banca vai perguntar "por que não o Hexad?".
4. **2.8 apresenta conceitos que nunca voltam** [novo]. O AEQ (Pekrun et al., 2011) e Wu e Yu (2022) não
   são usados em nenhum outro lugar. Só Cho et al. (2026) volta, na 8.5.
5. **Dados que não batem entre o texto e as regras** [novo]:
   - **Bergdahl et al. (2024):** a 2.9 fala em revisão de 159 estudos; a RD-12 (Quadro 46) fala em 243.
     A RD-12 está indexada no RAG de produção, então, se o erro for dela, está também no produto;
   - **Monterrat, Lavoué e George (2017):** a 3.1 diz "14 e 15 anos"; a RD-09 diz "anos finais do ensino
     fundamental". No Brasil, 15 anos já é ensino médio;
   - **Pashler et al. (2007):** o Quadro 32 diz que a evidência para "identificar o que precisa ser
     estudado" é "baixa"; a RD-04 e a GS-05 dizem "mínima" para pré-perguntas.
6. **Duas fontes usadas como evidência central foram lidas só pelo resumo** [novo para Bastani]. A 2.11
   avisa sobre Parasuraman e Manzey (2010). Bastani et al. (2025), lido só pelo resumo (3.3), sustenta a
   decisão do Guardião (Quadro 32) e a medida principal da fase 2 (7.4).
7. **Barata et al. (2014) são dois documentos** [novo]. O Quadro 45 lista DAT-17 (International Journal of
   Game-Based Learning) e DAT-25 (CHI PLAY); a referência traz só o CHI PLAY. Conferir de qual dos dois
   saem os números da 3.2 (54 estudantes, quatro tipos).

### Pontos de melhoria

- Expandir 2.1 e 2.2 com fontes de sistemas adaptativos e tutores inteligentes, sem citar o próprio
  sistema.
- Criar fundamentação curta para o que o sistema executa (ver tabela do prompt 8).
- Justificar o BrainHex contra o Hexad, ou declarar a escolha como herança do Projeto de UX.
- Cortar ou usar o AEQ e Wu e Yu.

### Sugestões práticas de reescrita

1. **2.1, 2º parágrafo, e 2.4, 1º parágrafo:** tirar as frases com (TRAILUP, 2026a) e levá-las para o
   cap. 5. Pôr no lugar uma fonte de hipermídia adaptativa ou de sistemas tutores inteligentes [conferir a
   fonte antes de citar].
2. **Nova subseção 2.9.1 (ou parágrafo na 2.9):** predição de risco e estimativa de domínio, com uma fonte
   de knowledge tracing e uma de predição de evasão, terminando com o limite: "modelo treinado em outra
   população transfere a forma, não os valores".
3. **2.8, fim:** um parágrafo sobre reconhecimento de expressão facial e o que ele não mede, para sustentar
   a decisão da 5.5 e da 8.5 de chamar a saída de "expressão". Se não houver fonte lida, cortar o AEQ e Wu e
   Yu para não deixar a seção pendurada.
4. **2.10, fim:** uma frase com fonte para recall@k e MRR (manual de recuperação de informação ou artigo de
   avaliação de RAG) [conferir], que a 4.7 cita.
5. **2.7, 2º parágrafo:** "O BrainHex vem do Projeto de UX de 2025 (seção 4.3). O Hexad tem estudos
   empíricos próprios (SANTOS et al., 2021), e a troca de tipologia fica como trabalho futuro."
6. **2.9 e Quadro 46:** conferir no PDF de Bergdahl et al. (2024) o número de estudos e corrigir o lado
   errado. Se for a RD-12, reenviar a regra ao índice e registrar a remedição.
7. **3.1 e RD-09:** usar a mesma descrição de idade. **Quadro 32 e RD-04:** usar a classificação do guia
   com a mesma palavra.
8. **3.3:** ler o texto completo de Bastani et al. (2025) ou reduzir o peso que ele tem na 7.4.
9. **Referências:** se Barata et al. (2014) for usado nos dois documentos, separar em 2014a e 2014b.

---

## 3. Materiais e Métodos (capítulo 4, com o que dele está nos capítulos 5 e 7)

### 3.1 Metodologia e classificação

- **Positivo:** a natureza (aplicada), a estratégia (DSR, com Peffers et al., 2007, e Pimentel, Filippo e
  Santoro, 2020) e o estilo de Wazlawick (2014) estão declarados e batem com o que foi feito. A 4.1 diz qual
  das três avaliações da DSR o trabalho faz e qual fica para o mestrado. Não há formalismo em excesso.
- **Problema [novo]:** faltam a abordagem (qualitativa, quantitativa ou mista) e os procedimentos técnicos
  (bibliográfico para a Evidence Base, documental para o repositório e os pull requests).
- **Problema [novo]:** a DSR é nomeada, mas não é usada. A 4.2 lista dez etapas sem dizer a que atividade
  de Peffers et al. cada uma corresponde (identificar o problema, definir objetivos, projetar, demonstrar,
  avaliar, comunicar), nem com que critério o artefato é avaliado.
- **Problema central [novo]:** a 4.1 diz que o trabalho realiza a avaliação "se o artefato funciona como
  especificado", mas a especificação não está no texto. Não há lista de requisitos funcionais e não
  funcionais. A 1.1 e a 4.3 dizem que a pesquisa de 2025 "serviu ao levantamento de requisitos", e os
  requisitos nunca aparecem. O Quadro 34 cita 68 casos de uso e 72 diagramas que não estão na monografia.
  Sem requisitos, "funciona como especificado" não tem contra o que ser conferido.
- **Problema [novo]:** a 4.3 chama de "pesquisa de mercado" o que é pesquisa com usuários (questionário,
  observação, diário de campo, BrainHex). Não informa número de participantes, período nem instrumento, e o
  Quadro 3 lista achados sem esses dados.

### 3.2 Materiais, ferramentas e ambiente

- **Descrito:** a pilha por componente (Quadro 5), os modelos de IA com nome (Quadro 11), a hospedagem
  (VPS em contêineres, Vercel, Supabase, R2), Expo SDK 54 e PostgreSQL 17.
- **Ausente [novo]:** a linguagem da API (Python não é nomeado); as versões de FastAPI, LangGraph, React,
  Node, TypeScript e Supabase; o hardware da VPS e da máquina de desenvolvimento; o sistema operacional; a
  configuração do Vector Store (modelo de embedding e tamanho de trecho, que a 6.5 diz serem decididos pela
  OpenAI, e isso precisa estar no método); temperatura e demais parâmetros de geração; versão dos prompts.

### 3.3 Dados

- **Dados deste trabalho:** os 47 documentos, as 30 perguntas de referência, os resultados dos testes
  automatizados e, para os modelos, os conjuntos externos EdNet KT3 e OULAD.
- **Bem descritos:** origem e critério dos 47 documentos (4.5 e 4.6), quantidade e decisão de cada um
  (Quadro 45), e o limite de não haver estratégia de busca registrada.
- **Ausente [novo]:** para EdNet e OULAD, nada sobre recorte, pré-processamento, variáveis, divisão em
  treino, validação e teste, nem hiperparâmetros, embora a 5.5 publique AUC e erro de calibração.
- **Ausente [novo]:** quem definiu as "regras relevantes" de cada pergunta. As regras e as perguntas foram
  redigidas pelo mesmo agente (Codex), a partir dos mesmos documentos (4.7). Se a relevância também saiu
  dali, a pergunta e a regra compartilham vocabulário, e a recuperação fica favorecida.
- **Anonimização:** não se aplica ao que foi feito (não há dado de aluno), e está tratada para a fase 2.

### 3.4 Arquitetura, modelagem e implementação

- **Positivo:** é a parte mais forte do texto. Componentes e papéis (Quadro 5), diagramas de contexto,
  contêineres, sequência, grafo, provedores, telemetria, dados e estados (Figuras 1, 2, 4, 7, 8, 9, 19 e
  20), a regra de fronteira com os dois motivos e o episódio que a confirmou, e os estados controlados pelo
  banco (Quadro 17).
- **Ausente [novo]:** a notação dos diagramas (as Figuras 1 e 2 parecem seguir o modelo C4: dizer, com
  fonte); a ligação requisito → componente; a justificativa das tecnologias (por que Supabase, LangGraph,
  Expo, Gemini; só o custo aparece); a justificativa dos parâmetros (ver prompt 8).

### 3.5 Procedimentos experimentais

- **Medição da recuperação (4.7):** métricas definidas, k = 3, perguntas fixadas antes da indexação,
  execução única declarada. Faltam [novo]:
  - **linha de base.** Com 12 regras e 3 resultados, uma busca ao acaso já devolve uma regra relevante
    única em 3 de 12 casos (25%), e mais quando há duas relevantes. A 8.1 diz que "um recall alto é
    esperado", mas não dá o número de comparação;
  - se o recall é a média por pergunta ou a proporção sobre o total de pares (o resultado muda);
  - repetições: a busca não é determinística, e uma execução só não dá a variação.
- **Testes automatizados (4.4, 8.2):** as contagens vêm da descrição dos pull requests, como a 4.4 explica.
  Faltam [novo] o número de testes pulados (o Apêndice I registra 1.152 pulados no PR nº 1059 e 876 no
  nº 948), a cobertura e a relação entre suíte e requisito.
- **Ameaças à validade do que foi feito [novo]:** só aparecem para a fase 2 (análise mascarada, 7.5). Para
  este trabalho, não há seção. As principais: a mesma pessoa desenhou o sistema, escolheu e decidiu a
  literatura, aprovou as regras e mesclou o código; a IA leu os documentos e redigiu regras e perguntas; não
  houve revisão humana independente do código.
- **Comparação com trabalhos relacionados:** qualitativa (Quadro 2), coerente com o estilo de Wazlawick.
- **Custo (4.4):** a fórmula e a origem estão; as entradas da memória de cálculo (R$ 1,39 por material, o
  acréscimo de 50%) só aparecem resumidas.
- **Questionários e protocolo experimental:** existem para as fases propostas (cap. 7), não para o que foi
  executado.

### 3.6 Reprodutibilidade

Falta, para reproduzir:

- o código e o esquema do banco: o repositório é privado (TRAILUP, 2026a) [pendente, A6];
- versões de bibliotecas, configuração do Vector Store e prompts;
- modelos: os nomes (gemini-3.6-flash, gpt-4o-mini) mudam de comportamento e saem de linha, e o próprio
  texto avisa que o preço dobra em janeiro de 2027;
- a estratégia de busca da literatura (declarada como perdida);
- o procedimento de treino do M2 e do modelo de evasão.

Reproduzível em parte: a medição da recuperação, porque os Quadros 46 e 48 trazem as regras e as perguntas.
Mesmo ela depende de o texto do Quadro 46 ser idêntico ao indexado e de a configuração padrão do Vector
Store não ter mudado.

**Outro pesquisador conseguiria reproduzir este trabalho apenas com esta seção? Não.** Com o cap. 4 e os
apêndices ele refaz a medição da recuperação, com resultado parecido mas não idêntico. Não reconstrói o
sistema (código privado, versões ausentes, prompts fora do texto), não refaz a seleção da literatura (busca
não registrada) e não reproduz os números dos modelos treinados (procedimento ausente).

### Sugestões práticas de reescrita

1. **4.1, 1º parágrafo:** acrescentar abordagem e procedimentos técnicos em uma frase.
2. **4.2:** transformar a lista em quadro de duas colunas, "atividade da DSR" × "o que foi feito e onde está".
3. **Nova 4.x "Requisitos do sistema":** quadro com os requisitos funcionais e não funcionais (10 a 20),
   cada um com a origem (pesquisa de 2025, literatura, decisão da autora) e o teste ou a verificação que o
   confere. É isso que dá conteúdo à frase "funciona como especificado".
4. **4.3:** trocar "pesquisa de mercado" por "pesquisa com usuários" e informar n, período e instrumento.
   Se o n não puder sair (o instrumento pedia nome), dizer só a faixa.
5. **Nova 4.x "Materiais e ambiente":** quadro com linguagem, framework e versão por serviço, hardware da
   VPS, ambiente de teste e configuração do Vector Store.
6. **4.7:** acrescentar a linha de base ao acaso, dizer como o recall é agregado, quem marcou as regras
   relevantes e, se der, repetir a busca 5 vezes e relatar a variação.
7. **5.5:** ou descrever o treino do M2 e do modelo de evasão (dados, divisão, variáveis), ou tirar os
   números de AUC e erro de calibração e dizer só que os modelos foram treinados em conjuntos externos.
8. **4.4 ou 8.2:** relatar testes executados, pulados e com falha, por suíte, numa mesma data.
9. **Nova 4.x "Ameaças à validade":** os papéis acumulados pela autora, o uso de IA na leitura e na
   redação das regras e perguntas, e a ausência de revisão humana independente do código, com o que foi
   feito para mitigar cada uma.

---

## 4. Introdução × Referencial Teórico

### Pontos positivos

- Os conceitos centrais da introdução têm seção no referencial: modelagem do estudante (1.1 → 2.2),
  BrainHex e seus limites (1.2 → 2.7), formato × estilo (1.2 → 2.5), supervisão do professor (1.2 → 2.11),
  RAG (1.3 → 2.10).
- A 1.2 remete à 2.11 de forma explícita.

### Problemas encontrados

1. **"Continuidade do estudo" está na hipótese e não tem fundamentação** [novo]. A hipótese (1.2) fala em
   continuidade e engajamento. Engajamento tem a 2.9; continuidade, persistência ou evasão não têm seção,
   embora o sistema use um modelo de risco de evasão.
2. **"Mediação docente" não é definida** [novo]. Está nas palavras-chave e na hipótese. A 2.11 trata de
   supervisão de sistemas automatizados, que é outra coisa.
3. **"Evidence Base" aparece na 1.1 sem definição** [novo]. A definição só vem no cap. 6.
4. **O referencial tem conceitos que a introdução não anuncia e o resto do texto não usa:** o AEQ e Wu e Yu
   (2.8), Carpenter, Pan e Butler (2.3, citado uma vez).
5. **A lacuna e o método ficam fora da introdução** (ver prompt 1).

### Pontos de melhoria

- Introdução: definir "Evidence Base" e "mediação docente" na primeira ocorrência.
- Referencial: um parágrafo sobre persistência e evasão no ensino superior, para sustentar
  "continuidade do estudo".

### Sugestões práticas de reescrita

1. **1.1, 4º parágrafo:** "a Evidence Base, conjunto de regras extraídas da literatura com fonte, população
   e grau de confiança (cap. 6)".
2. **1.2:** trocar "mediação docente" por "decisão do professor sobre o material", que é o que o sistema
   implementa, ou definir o termo com fonte na 2.11.
3. **2.9, novo parágrafo:** continuidade do estudo e evasão no ensino superior, com uma fonte.
4. **2.8:** ver prompt 2, sugestão 3.

---

## 5. Introdução × Materiais e Métodos

### Pontos positivos

- QP1 → 4.5 e 4.6; QP2 → 4.4; QP3 → 7.2 e 8.3; QP4 → cap. 7. Cada QP tem procedimento.
- A 4.2 separa o que foi feito do que é proposto, na mesma divisão da 1.3.

### Problemas encontrados

1. **Objetivos sem procedimento** [novo]. O 1º (fundamentação teórica) não tem método: a 4.6 explica como
   se escolheram as fontes da Evidence Base e do cap. 3, não as do cap. 2. O 4º ao 7º (motor de sugestão,
   conteúdo do professor, BrainHex, telemetria) só aparecem descritos no cap. 5, como implementação, sem
   procedimento.
2. **Técnicas usadas e não anunciadas na introdução** [novo]: a medição da recuperação (4.7); o uso de IA
   na leitura dos documentos (4.6); a projeção de custo (4.4); os modelos treinados (5.5).
3. **Etapa concluída que o método diz não ser deste trabalho** [novo]. A 4.2 lista "prototipação e testes
   preliminares de usabilidade" como etapas concluídas; a 4.3 diz que a pesquisa de 2025 "não é dado desta
   pesquisa nem evidência sobre o sistema".
4. **Requisitos prometidos e não entregues** [novo]. A 1.1 diz que a pesquisa "serviu ao levantamento de
   requisitos"; o método não traz os requisitos (ver 3.1).

### Pontos de melhoria

- Um quadro objetivo × procedimento × seção de resultado.
- Decidir se a pesquisa e o teste de 2025 são etapa deste trabalho ou antecedente.

### Sugestões práticas de reescrita

1. **Fim da 4.1 ou início da 4.2:** quadro com três colunas: objetivo específico, procedimento (seção do
   cap. 4) e resultado (seção do cap. 8).
2. **4.6, 1º parágrafo:** uma frase sobre como as fontes do cap. 2 foram escolhidas (as da planilha mais
   as da busca exploratória, ou outra origem).
3. **4.2:** mover "pesquisa com usuários" e "prototipação e testes preliminares" para "Antecedentes (2025)",
   separados das etapas deste trabalho.
4. **1.5:** incluir um objetivo para a recuperação do RAG, ou tirar a medição dos resultados.

---

## 6. Introdução × Resultados e Discussão

### Atendimento por objetivo específico

| # | Objetivo (1.5) | Situação | Onde | Observação |
|---|---|---|---|---|
| 1 | Consolidar a fundamentação teórica | Atendido | cap. 2 | Não é resultado; é capítulo |
| 2 | Analisar criticamente e derivar regras com fonte, população e confiança | Atendido | 8.1, Quadros 45 e 46 | Com o limite da busca não registrada |
| 3 | Desenvolver e colocar em produção o sistema distribuído | Atendido | cap. 5, 8.2 | Em produção, sem uso por turma |
| 4 | Integrar ao motor regras da literatura | Atendido | 5.3, Quadro 47 | Duas das cinco "apoiadas na literatura" são de confiança "hipótese" |
| 5 | Preservar o conteúdo do professor e manter com ele a decisão | Parcialmente | 5.4, Quadro 8 | Diagnóstico, Guardião, falas do boss e notificações chegam sem decisão dele (5.4, cap. 9 j) |
| 6 | Usar o BrainHex como referência inicial, não determinística | Parcialmente | 5.3, 5.5 | Implementado como desenho; o confronto com o vetor observado não foi feito |
| 7 | Usar telemetria e desempenho para acompanhar a resposta às estratégias | Parcialmente | 5.6 | Coleta implementada; nenhum acompanhamento real |
| 8 | Verificar a viabilidade técnica por testes e definir indicadores | Parcialmente | 8.2, 4.4 | Testes relatados sem os pulados e sem requisito; indicadores definidos, não medidos |
| 9 | Implementar a estrutura da validação com especialistas | Atendido | 8.3 | Só como estrutura |
| 10 | Propor o protocolo da fase 2 e implementar a base | Parcialmente | cap. 7, 8.4 | Grupo e retenção por aluno faltam (Quadro 29) |
| 11 | Documentar limitações e evolução | Atendido | cap. 9 | — |

Por QP: QP1 atendida (8.1); QP2 atendida em parte (8.2 responde com contagem de testes, sem métrica nem
requisito); QP3 atendida como artefato (8.3); QP4 atendida em parte (8.4, base sem grupo por aluno).

### Pontos positivos

- O cap. 8 abre dizendo quais QPs responde e quais resultados não existem.
- Cada seção de 8.1 a 8.4 começa pela QP que responde.
- Todo número tem data.

### Problemas encontrados

1. **Resultados não anunciados** [novo]: a projeção de custo (8.5); as métricas dos modelos treinados
   (5.5); a auditoria das métricas do console, com o fator de 81 vezes (5.6); a medição da recuperação.
2. **Objetivos sem resultado próprio** [novo]: o 6º e o 7º não têm seção no cap. 8; o 1º não é resultado.
3. **A QP2 é respondida por um indicador fraco** [novo]: número de testes não diz se o sistema cumpre o que
   promete. Ver prompt 3 (requisitos).

### Sugestões práticas de reescrita

1. **1.5:** reduzir aos objetivos que têm resultado (ver prompt 1, sugestão 5).
2. **8.2:** responder a QP2 com a matriz requisito × verificação (prompt 3, sugestão 3), e não só com a
   contagem de testes.
3. **8.5, custo:** ou criar um objetivo de viabilidade econômica, ou levar o custo para um apêndice
   [a reestruturação de 01/12 já previa retirar o parágrafo].
4. **5.6:** o fator de 81 vezes é achado de engenharia; deixá-lo no cap. 5 como motivação da auditoria, sem
   tratá-lo como resultado.

---

## 7. Introdução × Considerações Finais

### Pontos positivos

- O cap. 10 retoma a hipótese e o problema com as mesmas palavras da 1.2.
- Diz o que não foi determinado (efetividade) e para onde vai (fase 2).
- Dá peso diferente a cada contribuição, em vez de pô-las todas no mesmo nível.
- Fecha voltando à hipótese, sem afirmá-la.

### Problemas encontrados

1. **As QPs não são respondidas pelo nome** [novo]. As quatro contribuições do cap. 10 quase casam com as
   quatro QPs (evidência = QP1, engenharia = QP2, preparação = QP3, método = QP4), mas o texto não diz isso.
2. **O número de contribuições muda** [novo]. A 1.6 anuncia três (evidência, engenharia, método); o cap. 10
   apresenta quatro (acrescenta a preparação para a pesquisa).
3. **Os objetivos específicos não são retomados** [novo]. Nenhum aparece.
4. **A motivação não é retomada** [novo]. A 1.6 abre com o estudante que não se ajusta ao molde; o cap. 10
   não volta a ele.
5. **A pergunta-problema não ganha resposta direta** [novo]. "Como organizar um ambiente…?" pede uma frase
   que diga como, e o cap. 10 responde por contribuições.
6. **A hierarquia das contribuições é frágil** [novo]. A "principal" é a de evidência, que vem do
   procedimento com mais limites declarados (busca não registrada, decisão da curadora depois do parecer da
   IA, cap. 9 n).

### Sugestões práticas de reescrita

1. **Cap. 10, 1º parágrafo:** responder à pergunta-problema em uma frase. Por exemplo: "O ambiente se
   organiza em três partes: a IA gera, o banco impede que o material chegue ao aluno sem a aprovação do
   professor, e cada decisão adaptativa grava a regra e a fonte em que se apoia."
2. **Cap. 10, 2º a 5º parágrafos:** abrir cada um com a QP que ele responde ("Quanto à QP1, …").
3. **1.6 ou cap. 10:** igualar o número de contribuições.
4. **Cap. 10, novo parágrafo curto:** os objetivos atendidos, parcialmente atendidos e não atendidos, com
   remissão ao quadro do prompt 6 (se ele entrar no cap. 8).
5. **Cap. 10, último parágrafo:** retomar a motivação em uma frase.
6. **Cap. 10, 2º parágrafo:** trocar "principal contribuição" por uma ordem que acompanhe a força do
   procedimento, ou dizer o limite junto ("a partir de uma análise sem busca registrada").

---

## 8. Referencial Teórico × Materiais e Métodos

| Técnica ou decisão | Onde é fundamentada | Suficiente? | O que falta |
|---|---|---|---|
| Design Science Research | 4.1 (Peffers et al.; Pimentel, Filippo e Santoro) | Para classificar, sim; para operar, não | Atividades e critérios de avaliação do artefato |
| Estilo "apresentação de algo diferente" | 4.1, 3.4 (Wazlawick) | Sim | — |
| Triagem e análise crítica da literatura | 4.5, 4.6, sem fonte de método | Não | Fonte de revisão narrativa ou crítica [conferir] |
| Leitura dos documentos com LLM e decisão depois do parecer | 4.6, 8.1 | Não | Fonte sobre ancoragem ou uso de LLM em triagem [pendente desde o M9] |
| RAG | 2.10 (Lewis et al.; Ji et al.) | Sim, no conceito | — |
| Recall@k, acerto@k, MRR | 4.7, sem fonte | Não | Fonte de recuperação de informação [conferir] |
| Vector Store e file_search da OpenAI | 6.5, sem fonte | Não | Documentação oficial com data de acesso |
| Supervisor e especialistas no LangGraph | 5.5, sem fonte | Não | Documentação do LangGraph e um trabalho de agentes com LLM [conferir] |
| Guardas de saída, modelo juiz, gemini-decision-1 | 5.5, 5.7.3 (Ji et al., em parte) | Não | Fonte sobre LLM como avaliador e seus vieses [conferir] |
| Motor de sugestão em camadas | 5.3, Quadro 47 (DAT-xx) | Em parte | Limiar de 60% em duas atividades sem fonte |
| Questionário BrainHex autoral | 5.3, sem fonte psicométrica | Não | Ver abaixo |
| Limiares da telemetria (15 s ocioso, salto de 10 s, 120 e 400 palavras por minuto, lote de 1 min) | 5.5, 5.6, sem fonte | Não | Fonte ou justificativa de cada valor |
| Estimativa de domínio (+0,08, −0,07, 0,45, 0,72) | 5.5, sem fonte | Não | Knowledge tracing [conferir] e dizer que os valores são escolha de projeto |
| Recorrência (3 dos 5 últimos registros) | 5.5, sem fonte | Não | Justificativa |
| YuNet e FER+ | Barsoum et al.; Wu, Peng e Yu | Técnica, sim; validade, não | Limite de expressão facial como medida de emoção |
| Regressão logística de evasão (OULAD) | Kuzilek et al. (só o conjunto) | Não | Método e fonte de predição de evasão |
| M2 (gradient boosting no EdNet) | Choi et al. (só o conjunto) | Não | Método; definição de AUC e de erro de calibração |
| Elo (K = 32 e 40), ranking com 8 ou mais | 5.7.5, sem fonte | Não | Fonte do Elo; justificativa do mínimo de 8 |
| Contraste WCAG | 5.7.2 (W3C) | Sim | — |
| LGPD e ética | 5.8.2, 7.2, 7.9 (Brasil) | Sim | — |
| Aprovação do professor e viés de automação | 2.11 (Goddard et al.; Holstein et al.) | Sim | — |
| Desenho do estudo em sala | cap. 7 (WWC, Raudenbush e Liu, Eldridge et al., Avery et al., Schulz et al.) | Sim, bem fundamentado | — |
| SUS e validade de conteúdo | 7.2, 7.4 (Brooke; Lourenço et al.; Alexandre e Coluci) | Sim | — |

**Questionário BrainHex [novo].** A 5.3 descreve três escolhas que, juntas, tornam os escores ipsativos:
os eixos são centrados pela média do próprio respondente, combinados com uma ordenação forçada e
convertidos em afinidades que somam 100. Nesse formato, um perfil só sobe se outro desce, e a comparação
entre pessoas fica limitada. Isso é consequência da construção, e ajuda a explicar o que o cap. 9 (item h)
e a 5.3 registram como observação: "as afinidades produzidas pelo cadastro ficam próximas entre os perfis".
O texto não nomeia nem discute esse efeito, e não há fonte psicométrica para a escolha.

### Pontos positivos

- O cap. 7 é o trecho mais bem fundamentado do texto: cada decisão de desenho tem fonte e página.
- As regras do motor (Quadro 47) e do RAG (Quadro 46) apontam para documentos identificados.

### Problemas encontrados

1. A fundamentação se concentra na pedagogia e na avaliação. A engenharia (orquestração, recuperação,
   modelos treinados, limiares, instrumento) fica sem base, o que é estranho num TCC de Computação.
2. Limiares e pesos aparecem como fato do sistema sem dizer que são escolha de projeto.

### Sugestões práticas de reescrita

1. **5.3, 5.5, 5.6 e 5.7.5:** depois de cada limiar, dizer de onde vem ("valor escolhido no projeto, sem
   calibração") ou citar a fonte. Uma nota de rodapé por grupo de limiares basta.
2. **5.3, fim do 1º parágrafo:** "A centragem pela média do respondente, a ordenação forçada e a soma 100
   tornam os escores ipsativos: um perfil só sobe se outro desce. Isso limita a comparação entre alunos e
   contribui para afinidades próximas (cap. 9, item h)." Citar uma fonte sobre medidas ipsativas
   [conferir].
3. **2.9 ou 2.10:** acrescentar as fontes da tabela marcadas como faltando, começando por recall e MRR,
   knowledge tracing e predição de evasão, que sustentam números publicados.
4. **5.5:** definir AUC e erro de calibração esperado em uma frase cada, ou tirar os números.

---

## 9. Referencial Teórico × Resultados e Discussão

### Pontos positivos

- A 8.5 compara o TrailUp com os trabalhos relacionados (Oliveira et al.; Monterrat et al.; Kestin et al.;
  Lim et al.; Bastani et al.; Carvalho et al.) e diz onde ele difere: no desenho, não num resultado.
- Retoma a 2.6 (Sailer; Homner), a 2.8 (Cho et al.) e a 2.11 (Goddard et al.) para interpretar decisões.
- Vai além da descrição: a aprovação por inércia é lida como erro de comissão; a expressão facial é lida
  como expressão, não como estado.
- O Quadro 32 separa a decisão que a literatura originou da que ela só confirmou.

### Problemas encontrados

1. **A recuperação (8.1) é interpretada sem literatura nem comparação** [pendente desde o M9]. "Um recall
   alto é esperado" não tem fonte nem número de comparação (ver 3.5).
2. **O resultado negativo não é lido como confirmação** [novo]. A 8.1 o chama de "o resultado mais
   relevante para o desenho", mas não diz que ele repete Brown (2023) e Newton e Salvi (2020).
3. **Conceitos do referencial que explicariam resultados e não são usados** [novo]:
   - Holstein, McLaren e Aleven (2019): professores pediram para aprovar, caso a caso, o que o sistema
     fazia. É o que o Quadro 8 implementa, e a 8.5 não volta a eles;
   - Chrysafiadi e Virvou (2013), características estáticas e dinâmicas: explicariam o vetor observado em
     sombra ao lado do perfil declarado;
   - Tondello et al. (2018), que encontraram três traços e não sete tipos: ajudariam a ler as afinidades
     próximas;
   - Ji et al. (2023): a busca sempre devolve três regras, e a abstenção depende do prompt, que é o limite
     que a 2.10 descreve.
4. **Autorregulação e feedback (2.3 e 2.4) não aparecem nos resultados** [novo]. Viram regras (RD-05, RD-07,
   RD-08, RD-11), mas o cap. 8 não diz o que o sistema faz com elas.
5. **As discordâncias entre a IA e a curadora não são discutidas** [novo]. A 8.1 diz que, em três dos seis
   casos, a IA apontou nos estudos aprovados as mesmas fragilidades que levaram a curadora a reprovar
   outros. A nota do Quadro 45 diz que a curadora manteve as seis aprovações. O texto não explica por quê.
6. **A 8.2 interpreta os testes sem critério** [pendente desde o M9]: não diz o que conta como viabilidade.

### Pontos de melhoria

- Ligar cada resultado do cap. 8 a pelo menos uma seção do cap. 2.
- Dizer, para cada resultado, se confirma, complementa ou diverge da literatura.

### Sugestões práticas de reescrita

1. **8.1, 3º parágrafo:** "Esse resultado confirma o que Brown (2023) e Newton e Salvi (2020) relatam; o que
   este trabalho acrescenta é a consequência no sistema (Quadro 32)."
2. **8.1, último parágrafo:** linha de base ao acaso e uma fonte de avaliação de recuperação.
3. **8.1, 1º parágrafo:** uma frase sobre os seis casos (por que as aprovações ficaram), ou reabrir a decisão.
4. **8.5, parágrafo da aprovação:** retomar Holstein et al. (2019): o portão de aprovação responde ao pedido
   dos professores, e o viés de automação é o seu risco.
5. **8.5, parágrafo do vetor:** retomar Chrysafiadi e Virvou (2013) e Tondello et al. (2018).
6. **8.2:** abrir com o critério ("viabilidade técnica, aqui, é cumprir os requisitos do Quadro X, conferidos
   por teste").

---

## 10. Materiais e Métodos × Resultados e Discussão

### Pontos positivos

- A 4.4 dá o procedimento de três números que não vêm de testes (contagens, auditoria de métricas, custo).
- A 4.7 define as métricas antes do resultado.
- O cap. 8 não traz resultado de experimento que não ocorreu: H2, fase 1 e fase 2 estão declarados como não
  feitos.

### Problemas encontrados

1. **Resultados sem método** [novo]:
   - AUC 0,753 e erro de calibração 0,002 (M2, domínio), AUC 0,779 (bloqueio), AUC 0,587 e 0,703 (regras),
     AUC 0,767 (evasão), na 5.5;
   - "entre 20% e 80% do tempo de estudo" sumindo, na 5.6 [pendente desde o M4];
   - o contraste de 7:1 nos oito casos (5.7.2), cujo método só está no Apêndice I;
   - as datas e a coluna "Relação" do Quadro 32 (como o histórico do repositório foi lido).
2. **Contagens de testes antigas e incompletas** [novo]. A 8.2 usa 3.894 testes da API e 1.675 do console
   (PR nº 1064, 08/11). O Apêndice I traz contagens posteriores: 4.007 da API (nº 1100), 1.976 do console
   (nº 1098), 1.634 do app (nº 1110). E "passou com 3.894" não diz quantos foram pulados: no nº 1059,
   3.892 passaram e 1.152 foram pulados.
3. **Métricas sem definição** [novo]: AUC e erro de calibração esperado.
4. **Figuras sem origem metodológica** [novo]. As Figuras 1, 2, 4, 7, 8, 9, 19 e 20 dizem "elaborado pela
   autora (TRAILUP, 2026a)", sem dizer de que artefato (a modelagem com 72 diagramas?) nem a notação.
5. **Datas que não batem** [novo]. A referência do repositório é a versão de 25/11 (commit 6350d3c6); o
   Quadro 16 foi conferido no banco de produção em 02/12.
6. **Experimento sem resultado:** o teste de usabilidade de 2025 (4.3, cinco participantes) tem só um
   resumo qualitativo; os cinco indicadores de operação (4.4) não têm número, como declarado.

### Sugestões práticas de reescrita

1. **5.5:** ver prompt 3, sugestão 7.
2. **8.2:** uma linha por suíte (API, console, app, microsserviço), com executados, pulados e falhas, todos
   da mesma data, e a explicação de por que os pulados são pulados (dependem de banco, de chave de modelo).
3. **Legendas das figuras de diagrama:** "Fonte: elaborado pela autora a partir da modelagem do sistema
   (TRAILUP, 2026a), na notação C4" (se for).
4. **Quadro 16:** dizer na fonte que os números vêm do banco de produção em 02/12, depois da versão do
   repositório citada.
5. **4.4:** acrescentar o procedimento dos 20% a 80% ou tirar o número da 5.6.

---

## 11. Materiais e Métodos × Considerações Finais

### Pontos positivos

- O cap. 9 tem 16 limitações, inclusive as que pesam contra o trabalho (busca não registrada, decisão
  depois do parecer da IA, M2 com defeito, questionário sem validação).
- O cap. 10 não afirma efeito pedagógico.
- Os trabalhos futuros seguem as limitações (M2, questionário, vetor observado, heurísticas, LTI).

### Problemas encontrados

1. **Extrapolação** [novo]. Cap. 10, último parágrafo: "Nele, a IA amplia o que o professor consegue
   produzir e acompanhar". Nenhum professor usou o sistema, e a 8.5 diz que o custo de revisão não foi
   medido.
2. **Contribuição sem a ressalva do resultado** [novo]. O cap. 10 apresenta a regra de fronteira como
   contribuição de engenharia. A 8.5 diz que o efeito dela sobre a disponibilidade não foi medido e que o
   trabalho não levantou o que funcionou nas duas quedas de novembro.
3. **Limitações ausentes do cap. 9** [novo]:
   - os papéis acumulados pela autora (projetou, desenvolveu, escolheu e decidiu a literatura, mesclou o
     código). A análise mascarada da 7.5 só vale para a fase 2;
   - regras e perguntas de referência redigidas pelo mesmo agente, a partir dos mesmos documentos, o que
     favorece a recuperação;
   - código mesclado sem revisão humana independente, com parte escrita por agente;
   - dependência de modelos proprietários de versão volátil;
   - testes pulados nas suítes.
4. **Trabalhos futuros vagos** [novo]: "experimentos com maior número de turmas" e "comparação entre
   diferentes estratégias de apresentação" não dizem o que se compara. Falta a linha de base da recuperação.

### Sugestões práticas de reescrita

1. **Cap. 10, último parágrafo:** "Nele, a IA pode ampliar o que o professor produz, sem tomar dele a
   decisão; se isso acontece, e a que custo de revisão, é pergunta da fase 1."
2. **Cap. 10, 3º parágrafo:** acrescentar "cujo efeito sobre a disponibilidade ainda não foi medido (seção
   8.5)".
3. **Cap. 9:** acrescentar os cinco itens do problema 3, em alíneas q) a u).
4. **Cap. 9, trabalhos futuros:** dar objeto às duas frases vagas e incluir a linha de base e a repetição
   da medição da recuperação.

---

## 12. Resultados e Discussão × Considerações Finais

### Pontos positivos

- O cap. 10 retoma 8.1 a 8.4 sem mudar o tamanho de nenhum resultado.
- A viabilidade é chamada de técnica, com o limite da 8.2.
- A recuperação aparece no cap. 10 com o mesmo peso modesto da 8.1.

### Problemas encontrados

1. **Limitações da discussão que o cap. 10 não retoma** [novo]:
   - o recall alto é esperado com 12 arquivos (8.1);
   - a aprovação por inércia e o custo de revisão (8.5);
   - o efeito não medido da regra de fronteira (8.5);
   - o grupo e a retenção por aluno que faltam ao protocolo (8.4): o cap. 10 diz que a base "tem a base
     implementada", sem dizer o que falta;
   - a migração do estudo não conferida em produção (8.4).
2. **Resultado com destaque que some na conclusão** [novo]. O custo aparece na 5.3 e ocupa um parágrafo
   da 8.5, e o cap. 10 não fala dele. Ou ele é resultado e vai ao cap. 10, ou sai do cap. 8.
3. **Informação nova no cap. 10** [novo]: a frase "a IA amplia o que o professor consegue produzir e
   acompanhar" (prompt 11).
4. **Valorização desigual:** a 8.1 trata o resultado negativo como achado de desenho, e o cap. 10 como
   "principal contribuição" (prompt 7).

### Sugestões práticas de reescrita

1. **Cap. 10, 2º parágrafo:** acrescentar "com 12 regras e três resultados por busca, o que mede pouco".
2. **Cap. 10, 3º parágrafo:** acrescentar o custo de revisão e o risco de aprovação sem leitura, em uma
   frase.
3. **Cap. 10, 5º parágrafo:** "a base implementada, sem o grupo e a retenção por aluno (Quadro 29)".
4. **Custo:** decidir com o orientador se fica (e então entra no cap. 10) ou sai [pendente].

---

## 13. Referências (NBR 6023 e NBR 10520)

### Pontos positivos

- 73 referências, todas citadas; toda citação do corpo tem referência, com o mesmo ano.
- Prenomes por extenso na quase totalidade, DOI no formato https://doi.org/ e data de acesso nas fontes
  on-line.
- Ordem alfabética certa, inclusive nos desempates (BROWN, Stephen antes de BROWN, Tim; MONTERRAT et al.
  antes de MONTERRAT; LAVOUÉ; RODRIGUES, Elias antes de RODRIGUES, Luiz; WU, Rong antes de WU, Wei).
- Um único apud, na forma certa (POLIT; BECK, 2006 apud ALEXANDRE; COLUCI, 2011), com só a fonte consultada
  na lista.
- Fontes recentes (maioria de 2020 a 2026), clássicos onde cabem, normas e diretrizes oficiais (WCAG,
  CONSORT, WWC, LGPD, Resolução 510).

### Problemas encontrados

1. **Chamadas sem referência no Quadro 45** [pendente, A6 item 4]. O quadro identifica 17 documentos no
   formato de chamada, "Grosu (2022)", "Morris et al. (2003)", "Horner e Doeller (2017)", sem referência. A
   NBR 10520 trata esse formato como citação.
2. **Documentos com destino "Só citação" que o texto não cita** [novo]. O Quadro 20 diz que "só citação"
   quer dizer que o documento "fundamenta a monografia". Oito deles não aparecem no texto: DAT-07 (Nacke et
   al., 2011), DAT-11 (Morris et al., 2003), DAT-15 (Mayrhofer et al., 2026), DAT-16 (Priestley et al.,
   2026), DAT-20 (EEF, 2025, Evidence to Decision), DAT-22 (Horner; Doeller, 2017), DAT-30 (Davies;
   Henderson, 2020), DAT-46 (Hamilton et al., 2009).
3. **Barata et al. (2014): dois documentos, uma referência** [novo] (ver prompt 2).
4. **Local de publicação sem padrão** [novo]. Periódicos com sede conhecida aparecem com [s. l.] (Educational
   Psychology Review, Frontiers, BMJ, Scientific Reports), enquanto outros trazem o local (Rio de Janeiro,
   New York, Basel, Chía, Boston).
5. **URL com e sem sinais < >** [novo]. Três referências usam < > (EDUCATION ENDOWMENT FOUNDATION, 2025;
   FORTIM et al., 2016; PASHLER et al., 2007); as demais não. Padronizar pela versão da NBR 6023 adotada pela
   Ulbra [conferir].
6. **Lewis et al. (2020) sem DOI, URL nem data de acesso** [novo].
7. **Prenomes abreviados em parte da lista** [pendente, M11]: SCHULZ, K. F.; ALTMAN, D. G.; MOHER, D.; e os
   editores de Brooke e de Lewis. A norma aceita abreviar, mas pede o mesmo critério na lista inteira.
8. **Destaque do título** [conferir no Word]: a extração não mostra negrito nem itálico.
9. **Fonte que a banca não abre** [pendente, A6]. TRAILUP (2026a), repositório privado, é citado 56 vezes no
   corpo e sustenta quase todo o cap. 5. FEITOSA MORAES et al. (2025) é documento interno.
10. **Grafia das chamadas:** o texto usa caixa alta dentro dos parênteses, de forma coerente. A versão de
    2023 da NBR 10520 mudou a regra de caixa nas chamadas: conferir qual versão o manual da Ulbra adota.
11. **Aspas simples retas** [resto da rodada 10] (ver o início do parecer).

### Pontos de melhoria (qualidade da bibliografia)

- Equilíbrio: bom entre periódicos, anais, guias e normas. Cinco documentos da EEF, com população de 5 a 18
  anos, pesam nas regras; o texto declara esse limite.
- Preprints sustentam uma regra (Cheng et al., 2026, RD-06) e um resultado do cap. 3 (Lim et al., 2025);
  declarados como preprint.
- Lidos só pelo resumo: Parasuraman e Manzey (2010), declarado; Bastani et al. (2025), declarado na 3.3 e
  usado na 7.4 e no Quadro 32.
- Falta literatura de Computação para a engenharia (prompt 8).

### Sugestões práticas de reescrita

1. **Quadro 45:** trocar "Grosu (2022)" e similares por "Grosu, 2022" sem parênteses, ou mover a
   identificação completa para uma lista "Documentos analisados" no próprio Apêndice L, separada das
   Referências.
2. **Quadro 45 ou texto:** para os oito documentos "Só citação" não citados, ou citá-los onde fundamentam
   algo, ou trocar o destino para "não usado no texto".
3. **Referências:** escolher um critério para o local de periódico (todos com local ou todos [s. l.]) e
   aplicar nas 73.
4. **EEF 2025, Fortim e Pashler:** tirar os < >, se a norma adotada for a de 2018.
5. **LEWIS et al.:** acrescentar "Disponível em: <página dos anais>. Acesso em: <data>".
6. **SCHULZ et al. e editores:** prenome por extenso onde for possível achar; se não, abreviar todos.
7. **Barata:** 2014a e 2014b, se os dois forem usados.
8. **No Word:** conferir o destaque do título em todas e o manual da Ulbra para a NBR 10520.

---

## 14. Auditoria geral

| # | Problema | Onde | Gravidade |
|---|---|---|---|
| G1 | Sumário e listas desatualizados (cap. 7, 2.11, 8.3 a 8.5, Apêndices K a M, Lista de quadros até o 44); campos a conferir depois do salvamento das 23:22 | Pré-textuais | Alta |
| G2 | Sem requisitos: a avaliação "funciona como especificado" não tem especificação | 4.1, 8.2 | Alta |
| G3 | Cap. 7 (proposta de mestrado, cerca de um quarto do corpo) entre o método e os resultados, sem organização do trabalho que explique | Cap. 7, falta 1.8 | Alta [pendente] |
| G4 | Bergdahl et al. (2024): 159 estudos na 2.9, 243 na RD-12, que está indexada no RAG | 2.9, Quadro 46 | Alta |
| G5 | Lacuna construída pelas características do próprio TrailUp, uma delas não cumprida | 3.4 | Média |
| G6 | Contribuição "principal" vem do procedimento mais frágil; três contribuições na 1.6 e quatro no cap. 10 | 1.6, cap. 10 | Média |
| G7 | AUC e erro de calibração publicados sem método nem definição | 5.5, Quadro 10 | Média |
| G8 | Testes: contagens antigas e sem os pulados | 8.2, Apêndice I | Média |
| G9 | Conclusão afirma o que não foi medido ("a IA amplia…") e omite a ressalva da regra de fronteira | Cap. 10 | Média |
| G10 | Escores ipsativos do questionário não nomeados nem discutidos | 5.3, cap. 9 h | Média |
| G11 | Recuperação sem linha de base, execução única e regras e perguntas do mesmo agente | 4.7, 8.1 | Média |
| G12 | Apêndice B contradiz a 5.7.1: diz que o cadastro reúne nascimento, consentimentos e BrainHex, e a 5.7.1 (e a regra modo_operacao do Quadro 47) diz que ele pede duas preferências de estudo | Apêndice B, 5.7.1 | Média |
| G13 | Apêndices A, B, C, F, H e K não são citados no corpo | Corpo | Média [pendente para B e C] |
| G14 | Apêndice H é guia interno de redação, com a linha "A API está hospedada no Render" | Quadros 39 e 40 | Média [pendente] |
| G15 | Termos que variam para a mesma coisa: Guardião e "Guia" (8.3 c); estudo de efetividade, estudo em sala, fase 2 e piloto; pesquisa de mercado, pesquisa de UX, levantamento de UX e pesquisa exploratória; curadora e autora; golden set (Quadro 44) e perguntas de referência; "material" como geração (5.3, "14 materiais") e como item ("quatro materiais por tópico") | Vários | Média |
| G16 | Jargão sem explicação: "core-trailup", "M2", "encanamento", "Lumi" (no Quadro 5 antes de ser definida na 5.4) | 5.2, 5.4, 5.5 | Baixa |
| G17 | Repetições: aprovação do professor (Resumo, 1.2, 1.6, 2.11, três vezes na 5.4, Quadro 8, 8.5, cap. 10); limites do BrainHex (1.2, 2.7, 2.7.1, 3.1, 8.1, 8.5); Bastani (3.3, 7.4, Quadro 32); medição do RAG (4.7, 6.7, 8.1, Apêndices F e I); Apêndice E repete a 7.5; Apêndice G repete a 7.3; M2 três vezes | Vários | Média [em parte pendente] |
| G18 | Texto em tom de diário: 23 marcas "desde/até/em X de novembro de 2026", "chega ao aluno com o próximo build" (5.3), "Essas duas funções […] entraram no código em 15 de novembro" (5.4), quadros com datas diferentes (25/11 e 02/12) | Cap. 5, 6, 8 | Média |
| G19 | Discordâncias IA × curadora sem justificativa da decisão mantida | 8.1, nota do Quadro 45 | Média |
| G20 | Documentos "Só citação" não citados; chamadas sem referência no Quadro 45 | Quadros 20 e 45 | Baixa |
| G21 | 1.1 conta quatro serviços e um quinto; a 5.2 conta dois clientes, três serviços e um banco | 1.1, 5.2 | Baixa |
| G22 | 5.1 cita os objetivos do produto (aumentar conclusão, reduzir abandono, melhorar acerto), que nada avalia e que soam como promessa | 5.1 | Baixa |
| G23 | 4.2 lista testes de usabilidade de 2025 como etapa concluída; a 4.3 diz que a pesquisa de 2025 não é dado deste trabalho | 4.2, 4.3 | Baixa |
| G24 | Monterrat (2017): "14 e 15 anos" × "anos finais do ensino fundamental"; Pashler: "baixa" × "mínima" | 3.1, RD-09; Quadro 32, RD-04 | Baixa |
| G25 | Quadro 2 diz "122 e 19 pessoas" para Sienel et al.; a 3.1 só descreve o estudo com 19 | Quadro 2, 3.1 | Baixa |
| G26 | Quadro 21 tem H2 sem H1 | Quadro 21 | Baixa |
| G27 | Objetivos específicos sem alíneas no arquivo (conferir no Word) | 1.5 | Baixa |
| G28 | Referências: [s. l.] sem padrão, < > em três, Lewis sem acesso, prenomes abreviados, Barata 2014 duplo | Referências | Baixa |
| G29 | Aspas simples retas | 7.5, Apêndices B e L | Baixa |
| G30 | Quatro [PLACEHOLDER] da banca | Folha de aprovação | Baixa agora, Alta no depósito |

### A mudança que mais sobe a nota um nível

**Pôr os requisitos no texto e responder a QP2 com eles** (G2, que resolve junto o G8 e parte do G6). Um
quadro de 10 a 20 requisitos, cada um com a origem e a verificação que o confere (teste, PR ou consulta ao
banco), dá à DSR a especificação que a 4.1 promete, transforma a 8.2 de contagem de testes em resultado, e
não depende da reestruturação do orientador.

### Prioridade sugerida

1. **Sem depender do orientador, e rápido:** G4 (conferir Bergdahl no PDF), G1 (atualizar campos no Word),
   G29, G24, G25, G26, G21, G15 e G16 (termos), G12 (Apêndice B).
2. **Sem depender do orientador, com trabalho:** G2 (requisitos), G8 (contagens por suíte e data), G7 (método
   ou corte dos números), G11 (linha de base e repetição da recuperação), G9 (duas frases do cap. 10), G10
   (uma frase na 5.3 e uma fonte), limitações novas do prompt 11.
3. **Com o orientador:** G3 e a 1.8, a redução dos objetivos, G5 (lacuna), G6 (ordem das contribuições), G13
   e G14 (apêndices), o custo.
