# Parecer pelo roteiro de 14 prompts: monografia de 06/12/2026

Data: 06/12/2026. Texto revisado: a versão do Drive de 06/12 (rodada 12 com as páginas medidas no Docs), com todas as
alterações aceitas. "Linha" é a linha da extração em markdown dessa versão (1.413 linhas). Nada foi alterado na
monografia: este documento só aponta.

Marcação: **[novo]** não estava no parecer de 05/12; **[persiste]** estava e continua (com o ID G* ou o item de lá);
o que foi resolvido desde 05/12 aparece em "Pontos positivos" de cada prompt.

O roteiro recebido (`artigo de tcc.docx`) tem trocas de "artigo" por "monografia" que não foram ajustadas na concordância
("monografia científico", "das seções do monografia", "monografias científicos"). Não afeta a revisão.

## 0. Formatação física (NBR 14724, NBR 6024, NBR 6027, NBR 6028)

Conferida no XML do docx, não por amostragem.

**Conforme:**
- Papel A4, margens 3 cm (superior e esquerda) e 2 cm (inferior e direita).
- Paginação no canto superior direito, a 2 cm da borda, contada desde a folha de rosto e impressa a partir da Introdução (página 15 no Docs).
- Corpo justificado, entrelinha 1,5, recuo de primeira linha 1,25 cm. Legendas, fontes e células de quadro em 10 pt e espaço simples.
- Títulos primários em maiúsculas, negrito e página nova. Indicativo numérico sem ponto, separado por um espaço, e nível de estilo igual ao nível da numeração em todos os títulos. Apêndices com travessão e título em maiúsculas.
- 20 figuras e 50 quadros numerados em sequência. Todos têm legenda acima e "Fonte:" logo abaixo, e todos são chamados no texto.
- Resumo com 480 palavras e abstract com 462, dentro de 150 a 500. Os dois têm palavras-chave separadas por ponto e vírgula.
- Não há citação direta longa, então não se aplica o recuo de 4 cm.

**Problemas:**

| # | Gravidade | Onde | Achado |
|---|---|---|---|
| F1 | Alta | Folha de aprovação (linhas 20–26) | Quatro `[PLACEHOLDER]` (nome, titulação e instituição dos dois avaliadores). A entrega não pode sair assim. |
| F2 | Média | Corpo inteiro | 465 trechos do corpo não declaram fonte e dependem do padrão do documento, que não define fonte. O tema do arquivo traz Cambria e Calibri. É preciso conferir no Docs, clicando num parágrafo comum, se a caixa de fonte mostra Times New Roman. Se mostrar outra, selecione tudo e aplique Times New Roman. |
| F3 | Baixa | 5.x (três parágrafos com "→") | Três trechos em Cardo, porque o Docs trocou a fonte para desenhar a seta. Visualmente passa, mas é uma fonte diferente no meio do texto. |
| F4 | Baixa | Palavras-chave (linhas 37 e 40) | São 9 palavras-chave. A NBR 6028 não limita, mas muitos manuais pedem de 3 a 5 [conferir no manual da Ulbra]. Nas keywords, "telemetria" virou "learning analytics", e o equivalente é "telemetry". |
| F5 | Baixa | Legendas das Figuras 5, 7, 8 e 16 | Recuo à esquerda diferente em cada uma (0,6 a 1,6 cm), enquanto as outras legendas ficam sem recuo. |
| F6 | Baixa | Sumário | Entradas sem pontilhado até o número da página. As listas de figuras e de quadros têm pontilhado. A NBR 6027 não exige pontilhado, mas as três listas ficam diferentes. |
| F7 | Baixa | Pré-textuais | Não há lista de abreviaturas e siglas, e o texto usa dezenas delas (API, RAG, LLM, RLS, TTS, LGPD…). A lista é opcional na NBR 14724, mas ajudaria a banca. A ficha catalográfica também não aparece [conferir se a Ulbra exige na versão de banca]. |

## 1. Introdução

### Pontos positivos

- **Resolvido (item 1 de 05/12, G3):** existe a 1.8 Organização do trabalho (L83), que explica a posição da
  proposta de mestrado dentro do cap. 8.
- **Resolvido (item 5):** o objetivo geral tem um verbo só, "Desenvolver o TrailUp […], deixando o sistema
  preparado para a avaliação proposta como trabalho futuro" (L66).
- **Resolvido (itens 6 e 7, G27):** os objetivos específicos caíram de 11 para 5, com alíneas e com a QP de cada
  um (L68–L72). A medição da recuperação ganhou objetivo ("medir a recuperação das regras derivadas em perguntas
  de referência", L69). Os princípios de projeto saíram dos objetivos e viraram requisitos no Apêndice M (L73).
- **Resolvido (item 4, G5):** a lacuna aparece na introdução, apoiada no cap. 3 e não nas características do
  TrailUp: "a adaptação ao tipo de jogador foi avaliada pela preferência, sem medir aprendizagem, e os estudos que
  mediram aprendizagem com modelos de linguagem não adaptaram o material a um perfil de jogador" (L55). A 3.4
  (L173) tirou "avaliação definida antes da coleta" da lacuna e delimita o alcance ("vale para o corpus analisado
  e para a busca exploratória").
- **Resolvido (item 8):** a contribuição de evidência foi rebaixada a segunda e reescrita como "levou ao sistema o
  resultado negativo da literatura […] que a análise crítica confirmou" (L76).
- **Resolvido (G21):** a 1.1 conta "dois clientes […] e três serviços de backend" (L50), igual à 5.2.
- **Resolvido em parte (item 10):** a 1.7 perdeu a data "desde 4 de novembro de 2026" (L81).
- A ordem lógica está completa até a pergunta: contexto (1.1), problema e hipótese (L53), limites do BrainHex com
  fonte (L54), lacuna (L55), pergunta (L56), QPs com o tipo de evidência e a seção que responde (L59–L62).
- A 1.3 continua separando o que as QPs verificam do que testaria a hipótese (L63), o que protege o trabalho de
  cobrança indevida.

### Problemas encontrados

1. **[persiste, item 2] Contextualização com uma única fonte, de 2013, e sem dado do problema.** A 1.1 cita só
   Chrysafiadi e Virvou (2013) (L48). A heterogeneidade dos estudantes (L47, "indivíduos podem apresentar
   conhecimentos prévios distintos, diferentes ritmos") e o "quem não se ajusta tende a ficar para trás" da 1.6
   (L75) seguem sem fonte. Não há dado do ensino superior brasileiro (evasão, retenção, reprovação). A introdução
   não mostra o tamanho do problema que o sistema pretende atacar. **Média.**
2. **[novo] O objetivo b promete algo que o cap. 6 diz não ter acontecido.** O objetivo b diz "levar essas regras
   ao motor de sugestão de material e ao corpus do RAG" (L69), e "essas regras" são as derivadas no objetivo a.
   A 6.1 diz que o motor usa outro conjunto: "um catálogo de seis regras […] consumido por um motor determinístico
   […] o corpus de RAG formado por 12 regras derivadas […] Os dois conjuntos saem dos mesmos documentos avaliados,
   mas não são as mesmas regras" (L535). O Apêndice A repete: "o motor em uso usa o catálogo de seis regras"
   (L985), e a 6.6 diz que "O RAG não entra nessa decisão" (L571). Uma banca que leia os dois trechos encontra
   um objetivo específico desmentido pelo próprio texto. **Alta.**
3. **[persiste, item 9] O método não aparece na introdução.** Design Science Research só é nomeada na 4.1 (L176).
   A 1.8 diz apenas "O capítulo 4 descreve a metodologia" (L83). **Baixa.**
4. **[novo] "A pesquisa compreende duas fases" e "nenhuma das duas integra o escopo".** L64 abre com "A pesquisa
   compreende duas fases complementares" e, três frases depois, diz "Nenhuma das duas integra o escopo deste
   trabalho". O leitor não sabe se "a pesquisa" é esta monografia ou o programa de mestrado. O mesmo aviso
   (as fases são do mestrado) aparece em L61–L62, L64 e L79. **Média.**
5. **[persiste, item 10] Parágrafos longos que misturam assuntos.** L63 junta, num parágrafo, o que as QPs
   verificam, o alcance da fase 2, a hipótese do RAG dividida em duas partes e a medição da recuperação. **Baixa.**
6. **[novo] A delimitação descreve o desenho de um estudo que não é deste trabalho.** L79: "O estudo em sala,
   fase 2, sorteia os alunos dentro de cada turma e tem grupo controle, mas é um piloto de viabilidade, que estima
   efeitos sem testá-los". Isso é desenho da 8.2.3 (L690), no presente, numa seção que delimita esta monografia.
   **Baixa.**
7. **[persiste, item 10, em parte] Marca de decisão pessoal na delimitação.** L81: "O cadastro não impede o acesso
   de menores; essa é uma decisão da autora, tratada aqui como limite declarado." **Baixa.**
8. **[persiste, item 3, em parte] Detalhe de implantação na contextualização.** L50 traz "distribuído pela Google
   Play em teste fechado" e "o BrainHexPDF, que gera as apresentações"; L49 lista as técnicas do Projeto de UX
   (Design Thinking, Lean UX, CSD, storyboard). Nada disso contextualiza o tema. **Baixa.**
9. **[novo] "Seus dados aparecem na seção 4.3" × "seus números não são usados".** L49 diz que os dados da pesquisa
   de 2025 "aparecem na seção 4.3"; a 4.3 diz que ela "não é dado desta pesquisa nem evidência sobre o sistema, e
   por isso seus números não são usados neste trabalho" (L197). **Baixa.**
10. **[novo] Jargão sem definição na contribuição principal.** L76: "a regra de fronteira que leva filas,
    agendamentos, autorização e o protocolo de pesquisa para o banco". O termo só é definido na 5.2 (L270).
    **Baixa.**

### Pontos de melhoria

- **1.1:** uma ou duas fontes para a heterogeneidade e um dado do contexto brasileiro (item 1).
- **1.5, alínea b:** alinhar ao que a 6.1 descreve: a Evidence Base em duas formas, o catálogo do motor e as 12
  regras do RAG (item 2).
- **1.2 ou 1.3:** uma frase de método (item 3).
- **1.3, L64:** trocar "A pesquisa compreende" por um sujeito que não se confunda com esta monografia (item 4) e
  cortar uma das três repetições do aviso.
- **1.7, L79 e L81:** delimitar o que este trabalho faz, e não descrever o desenho da fase 2 nem a decisão
  pessoal (itens 6 e 7).
- **1.6, L76:** definir "regra de fronteira" na primeira ocorrência (item 10).

### Sugestões práticas de reescrita

1. **1.5 b (L69):** "derivar da mesma análise o catálogo de regras do motor de sugestão de material e as 12 regras
   do corpus do RAG, e medir a recuperação das regras derivadas em perguntas de referência (QP1)".
2. **1.1, L47:** acrescentar, com número e ano, um dado oficial de evasão ou de permanência no ensino superior
   brasileiro (por exemplo, o Censo da Educação Superior do INEP) e uma fonte para a heterogeneidade.
3. **1.1, L49 e L50:** reduzir cada um a uma frase ("a pesquisa com usuários de 2025, feita depois da escolha do
   tema, orientou os requisitos (seção 4.3)"; "o sistema está implantado em produção, com dois clientes e três
   serviços de backend (seção 5.2)").
4. **Fim da 1.3 (L64):** "O trabalho segue a Design Science Research: constrói o artefato, verifica-o contra os
   requisitos e confronta as suas decisões com a literatura (capítulo 4)."
5. **L64:** "A avaliação do sistema foi desenhada em duas fases, propostas como continuação em nível de mestrado
   […]". Tirar a frase equivalente de L79.
6. **L63:** dividir em dois parágrafos: o que as QPs verificam e a fase 2; a hipótese do RAG.
7. **L81:** "A IA só é acionada para maiores de 18 anos, condição dos termos da API Gemini (GOOGLE, 2026a); o
   cadastro não barra menores, que usam o material-base, e isso é um limite declarado."
8. **L76:** "a regra de fronteira, que deixa na API só o que envolve modelo de linguagem e leva filas,
   agendamentos e autorização para o banco (seção 5.2)".

---

## 2. Referencial Teórico (caps. 2 e 3, linhas 84–173)

### Pontos positivos

- **Resolvido desde 05/12:**
  - 2.1 e 2.2 foram reescritas e ampliadas com fontes de sistemas adaptativos e modelagem do estudante
    (Bernacki, Greene e Lobczowski, 2021; Shute e Zapata-Rivera, 2012, com página; VanLehn, 2011; Kulik e
    Fletcher, 2016; Pane et al., 2017; Pelánek, 2017; Abyaa et al., 2019; Bull, 2020), e a 2.1 não cita
    mais o próprio sistema (P2-1, em parte; ver abaixo a 2.4).
  - Expressão facial: novo parágrafo com Barrett et al. (2019), l. 132 (P2-2, C30).
  - Knowledge tracing: Corbett e Anderson (1995), l. 136 (P2-2, C31).
  - Bergdahl et al. (2024): 159 estudos na 2.9 (l. 134) e na RD-12 (l. 1330) (G4).
  - Monterrat, Lavoué e George (2017): "14 e 15 anos" na 3.1 (l. 146) e na RD-09 (l. 1327) (G24).
  - Pashler: "baixa" no Quadro 21 (l. 590), na RD-04 (l. 1322) e na GS-05 (l. 1349) (G24).
  - Sienel et al.: a 3.1 agora descreve o estudo com 122 pessoas (l. 147), batendo com o Quadro 2 (G25).
- As fontes continuam discutidas, e não só resumidas: população, amostra, desenho e limite aparecem em
  quase todas (Busch, l. 112; Nacke, 88,6% homens; Mawson e Kang, heterogeneidade, l. 97; Oliveira, l. 146).
- A 2.1 fecha com as quatro perguntas de Bernacki respondidas para o TrailUp (l. 89), o que dá à seção
  uma função no trabalho, e não só de definição.
- A 2.11 e a 7.5 se referem uma à outra (l. 142 → 7.5; l. 622 → 2.11).
- O cap. 3 compara por "Mediu aprendizagem?" (Quadro 2) e delimita a lacuna ao corpus e à busca
  exploratória (l. 173).

### Problemas encontrados

1. **A contribuição que o próprio texto chama de principal não tem nenhuma fundamentação** [novo]. A 1.6
   diz: "A principal é de engenharia: o artefato implantado e a regra de fronteira que leva filas,
   agendamentos, autorização e o protocolo de pesquisa para o banco" (l. 76). O cap. 2 não trata de
   arquitetura de software, de lógica de negócio no banco, de filas transacionais, de idempotência nem de
   controle de acesso por linha (RLS). Num TCC de Computação, a contribuição central fica sem base teórica
   e sem comparação, e a banca não tem como julgar se ela é nova. Ligado a G6.
2. **Orquestração com LLM e aprendizado de máquina continuam sem fundamentação** [persiste, P2-2]:
   - supervisor e treze especialistas no LangGraph (l. 344) — o cap. 2 não trata de agentes com LLM;
   - predição de evasão por regressão logística (l. 361) e gradient boosting (l. 362): só o conjunto de
     dados é citado (KUZILEK; CHOI); não há fonte do método nem da linha de pesquisa de predição de
     evasão em learning analytics, embora a 2.9 seja a seção natural;
   - o Hexad é definido sem a fonte original: "O Hexad é um modelo de tipos de usuário de sistemas
     gamificados, com seis orientações" (l. 146) [persiste, M7].
3. **A escolha do BrainHex não é justificada contra o Hexad** [persiste, P2-3]. A 2.7 mantém: "por sua
   capacidade de representar diferentes preferências [...] e por já ter sido aplicado em estudos" (l. 111).
   O próprio texto diz que o BrainHex "carece de validação empírica das suas propriedades psicométricas"
   (l. 112) e apresenta o Hexad com estudo próprio (l. 146). A razão histórica aparece só na 1.2 ("O
   TrailUp foi concebido com o perfil BrainHex", l. 54), não na 2.7.
4. **A 2.4 ainda usa o próprio sistema como fundamentação** [persiste, P2-1]: "A documentação do modelo
   adaptativo já estabelece como hipótese operacional o uso de microfeedback e checkpoints [...] (TRAILUP,
   2026a)" (l. 99). É circular: o referencial deveria sustentar a decisão, não citá-la.
5. **2.8 mantém conceitos que nunca voltam** [persiste, P2-4]. O AEQ (PEKRUN et al., 2011, l. 129) e Wu e
   Yu (2022, l. 130) não são usados em nenhum outro ponto do texto. Só Cho et al. (2026) e, agora,
   Barrett et al. (2019) servem a uma decisão.
6. **Barata et al. (2014) continuam sendo dois documentos e uma referência** [persiste, P2-7/G28]. O
   Quadro 45 lista DAT-17 (IJGBL, l. 1284) e DAT-25 (CHI PLAY, l. 1292); a lista traz só o CHI PLAY
   (l. 878). Não está dito de qual saem "54 estudantes" e "quatro tipos" (l. 150) [conferir na fonte].
7. **Bastani et al. (2025), lido só pelo resumo, sustenta a medida principal da fase 2** [persiste,
   P2-6]. A 3.3 avisa: "Desse artigo foi lido apenas o resumo" (l. 155); a 8.2.4 o usa para justificar a
   checagem sem apoio, com detalhe de braço e de comparação ("ficaram 17% abaixo dos que nunca o tiveram",
   l. 712). O detalhe do desenho passa do que o resumo costuma informar [conferir na fonte].
8. **O knowledge tracing está na seção errada** [novo]. A 2.2 trata do modelo do estudante e adia: "A
   estimativa do que o aluno domina [...] é tratada na seção 2.9" (l. 94); a 2.9 é sobre telemetria e
   engajamento e recebe o parágrafo de Corbett e Anderson no fim (l. 136). A progressão lógica quebra:
   estimar domínio é modelagem do estudante, não learning analytics de engajamento.
9. **Abertura genérica com uma fonte só** [novo, baixa]: "estudos e meta-análises indicam [...]
   (SAILER; HOMNER, 2020)" (l. 107). O plural não tem as fontes.

### Pontos de melhoria

- Fundamentar a regra de fronteira (arquitetura orientada a banco, filas transacionais, RLS) ou rebaixá-la
  de "principal" na 1.6 (decisão que depende de G6 e do orientador).
- Criar um bloco curto sobre o que o sistema executa de Computação: agentes com LLM, predição de evasão,
  métodos de classificação usados.
- Levar o parágrafo de knowledge tracing para a 2.2, junto do de Pelánek, que já fala de "regra simples"
  para domínio (l. 93).
- Justificar o BrainHex contra o Hexad, ou declarar a escolha como herança do Projeto de UX.
- Cortar ou usar o AEQ e Wu e Yu.

### Sugestões práticas de reescrita

1. **2.4, 1º parágrafo (l. 99):** apagar a frase com (TRAILUP, 2026a); se a decisão precisar aparecer,
   ela vai para a 5.3 ou o Quadro 21.
2. **2.7, 2º parágrafo (l. 111):** trocar a justificativa por: "O BrainHex vem do Projeto de UX de 2025
   (seção 4.3), anterior à leitura da literatura. O Hexad tem estudos empíricos próprios (SANTOS et al.,
   2021), e a troca de tipologia fica como trabalho futuro (seção 8.3)."
3. **3.1 (l. 146):** acrescentar a fonte original do Hexad depois de "seis orientações" [conferir a
   referência antes de citar].
4. **Nova subseção 2.12 (ou abertura do cap. 5), "Arquitetura e regra de fronteira":** um parágrafo com
   fonte sobre lógica de negócio no banco e filas transacionais, e um sobre RLS, terminando com o que o
   TrailUp faz diferente [conferir as fontes antes de citar].
5. **2.10, fim (l. 139):** um parágrafo sobre agentes com LLM (supervisor e especialistas), com a
   documentação do LangGraph com data de acesso e um trabalho acadêmico [conferir].
6. **2.9, depois de l. 134:** um parágrafo de predição de evasão em learning analytics, com fonte de
   método, fechando com a frase que o modelo já usa: "transfere a forma, e não os valores" (l. 361).
7. **Mover l. 136 para o fim da 2.2** (depois de l. 93) e apagar a remissão "tratada na seção 2.9" (l. 94).
8. **2.8 (l. 129–130):** cortar o AEQ e Wu e Yu, ou dizer numa frase para que servem ao TrailUp (por
   exemplo, como instrumento possível da fase 2).
9. **Referências:** separar Barata et al. (2014a, 2014b), ou tirar do Quadro 45 o documento não usado.
10. **3.3 (l. 155) e 8.2.4 (l. 712):** ler o texto completo de Bastani et al. ou reduzir a 8.2.4 ao que o
    resumo informa.

---

## 3. Materiais e Métodos

### Pontos positivos (inclui o que foi resolvido desde 05/12)

- **Classificação completa [resolvido, 3.1 do parecer, C12].** A 4.1 agora traz natureza, estratégia,
  abordagem e procedimentos: "Quanto à abordagem, a pesquisa é qualitativa na análise da literatura e
  quantitativa na verificação técnica [...] Quanto aos procedimentos, é bibliográfica [...] e documental"
  (linha 176). A classificação decorre do que foi feito, e não de manual.
- **DSR usada, e não só nomeada [resolvido, C13].** A linha 195 liga cada atividade de Peffers et al.
  (problema, objetivos, projeto, demonstração, avaliação, comunicação) a seções do texto.
- **Especificação existe [resolvido, G2, C11].** O Quadro 49 (linhas 1380 a 1400) traz 13 requisitos
  funcionais e 6 não funcionais, cada um com origem e arquivo de teste; os 21 arquivos citados existem no
  repositório (conferido). A 7.2 abre com o critério: "Viabilidade técnica, aqui, é cumprir os requisitos do
  Quadro 49" (linha 600).
- **Pesquisa com usuários descrita [resolvido, 3.1 do parecer, C14, G23 em parte].** Título trocado, com
  período, equipe, n = 50 e o teste com cinco participantes (linha 197).
- **Materiais e versões [resolvido em parte, 3.2 do parecer, C15].** Quadro 50 (linhas 1404 a 1412):
  Python 3.12, FastAPI 0.115, LangGraph 0.2, Node 22, React 18/19, Expo 54, PostgreSQL 17.
- **Dados dos modelos [resolvido, G7, C17].** OULAD (564.006 linhas, validação entre coortes, AUC média
  0,767 ± 0,012) e EdNet KT3 (6,5 milhões de respostas, 27.792 alunos, divisão por aluno 80/10/10), com
  AUC e erro de calibração definidos (linhas 361 e 362).
- **Recuperação [resolvido em parte, G11, C16].** Agregação por pergunta, MRR com fonte (Craswell, 2009),
  linha de base ao acaso (0,25; 0,35; 0,22, linha 229, conferida: com 12 regras e 1 ou 2 relevantes por
  pergunta, os três valores são compatíveis entre si), critério de relevância explícito ("é relevante toda
  regra derivada de uma dessas fontes", linha 228) e o viés do vocabulário comum declarado.
- **Ameaças à validade do que foi feito [resolvido, 3.5 e 11.3 do parecer, C25]:** alíneas q a v da 8.1
  (linhas 643 a 648).
- **Custo [resolvido, 3.5 do parecer]:** fórmula, entradas (R$ 1,39 por material, 50% de acréscimo) e
  origem na linha 214; os valores da 7.5 (R$ 507, 599, 1.158, 2.073) batem com a fórmula.

### 3.1 Metodologia e classificação

**Problemas encontrados**

1. **[novo] (Média) A 4.1 promete verificação em produção que a 7.2 não relata.** Linha 177: "Este
   trabalho realiza a primeira, com testes automatizados e verificações no ambiente de produção (seção
   7.2)". A 7.2 (linhas 600 a 602) só traz suítes rodadas numa cópia local; não há verificação em produção.
   Ou se cita onde ela está (Quadro 16, conferido no banco de produção em 02/12, linha ~478), ou se tira
   "e verificações no ambiente de produção".
2. **[novo] (Média) Objetivo e) é entregável deste trabalho, mas o seu produto está no capítulo de
   trabalhos futuros.** Linha 72: "e) definir o protocolo de avaliação em sala"; linha 62: "A resposta é o
   protocolo de avaliação da fase 2, proposto para o mestrado"; o protocolo está na 8.2 (linhas 649 a 860),
   dentro de "Limitações e trabalhos futuros", e a 7.4 se chama "O protocolo como resultado" (linha 611).
   O leitor não sabe se a definição do protocolo é resultado (objetivo e) ou proposta. Ver P10-6.

**Pontos de melhoria**

- A 4.1 pode dizer numa frase qual critério da DSR julga o artefato ("cumprir os requisitos do Quadro 49
  verificados pelos testes indicados"), hoje só na 7.2 (linha 600).

### 3.2 Materiais, ferramentas e ambiente

**Problemas encontrados**

1. **[persiste, 3.2 do parecer] (Média) Configuração do RAG fora do método.** A 6.5 diz que "a OpenAI faz
   a extração, a segmentação, os embeddings e a busca" (linha 568). Não há modelo de embedding, tamanho de
   trecho e sobreposição (os padrões do file_search no dia da indexação), nem versão da Responses API. Sem
   isso, a medição da 4.7 não é reproduzível mesmo com os Quadros 46 e 48.
2. **[persiste, 3.2 do parecer] (Média) Parâmetros de geração e prompts ausentes.** Não há temperatura,
   limite de tokens nem versão dos prompts do Guardião, do juiz e da geração; o Quadro 11 (linha ~376) dá
   só os nomes dos modelos.
3. **[novo] (Baixa) Dependências da API não travadas.** Linha 237: "a imagem publicada resolve a versão
   no momento da construção. Os testes da seção 7.2 rodaram com as dependências travadas nos arquivos de
   bloqueio do console, do aplicativo e do microsserviço." A API, a suíte maior (4.749 + 1.629 testes),
   fica de fora: o resultado dela depende da data em que as versões foram resolvidas.
4. **[novo] (Baixa) Sistema operacional e máquina dos testes não informados**, e dois dos sete testes que
   falharam dependiam "do fuso horário da máquina" (linha 601). Hardware ficou fora por decisão (C15);
   ao menos o sistema operacional e o fuso da execução de 05/12 deveriam constar.

**Pontos de melhoria**

- **[novo] (Baixa) Organização da 4.9.** O título é "Materiais e ambiente", mas o 1º parágrafo (linha
  236) trata da origem dos requisitos. Separar em "4.9 Requisitos" e "4.10 Materiais e ambiente", ou
  renomear para "Requisitos, materiais e ambiente".

### 3.3 Dados

**Problemas encontrados**

1. **[novo] (Baixa) Conjunto da métrica do M2 ambíguo.** Linha 362: divisão "em treino, validação e teste
   (80%, 10% e 10%), de modo que o teste só tem alunos que o modelo não viu", mas a AUC de 0,753 e o erro de
   calibração são "na validação". O leitor espera a métrica no teste. Dizer em qual conjunto saiu cada
   número, inclusive as AUC das regras (0,587 e 0,703).
2. **[persiste, 3.3 do parecer] (Baixa) Hiperparâmetros e variáveis dos modelos** continuam ausentes (só
   "gradient boosting" e "regressão logística"); o repositório de pesquisa (TRAILUP, 2026c, linha 950) é
   privado e sem versão nem commit.
3. **[novo] (Média) Observação sobre "a base atual" sem origem.** Linha 276: "o que contribui para o que
   se observa na base atual (seção 8.1, item h)"; a 8.1 h (linha 634) diz que "as afinidades produzidas
   pelo cadastro ficam próximas entre os perfis"; a 7.5 (linha 617) usa isso como argumento. Não se diz
   quantos cadastros, de quem, em que data nem com que medida de proximidade. E a 8.1 f (linha 632) diz
   "nenhum dado de uso é relatado". Ver P10-1.

### 3.4 Arquitetura, modelagem e implementação

**Problemas encontrados**

1. **[persiste, 10.4 do parecer] (Média) Figuras de diagrama sem artefato de origem nem notação.** As
   Figuras 1, 2, 4, 7, 8, 9, 19 e 20 têm "Fonte: elaborado pela autora (TRAILUP, 2026a)" (linhas 242, 256,
   289, 346, 373, 410, 492 e 514). A Figura 1 e a 2 seguem os níveis do C4 (contexto e contêineres) sem
   dizer.
2. **[novo] (Média) Rastreabilidade fraca entre a pesquisa de 2025 e os requisitos.** A 4.9 e o Apêndice
   M dizem que os requisitos "foram derivados da pesquisa com usuários de 2025" (linhas 236 e 1378), mas só
   o RF01 cita "Projeto de UX". Os achados do Quadro 3 (ritmo próprio, microatividades, missões e
   recompensas, linhas 202 a 206) não aparecem como origem de nenhum requisito.
3. **[novo] (Baixa) Critério de seleção dos 19 requisitos entre os 68 casos de uso é vago:** "reúne os
   que sustentam a pergunta desta pesquisa" (linha 236). Dizer o critério (ex.: requisitos que as QP1 a
   QP4 dependem para serem respondidas).
4. **[persiste, 3.4 do parecer] (Baixa) Justificativa das tecnologias.** Por que Supabase, LangGraph,
   Expo e Gemini continua implícito (só custo e a regra de fronteira).

### 3.5 Procedimentos experimentais

**Problemas encontrados**

1. **[novo] (Média) A 4.4 contradiz a 7.2 sobre a origem das contagens de testes.** Linha 214: "As
   contagens de testes da seção 7.2 são as que as próprias suítes informaram ao rodar, copiadas da descrição
   dos pull requests (Apêndice I)." A 7.2 (linha 601) agora usa uma execução própria de 5/12, "numa cópia
   limpa da versão citada do repositório (commit 6350d3c6)". A frase da 4.4 ficou da versão anterior (resto
   da C18).
2. **[novo] (Média) Três listas diferentes para os "cinco indicadores" de operação.** Linha 211:
   "disponibilidade e consistência, latência, falhas, jobs duplicados e erros de geração"; linha 602: "A
   disponibilidade, a latência, as falhas e o tempo de geração, os indicadores da seção 4.4"; linha 639:
   "a disponibilidade, a latência, as falhas e os jobs duplicados". "Tempo de geração" não está na 4.4, e
   "erros de geração" some nas outras duas.
3. **[persiste em parte, G11] (Baixa) Medição da recuperação sem repetição controlada.** Linha 229:
   "Cada medição é uma execução única da busca, que não é determinística". As duas medições (10/11 e 13/11)
   não são repetição: entre elas a RD-09 foi reescrita (linha 597). A variação da busca está constatada,
   mas não estimada. Também não se nomeia o script de medição.
4. **[novo] (Baixa) O verificador de um requisito testa menos do que o requisito diz.** RF04, "Salvar
   conteúdo enfileira a regeração do que mudou" (linha 1384), cita `test_e2e_tentativas_no_editor.py`, que
   troca `fn_enqueue_class_delta_job` por uma função que só anota o disparo (docstring do arquivo) e trata
   do gatilho de `atividades`. Ele prova que o gatilho dispara, não que a regeração "do que mudou" é
   enfileirada. Conferir os 19 verificadores com o mesmo olhar.

**Pontos de melhoria**

- Ameaças à validade: estão na 8.1 q a v, mas o cap. 4 não remete a elas. Uma frase no fim da 4.4 ou da
  4.7 ("as ameaças à validade deste trabalho estão na seção 8.1, itens q a v") fecha o roteiro do método.

### 3.6 Reprodutibilidade

O que agora permite reproduzir: requisitos e verificadores (Quadro 49), versões mínimas (Quadro 50), as 12
regras e as 30 perguntas (Quadros 46 e 48), critério de relevância e linha de base (4.7), procedimento e
dados públicos dos modelos (5.5), fórmula do custo (4.4).

O que falta:

- **[persiste, A6 pendente] (Alta)** código, esquema do banco, prompts e scripts: os dois repositórios são
  privados (linhas 948 e 950; 8.1 u, linha 647);
- **[persiste] (Média)** configuração do Vector Store (embedding, segmentação) e parâmetros de geração;
- **[persiste] (Média)** estratégia de busca da literatura (declarada como não registrada, linhas 218 e
  640);
- **[novo] (Baixa)** dependências da API não travadas (linha 237) e versão do repositório de pesquisa sem
  commit (linha 950);
- **[persiste] (Baixa)** hiperparâmetros dos modelos; modelos proprietários voláteis (linha 618, preço
  dobra em 2027).

**Outro pesquisador conseguiria reproduzir este trabalho apenas com esta seção? Não, mas chega mais perto do
que em 05/12.** Com o cap. 4, o Apêndice M e o Apêndice L, ele refaz a medição da recuperação num corpus
idêntico (resultado parecido, não igual, porque a busca não é determinística e a segmentação padrão pode ter
mudado) e sabe contra que requisitos o sistema foi julgado e com que testes. Não reconstrói o sistema nem
reexecuta as suítes (código privado), não refaz a seleção da literatura (busca não registrada) e não
reproduz exatamente as AUC (hiperparâmetros e código de treino fora do texto, repositório de pesquisa
privado).

### Sugestões práticas de reescrita

1. **4.1, linha 177:** trocar "com testes automatizados e verificações no ambiente de produção (seção
   7.2)" por "com testes automatizados contra os requisitos do Apêndice M (seção 7.2)", ou citar o Quadro 16
   como a verificação em produção.
2. **4.4, linha 214:** trocar "As contagens de testes da seção 7.2 [...] copiadas da descrição dos pull
   requests (Apêndice I)" por "As contagens de testes da seção 7.2 vêm de uma execução das suítes em 5 de
   dezembro de 2026, numa cópia limpa do commit 6350d3c6; as do Apêndice I são as registradas em cada pull
   request, na data dele." Ajustar "Três números" se o primeiro passar a sair de testes.
3. **4.4 (linha 211), 7.2 (linha 602) e 8.1 m (linha 639):** uma lista só, com os mesmos cinco nomes nas
   três.
4. **4.7, linha 229:** dizer que as duas medições não são repetição (o corpus mudou) e, se possível,
   repetir a busca 5 vezes no corpus atual e relatar mínimo e máximo; nomear o script.
5. **4.9 ou nova 4.10:** acrescentar modelo de embedding, tamanho de trecho e sobreposição usados na
   indexação de 10/11; temperatura e limite de saída por uso do Quadro 11; sistema operacional e fuso da
   execução de 05/12; dizer que a API não tem arquivo de bloqueio.
6. **5.5, linha 362:** "com AUC de 0,753 [...] no conjunto de teste" (ou "de validação", e então dizer
   por que o teste não é relatado); acrescentar os hiperparâmetros numa frase ou numa nota.
7. **5.3, linha 276, e 8.1 h, linha 634:** dar n, data e medida ("em N cadastros até DD/MM, a diferença
   média entre o 1º e o 2º perfil foi X pontos"), ou tirar "o que se observa na base atual" e deixar só o
   argumento por construção (ipsatividade).
8. **Quadro 49:** acrescentar a origem da pesquisa de 2025 nos requisitos que vieram dela (trilha com
   ritmo próprio, microatividades, missões), ou tirar "da pesquisa com usuários de 2025" da linha 236 e da
   1378; trocar ou complementar o verificador do RF04 por um teste que confira o job enfileirado.
9. **Legendas das Figuras 1, 2, 4, 7, 8, 9, 19 e 20:** "Fonte: elaborado pela autora a partir da
   documentação de modelagem do sistema (TRAILUP, 2026a), nos níveis de contexto e contêineres do modelo C4"
   (só nas que seguem o C4), como já fazem as fontes das linhas 269 e 508.

---

## 4. Introdução × Referencial Teórico

### Pontos positivos

- Os conceitos centrais da introdução têm seção no referencial: modelagem do estudante (L48 → 2.2), limites do
  BrainHex (L54 → 2.7 e 3.1), formato × estilo (L54 → 2.5), supervisão do professor (L53 → 2.11), RAG (L63 →
  2.10), telemetria e desempenho como complemento do perfil (L73 → 2.9).
- A 2.1 responde às quatro perguntas de Bernacki, Greene e Lobczowski (2021) com as escolhas do sistema e liga a
  "finalidade" à hipótese da introdução: "a continuidade do estudo e o engajamento, é hipótese a avaliar" (L89).
- **Resolvido (item 5 de 05/12, em parte):** a lacuna da introdução (L55) agora decorre do cap. 3 e aponta para
  ele.
- O número de Bergdahl et al. (2024) está certo na 2.9 (159 estudos, L134).

### Problemas encontrados

1. **[persiste, item 1] "Continuidade do estudo" está na hipótese, na pergunta e na 2.1, mas não tem
   fundamentação.** Aparece em L53, L56 e L89; não há seção nem parágrafo sobre persistência ou evasão no cap. 2
   ("evasão" só aparece em L79, L361, L367 e L627). O sistema usa um modelo de risco de evasão (L367) sem base
   conceitual no referencial. **Média.**
2. **[persiste, item 2] "Mediação docente" não é definida.** Está nas palavras-chave (L38) e na hipótese ("sem
   substituir a mediação docente", L53). A 2.11 trata de supervisão de sistemas automatizados e de viés de
   automação (L141–L142), não de mediação docente. **Média.**
3. **[novo] A contribuição principal não tem fundamentação.** A 1.6 chama de "principal" a contribuição de
   engenharia, centrada na "regra de fronteira" (L76). Nem o cap. 2 nem o cap. 3 trazem conceito ou trabalho
   relacionado sobre arquitetura de sistemas educacionais, disponibilidade ou separação entre serviço de IA e
   banco. A própria 7.5 diz que "o efeito sobre a disponibilidade ainda não foi medido" (L621). A contribuição
   mais forte declarada é a única sem apoio teórico e sem medida. **Média.**
4. **[novo] "Retenção" com dois sentidos.** Na introdução, "retenção por aluno" é a trava que esconde a
   personalização (L62: "o grupo e a retenção por aluno são pré-requisitos"); no cap. 7 e na 8.3, "retenção" é
   memória do conteúdo ("o efeito sobre a aprendizagem, a retenção, a continuidade do estudo", L580; L862). O
   referencial não define nenhum dos dois, e a 2.3 (prática de recuperação e espaçamento), onde o segundo sentido
   caberia, não usa a palavra. **Média.**
5. **[persiste, item 4] Conceitos do referencial que o resto do texto não usa:** o Achievement Emotions
   Questionnaire e Pekrun et al. (L129), Wu e Yu (L130) e Carpenter, Pan e Butler (L97) aparecem uma vez cada.
   **Baixa.**
6. **[novo] Mais conceitos de uso único:** VanLehn (2011), Kulik e Fletcher (2016) e Pane et al. (2017) (L88)
   sustentam que o efeito da personalização é modesto e depende da medida, mas não são retomados na 7.5, que
   discute a expectativa de efeito só com Sailer e Homner (L616). Abyaa, Khalidi Idrissi e Bennani (L92) também
   aparecem uma vez. **Baixa.**
7. **[persiste, item 3, em parte] "Evidence Base" sem definição na introdução.** L51 fala em "consolidar a
   Evidence Base que fundamenta as decisões adaptativas" e em "camada de conhecimento"; a definição (regras com
   fonte, população e confiança) só vem na 6.1 (L535). **Baixa.**

### Pontos de melhoria

- Referencial: um parágrafo sobre persistência e evasão no ensino superior (2.9 ou nova 2.x) e uma definição de
  mediação docente com fonte (2.11).
- Referencial ou cap. 3: uma base mínima para a contribuição de engenharia (confiabilidade, disponibilidade ou
  arquitetura de plataformas educacionais), ou rebaixar essa contribuição a "principal entrega", e não
  "principal contribuição".
- Terminologia: reservar "retenção" para a memória do conteúdo e chamar a trava de outro nome.
- Cortar ou usar na discussão os conceitos de uso único.

### Sugestões práticas de reescrita

1. **2.9, novo parágrafo:** continuidade do estudo e evasão no ensino superior, com uma fonte e, se houver, o dado
   brasileiro usado na 1.1; ligar ao modelo de risco de evasão da 5.5.
2. **1.2 (L53):** trocar "sem substituir a mediação docente" por "sem tirar do professor a decisão sobre o
   material que chega ao aluno", que é o que o sistema implementa (RF05), ou definir o termo na 2.11.
3. **1.3 (L62), 7.4 (L612) e 9 (L869):** "retenção por aluno" → "ocultação da personalização por aluno" (ou
   "trava por aluno"), e definir a palavra na primeira ocorrência.
4. **7.5 (L616):** acrescentar uma frase com Kulik e Fletcher (2016) e Pane et al. (2017) sobre o tamanho de efeito
   esperado, o que dá uso à L88; cortar Wu e Yu e o AEQ da 2.8 se não forem usados.
5. **1.1 (L51):** "a Evidence Base, conjunto de regras extraídas da literatura com fonte, população e grau de
   confiança (capítulo 6)".
6. **1.6 (L76):** se a contribuição de engenharia continuar sendo a principal, citar ao menos uma fonte sobre
   disponibilidade ou arquitetura e dizer junto que o ganho não foi medido.

---

## 5. Introdução × Materiais e Métodos

### Pontos positivos

- **Resolvido (item 4 de 05/12, G2):** os requisitos existem e têm verificação. A 4.9 diz que "O Quadro 49
  (Apêndice M) reúne os que sustentam a pergunta desta pesquisa, com a verificação de cada um, e é contra eles que
  a seção 7.2 responde à QP2" (L236), e o Quadro 49 traz 13 RF e 6 RNF com o arquivo de teste (L1381–L1399). Isso
  dá procedimento ao objetivo c.
- **Resolvido (item 2, em parte):** a medição da recuperação tem objetivo (L69) e procedimento (4.7, L228–L230),
  com definição das métricas e linha de base ao acaso (L229).
- **Resolvido (item 1, em parte):** a 4.4 registra o procedimento dos três números que não vêm de teste: contagens,
  conferência das métricas e projeção de custo (L214). A 4.6 diz de onde vêm as fontes do cap. 3 (L226).
- O 4.2 liga cada atividade da DSR à seção correspondente (L195), e a 4.1 diz quais das três avaliações da DSR o
  trabalho faz (L177).
- Cada QP continua com procedimento: QP1 → 4.5–4.7; QP2 → 4.4 e 4.9; QP3 → 8.2.2; QP4 → 8.2.3–8.2.6.

### Problemas encontrados

1. **[novo] O produto de dois objetivos está no capítulo de trabalhos futuros.** O objetivo e é "definir o
   protocolo de avaliação em sala" (L72) e o objetivo d, "implementar no sistema a estrutura da validação com
   especialistas" (L71). O desenho do protocolo (perguntas, grupos, métricas, metas) está na 8.2, dentro de "8
   LIMITAÇÕES E TRABALHOS FUTUROS" (L624, L649). A 4.1 remete para lá ("seu protocolo está definido, com a base
   implementada (seção 8.2.3)", L178). O objetivo d não tem procedimento no cap. 4: a 4.2 só o lista como etapa
   (L189). Um avaliador que procure o método de um objetivo deste trabalho o encontra classificado como trabalho
   futuro. **Média.**
2. **[novo] Falta critério para "preparado".** A QP3 pergunta se o sistema "está preparado para ser validado por
   especialistas" (L61). Nem o cap. 4 nem a 8.2.2 dizem o que conta como "preparado" (cobertura do roteiro? as
   oito tarefas executáveis? os requisitos RF12?). A 7.3 responde com "a estrutura existe e pode ser inspecionada"
   (L610). Sem critério definido antes, a QP3 é respondida pela própria existência do artefato. **Média.**
3. **[persiste, item 3; G23] Etapa concluída que o método diz não ser deste trabalho.** A 4.2 lista
   "prototipação e testes preliminares de usabilidade" como concluída (L184) e a 4.1 trata a pesquisa de 2025 como
   etapa (L176); a 4.3 diz que ela "não é dado desta pesquisa nem evidência sobre o sistema" (L197). **Baixa.**
4. **[persiste, item 2, em parte] Técnicas no método que a introdução não anuncia:** a leitura dos documentos com
   apoio de IA (L221), a projeção de custo (L214) e a conferência das métricas do console (L214). **Baixa.**
5. **[persiste, item 1, em parte] As fontes do cap. 2 não têm procedimento.** A 4.6 diz de onde vêm as do cap. 3
   (L226) e a 4.5 as da Evidence Base (L217–L218), mas não as da fundamentação teórica (por exemplo, VanLehn,
   Shute e Zapata-Rivera, Goddard et al., que não estão entre os 47 documentos). **Baixa.**
6. **[persiste, G26, invertido] Hipótese do RAG com códigos diferentes.** A introdução anuncia a comparação de
   respostas com e sem RAG como "avaliação proposta" (L63). No Quadro 22 ela é a H1 (L675); o texto da 8.2.3 e da
   8.2.9 a chama de H2 ("A avaliação técnica da H2", L700; "O teste técnico da H2", L852). **Baixa.**
7. **[novo] Data da medição.** A 4.2 registra a medição da recuperação "em 10 de novembro de 2026" (L187); a 7.1
   relata uma segunda medição em 13 de novembro (L597), e a 4.7 fala em "segunda medição" (L229). **Baixa.**

### Pontos de melhoria

- Um quadro objetivo × procedimento × resultado no fim da 4.1 ou da 4.2 (sugestão de 05/12 ainda não aplicada).
- Trazer para o cap. 4 o procedimento dos objetivos d e e, deixando na 8.2 só a aplicação futura.
- Fixar no método o critério de "preparado" (QP3) e de "base implementada" (QP4).
- Decidir se a pesquisa e o teste de 2025 são etapa deste trabalho ou antecedente.

### Sugestões práticas de reescrita

1. **Fim da 4.2 (depois de L195):** quadro com três colunas: objetivo (a–e), procedimento (4.x ou 8.2.x) e
   resultado (7.x).
2. **Nova 4.x "Preparação para a avaliação":** um parágrafo por objetivo: d) como a estrutura da fase 1 foi
   especificada (RF12) e verificada; e) como o protocolo foi desenhado (fontes de método: Eldridge et al., What
   Works Clearinghouse) e que partes foram levadas ao banco. Critério: "preparado" = as oito tarefas do roteiro
   executáveis numa turma de demonstração criada pelo fluxo de inscrição, verificadas pelos testes do RF12.
3. **4.2 (L181–L184):** mover "pesquisa com usuários" e "prototipação e testes preliminares de usabilidade" para
   um item "Antecedentes (2025)".
4. **4.2 (L187):** "medição da recuperação em 10 de novembro de 2026, repetida em 13 de novembro depois da revisão
   da RD-09".
5. **Quadro 22 (L675) ou L700 e L852:** usar o mesmo código nos três lugares.

---

## 6. Introdução × Resultados e Discussão

### Atendimento por objetivo específico

| Obj. | Objetivo (L68–L72) | Situação | Onde | Observação |
|---|---|---|---|---|
| a | Analisar criticamente documentos e derivar regras com fonte, população e confiança | Atendido | 7.1 (L583–L584), Quadros 21, 45 e 46 | Com os limites da busca não registrada e da decisão depois do parecer da IA (8.1 n, L640) |
| b | Levar as regras ao motor e ao RAG e medir a recuperação | Parcialmente | 7.1 (L597–L598), Quadro 21 | RAG e medição: atendidos. Motor: as 12 regras derivadas não estão nele (L535, L985); o Quadro 21 mostra decisões do motor apoiadas na literatura, não "essas regras" |
| c | Desenvolver, implantar e verificar contra os requisitos por testes | Atendido, no recorte do Quadro 49 | 7.2 (L600–L602), Apêndice M | 19 requisitos de 68 casos de uso, com critério de escolha vago ("os que sustentam a pergunta", L236); a 7.2 dá totais por suíte, não resultado por requisito; RNF02 tem o efeito "não medido" (L1395) |
| d | Implementar a estrutura da validação com especialistas | Atendido, como artefato | 7.3 (L604–L610) | Sem critério prévio de "preparado" (prompt 5, item 2) |
| e | Definir o protocolo e implementar a sua base | Parcialmente | 8.2, 7.4 (L612–L613) | "O grupo e a retenção por aluno […] ainda não estão implementados" (L612) |

Princípios de projeto (L73): RF05 (o professor decide) está implementado, com exceções que a 8.1 j registra: "a
revisão pelo professor não cobre o diagnóstico do tópico, as respostas do Guardião, as falas do boss nem o texto
das notificações" (L636). RF01/RF07 (perfil como hipótese): implementados; o vetor observado "ainda não foi
comparado com o perfil declarado" (L635). RF08 (telemetria complementa o perfil): coleta implementada, sem uso real
(L632).

Por QP: QP1 respondida (7.1); QP2 respondida no nível técnico (7.2); QP3 e QP4 respondidas por artefato (7.3, 7.4),
e o texto diz isso (L604, L612).

### Pontos positivos

- **Resolvido (G2 e item 3 de 05/12):** a QP2 é respondida contra requisitos, e não só com contagem: "Viabilidade
  técnica, aqui, é cumprir os requisitos do Quadro 49 (Apêndice M), cada um conferido pela verificação indicada"
  (L600).
- **Resolvido (G8):** as contagens têm data, commit e os testes pulados, com a explicação e a segunda execução
  (L601).
- **Resolvido (item 2):** a recuperação do RAG, antes resultado sem objetivo, agora responde ao objetivo b.
- **Resolvido (G7):** o texto não traz mais AUC nem erro de calibração sem método.
- O cap. 7 abre dizendo o que não foi investigado (L580), e cada seção abre pela QP que responde (L582, L600,
  L604, L612).
- A 7.1 separa a decisão que veio da leitura da que a leitura só confirmou (Quadro 21, coluna "Relação", L588–L594),
  e a 7.5 retoma isso (L623).

### Problemas encontrados

1. **[novo] Afirmação desatualizada sobre a correção dos testes.** A 7.2 diz que os sete testes foram "corrigidos no
   pull request nº 1234, ainda não incorporado ao repositório nesta data" (L601), e a 8.1 v repete "corrigidos num
   pull request ainda não incorporado" (L648). No histórico da `main` do repositório, o #1234 foi mesclado em
   05/12/2026 às 23:55 (-03), commit 0115b6a2; a versão analisada é de 06/12. Fora do texto, mas verificável. **Média.**
2. **[persiste, item 1 de 05/12] Resultados sem objetivo.** A projeção de custo (7.5, L618, com procedimento em
   L214) e a conferência das métricas do console, com o fator de 81 vezes (L214), não respondem a objetivo nem QP.
   **Média.**
3. **[novo] O objetivo b é dado como atendido no cap. 9, mas o cap. 7 mostra outra coisa.** O cap. 9 diz "Da mesma
   análise saíram as regras que o sistema usa, cada uma com fonte e grau de confiança" (L866) sem distinguir o
   catálogo de seis regras (motor) das 12 derivadas (RAG). O cap. 7 não relata o que o objetivo b promete para o
   motor (ver prompt 1, item 2). **Média.**
4. **[persiste, objetivo 5 da tabela de 05/12] O princípio "o professor decide o que o aluno recebe" (L73) tem
   exceções que a introdução não anuncia** (8.1 j, L636). A 1.2 afirma sem ressalva que "o professor decide qual
   material personalizado chega ao aluno" (L53). **Média.**
5. **[novo] Resultado de discussão sem anúncio:** a regra de fronteira e os "dois episódios de novembro de 2026"
   com a API fora do ar (L621). É a única discussão da contribuição dita principal, e ela diz que o efeito não foi
   medido. **Baixa.**
6. **[novo] Tom de diário em resultado:** "A migração mais recente do estudo […] não estava aplicada em produção
   quando foi incorporada ao repositório, e a sua presença lá não foi conferida depois" (L613). Relato de operação
   que não responde à QP4. **Baixa.**

### Pontos de melhoria

- Atualizar a situação do #1234 na 7.2 e na 8.1 v.
- Dar destino ao custo e à conferência das métricas: objetivo próprio, apêndice ou cap. 5.
- Relatar, na 7.1, quais regras do catálogo do motor vieram de quais documentos (os códigos DAT do Quadro 47 já
  permitem isso, L1342), para que o objetivo b tenha resultado no motor.
- Na 7.2, uma linha por requisito ou ao menos a confirmação de que todos os arquivos do Quadro 49 estão entre os
  que passaram.

### Sugestões práticas de reescrita

1. **L601:** "corrigidos no pull request nº 1234, incorporado em 5 de dezembro de 2026, os 6.378 testes passaram."
   **L648:** "revelaram sete testes desatualizados, já corrigidos (seção 7.2)."
2. **7.1, depois do Quadro 21 (L596):** "Das seis regras do catálogo do motor, cinco se apoiam em documentos
   aprovados (Quadro 47); as 12 regras derivadas formam o corpus do RAG." Ajustar o objetivo b (prompt 1, sugestão 1).
3. **7.5 (L618):** levar a projeção de custo para um apêndice, ou incluir na 1.5 um objetivo de viabilidade
   econômica. **L214:** manter o fator de 81 vezes só na 5.6, como motivação da auditoria.
4. **1.2 (L53):** "a IA produz, e o professor decide qual material personalizado chega ao aluno; respostas do
   Guardião, falas do boss, notificações e diagnóstico ficam fora dessa revisão (seção 8.1)".
5. **7.4 (L613):** cortar a frase sobre a migração ou levá-la à 8.1 k.

---

## 7. Introdução × Considerações Finais

### Pontos positivos

- **Resolvido (item 1 de 05/12):** cada parágrafo do cap. 9 abre pela QP que responde ("Quanto à QP1", L866; "Quanto
  à QP2", L867; "Quanto à QP3", L868; "Quanto à QP4", L869).
- **Resolvido (item 2, G6):** a 1.6 anuncia três contribuições e o cap. 9 mantém três (a QP3 "faz parte da
  contribuição de engenharia", L868); a "principal" é a mesma nos dois lugares (L76, L867).
- **Resolvido (item 6):** a contribuição de evidência deixou de ser a principal e é apresentada como confirmação
  ("confirma no sistema o que a literatura já indicava", L866).
- **Resolvido (G9):** a frase sobre a IA ampliar o trabalho do professor ganhou a ressalva: "se isso acontece, e a
  que custo de revisão, é pergunta da fase 1" (L870); a regra de fronteira vem com "cujo efeito sobre a
  disponibilidade ainda não foi medido" (L867).
- A hipótese e o problema são retomados com as palavras da 1.2 (L865), e a justificativa da 1.6 (componentes
  estudados separadamente, limites levados ao sistema) volta em L865.
- O cap. 9 não afirma efeito: "este trabalho não determina a efetividade do TrailUp" (L869).

### Problemas encontrados

1. **[persiste, item 5, em parte] A pergunta-problema não tem resposta direta.** "Como organizar um ambiente […]?"
   (L56) recebe, no 1º parágrafo do cap. 9, "Para respondê-lo, reuniu numa plataforma […] componentes" (L865), que
   descreve o que se fez, e não como o ambiente se organiza. A resposta aparece dispersa em L870 ("O perfil pode
   entrar como hipótese declarada […] o protocolo […] pode ser construído dentro do próprio sistema"). **Média.**
2. **[persiste, item 4] A motivação não é retomada.** A 1.6 abre com o estudante que "tende a ficar para trás, não
   por falta de capacidade, mas porque o caminho oferecido não foi pensado para ele" (L75); o cap. 9 não volta a
   ele. **Baixa.**
3. **[persiste, item 3, em parte] Objetivos retomados só pelas QPs.** Como cada objetivo tem a sua QP (L68–L72),
   responder às QPs cobre a maior parte. Ficam sem retomada o objetivo b no motor (L866 é ambíguo, ver prompt 6,
   item 3) e o "contra os seus requisitos" do objetivo c: o cap. 9 diz só "foi verificada por testes" (L867).
   **Baixa.**
4. **[novo] A lista de propriedades do protocolo muda entre a 7.4 e o cap. 9.** A 7.4 lista "A janela de análise é
   travada antes da coleta, a análise é por intenção de tratar, as células pequenas são suprimidas e as mudanças de
   produto ficam registradas como marcos" (L612). O cap. 9 lista "coorte registrada antes da coleta, linha de base
   travada e retenção da personalização" (L869). O leitor não sabe quais são as quatro propriedades implementadas.
   **Baixa.**
5. **[novo] Duas vírgulas e frase sem vírgula.** "em que o acaso já recupera parte delas,, e aguarda" (L866);
   "(seção 5.3),, de modo que" (L634); "Quanto à QP2 está a principal contribuição" (L867) pede vírgula ou
   reescrita. **Baixa.**
6. **[novo] O resultado da recuperação não é dado no fechamento.** L866 diz que o RAG "teve a recuperação medida",
   sem o número e sem a comparação com o acaso (recall 0,87 contra 0,25, L597–L598). **Baixa.**

### Pontos de melhoria

- 1º parágrafo do cap. 9: uma frase que responda "como organizar".
- Último parágrafo: uma frase que volte à motivação.
- Igualar a lista de propriedades do protocolo à da 7.4.
- Dar o número da recuperação junto da linha de base.

### Sugestões práticas de reescrita

1. **Cap. 9, fim de L865:** "A resposta deste trabalho é organizar o ambiente em três partes: a IA gera o
   material, o banco impede que o material personalizado chegue ao aluno sem a aprovação do professor, e cada
   decisão adaptativa grava a regra e a fonte em que se apoia, com o perfil tratado como hipótese."
2. **L866:** "teve a recuperação medida (recall de 0,87 nos três primeiros resultados, contra 0,25 ao acaso), num
   corpus pequeno, e aguarda o teste das respostas e o uso em sala." Tirar a vírgula dupla. Distinguir "o catálogo
   do motor" de "as 12 regras do RAG".
3. **L867:** "Quanto à QP2, está nela a principal contribuição, que é de engenharia." Acrescentar "verificada contra
   os requisitos do Apêndice M".
4. **L869:** usar a lista da 7.4 (janela travada, intenção de tratar, supressão de células pequenas, marcos de
   produto) e, se ficar "retenção da personalização", trocar pelo termo escolhido no prompt 4, sugestão 3.
5. **Fim de L870:** uma frase que retome a 1.6, sem afirmar efeito: "Se ela ajuda o estudante que hoje fica para trás
   no percurso único, é o que a fase 2 pode começar a responder."
6. **L634:** tirar a vírgula dupla.

## 8. Referencial Teórico × Materiais e Métodos

| Técnica ou decisão | Onde é fundamentada | Suficiente? | O que falta | Marca |
|---|---|---|---|---|
| Design Science Research e etapas | 4.1, 4.2 (Peffers; Pimentel et al.), l. 176–177, 195 | Sim: as etapas agora seguem as atividades de Peffers | — | resolvido |
| Estilo "apresentação de algo diferente" | 4.1, 3.4 (Wazlawick) | Sim | — | — |
| Triagem e análise crítica em três lentes | 4.6, l. 220–225, sem fonte de método | Não | Fonte de revisão crítica ou narrativa | [persiste, P8] |
| Leitura com LLM e decisão depois do parecer | 4.6 (l. 221); 7.1 (l. 583: "pode ter sido ancorada") | Não: o risco é nomeado, sem fonte | Fonte sobre ancoragem ou uso de LLM em triagem | [persiste, M9] |
| Regras e perguntas redigidas pelo Codex | 4.7, l. 228 | Não | Mesma fonte; o viés de vocabulário é declarado | [persiste] |
| RAG | 2.10 (Lewis; Ji) | Em parte | Ver problema 4 | [novo] |
| Recall@3, acerto@3, MRR, linha de base ao acaso | 4.7 (Craswell, 2009), l. 229 | Sim para o MRR; recall e acerto@3 definidos sem fonte, o que é aceitável | — | resolvido (G11) |
| Vector Store e file_search da OpenAI | 6.5, l. 568, sem fonte | Não | Documentação oficial com data de acesso | [persiste] |
| Supervisor e especialistas (LangGraph) | 5.5, l. 344, sem fonte | Não | Ver prompt 2, problema 2 | [persiste] |
| Modelo juiz e seus vieses | 5.7.3 (Zheng et al., 2023), l. 447 | Sim | Fundamentação fica no cap. 5, não no 2 | resolvido |
| gemini-decision-1 (barreira por probabilidade) | 5.7.3, Quadro 11, sem fonte | Não | Documentação do provedor | [novo, baixa] |
| Motor de sugestão em camadas | 5.3, Quadros 21 e 47 | Em parte | Limiar "abaixo de 60% em duas atividades" (l. 286) sem fonte nem declaração de escolha | [persiste] |
| Questionário BrainHex autoral, ipsatividade | 5.3, l. 276 (Baron, 1996) | Em parte | A ipsatividade está nomeada; falta fonte de construção e adaptação de instrumento (entrevistas cognitivas, validação) | [parcial, G10] |
| Limiares da telemetria e da análise (15 s, 10 s, 750 ms, 120 e 400 ppm, lote de 1 min, 50% no supervisor) | 5.5, 5.6 (l. 344, 352, 388–389, 405, 407) | Não | Dizer que são escolha de projeto ou citar fonte | [persiste] |
| Estimativa de domínio (+0,08, −0,07, 0,45, 0,72) | 2.9 (Corbett e Anderson) e Quadro 9 (l. 354) | Em parte | A 2.9 diz "regra de pesos fixos, sem estimar os parâmetros"; o Quadro 9 não diz que os valores são escolha | [parcial] |
| Recorrência (3 dos 5 últimos) | 5.5, l. 347 e 360 | Não | Justificativa | [persiste] |
| YuNet e FER+ | Barsoum; Wu, Peng e Yu; limite em Barrett (l. 132) | Sim | — | resolvido |
| Regressão logística de evasão (OULAD) | Kuzilek (só o conjunto), l. 361 | Em parte | AUC definida e validação descrita (resolvido G7); falta fonte do método | [parcial] |
| M2 (gradient boosting, EdNet) | Choi (só o conjunto), l. 362 | Em parte | AUC e erro de calibração definidos (resolvido G7); falta fonte do método e do erro de calibração esperado | [parcial] |
| Elo (K = 32 e 40; rating 1000) e percentual do líder só com 8+ | Quadro 16, l. 473 e 475, sem fonte | Não | Fonte do Elo; justificativa do mínimo de 8 | [persiste] |
| Ranking visível só no topo e na própria linha | 5.7.5, l. 480; base em 2.6 (Edisherashvili, l. 108) | A base existe, mas a 5.7.5 não a cita | Remissão à 2.6 | [novo, baixa] |
| Contraste WCAG | 5.7.2 (W3C, 2024), l. 445; RNF06 (l. 1399) | Não, por inconsistência | Ver problema 3 | [novo] |
| LGPD e ética | 5.8.2, 8.2.9 (Brasil) | Sim | — | — |
| Aprovação do professor e viés de automação | 2.11 (Goddard; Holstein); RF05 cita a 2.11 | Sim | — | — |
| Desenho do estudo em sala, SUS, validade de conteúdo | 8.2 (Eldridge; Raudenbush e Liu; Brooke; Lourenço et al.; Alexandre e Coluci) | Sim | — | — |

### Pontos positivos

- **Resolvido desde 05/12:** AUC e erro de calibração definidos (l. 361–362, G7); MRR com fonte e linha de
  base ao acaso (l. 229, G11); ipsatividade nomeada com fonte (l. 276, G10); vieses do juiz com fonte
  (l. 447); Barrett e Corbett no cap. 2; requisitos com coluna "Origem" que remete à 2.11, ao cap. 6 e à
  LGPD (Quadro 49), o que torna explícita a ponte entre fundamentação e implementação.
- O cap. 8.2 continua sendo o trecho mais bem fundamentado.

### Problemas encontrados

1. **A engenharia continua com menos base que a pedagogia** [persiste, P8-1]. Das 26 técnicas da tabela,
   as que ficam sem fonte são quase todas de Computação: orquestração (l. 344), Vector Store (l. 568),
   métodos de classificação (l. 361–362), Elo (l. 475), limiares (l. 352, 388).
2. **Limiares aparecem como fato do sistema, sem dizer que são escolha** [persiste, P8-2]. Ex.: "abaixo de
   120 é leitura lenta, acima de 400 é leitura por cima" (l. 352); "com acerto médio abaixo de 60% em duas
   atividades" (l. 286). O Quadro 21 liga o limiar de 60% a Pashler e Agarwal com a relação "Orientou"
   (l. 590), o que faz parecer que o número veio da fonte [conferir na fonte se Pashler ou Agarwal
   trazem algum limiar].
3. **WCAG: nível e ano divergem** [novo]. A 5.7.2 diz que a cor de destaque é ajustada até "pelo menos
   4,5:1", que é "AAA para texto grande e [...] AA para texto de tamanho normal" (l. 445), e que os demais
   critérios não foram verificados. O RNF06 afirma: "As cores dos perfis atingem o contraste do nível AAA
   da WCAG" e cita "WORLD WIDE WEB CONSORTIUM (2023)" (l. 1399); a referência é de 2024 (l. 955). O
   requisito promete mais do que a seção descreve, e a citação não casa com a lista.
4. **O RAG fundamentado não é o RAG implementado** [novo, média]. A 2.10 descreve o RAG de Lewis et al.:
   "um índice vetorial de documentos consultado por um recuperador neural" (l. 139). A 6.5 diz que "a
   OpenAI faz a extração, a segmentação, os embeddings e a busca" (l. 568). O texto não diz que o sistema
   usa um serviço gerenciado, cujos parâmetros de recuperação não controla, e que os resultados de Lewis
   (mais específico, mais factual) não se transferem automaticamente.
5. **A fundamentação nova ficou espalhada no cap. 4 e 5** [novo, baixa]. Craswell (4.7), Baron (5.3) e
   Zheng (5.7.3) entram só no ponto de uso. Isso é aceitável, mas o cap. 2 não os anuncia, e o leitor do
   referencial não sabe que o trabalho tem medida de recuperação, instrumento ipsativo e modelo juiz.

### Sugestões práticas de reescrita

1. **5.5, 5.6 e 5.7.5:** uma nota de rodapé por grupo de limiares: "Valores escolhidos no projeto, sem
   calibração; a fase 2 registra a distribuição observada para revê-los." Aplicar a l. 286, 344, 347, 352,
   354, 388–389, 407 e 473–475.
2. **Quadro 21, linha de Pashler (l. 590):** trocar a coluna de decisão para "cards no topo quando o aluno
   erra (o limiar de 60% em duas atividades é escolha de projeto)".
3. **RNF06 (l. 1399):** "O texto e os destaques dos perfis atingem contraste de 4,5:1, e o texto da tela de
   carregamento, 7:1 (seção 5.7.2)", e corrigir o ano para 2024.
4. **2.10, fim (l. 139) ou 6.5 (l. 568):** "No TrailUp, a recuperação é feita por um serviço gerenciado
   (OPENAI, 2026 [conferir]): a segmentação e o modelo de embeddings não são controlados pelo projeto, e
   os resultados de Lewis et al. (2020) não se transferem como número."
5. **4.6, 2º parágrafo (l. 221):** uma fonte de revisão crítica ou narrativa para as três lentes, e uma
   sobre ancoragem ou uso de LLM em triagem para a frase da 7.1 (l. 583) [conferir].
6. **Quadro 16 (l. 475):** fonte do sistema Elo e uma frase sobre o mínimo de 8 participantes.
7. **5.3 (l. 276), depois de "validação local":** uma fonte de adaptação transcultural ou de entrevistas
   cognitivas [conferir], já que o próprio código as declara pendentes.
8. **Abertura do cap. 2:** uma frase dizendo que as fontes de método e de medida (DSR, MRR, ipsatividade,
   juiz) estão nos caps. 4 e 5, junto do uso.

---

## 9. Referencial Teórico × Resultados e Discussão (cap. 7, linhas 579–623)

### Pontos positivos

- **Resolvido desde 05/12:**
  - 7.1 lê o resultado negativo como confirmação da literatura: "Esse resultado confirma o que Brown
    (2023) e Newton e Salvi (2020) relatam" (l. 584) (P9-2).
  - 7.1 tem linha de base ao acaso e diz que o recall "mede pouco" (l. 598) (P9-1, G11).
  - 7.2 abre com o critério: "Viabilidade técnica, aqui, é cumprir os requisitos do Quadro 49" (l. 600)
    (P9-6, G2).
  - Discordâncias IA × autora: a 7.1 descreve o padrão (l. 583) e a nota do Quadro 45 diz que a autora
    "manteve a decisão" e que "nenhuma regra do sistema se apoia neles" (l. 1316) [parcial, P9-5/G19: falta
    o porquê].
- A 7.5 retoma a 2.6 (Sailer e Homner, l. 616), a 2.8 (Cho, l. 620) e a 2.11 (Goddard, l. 622), e compara
  com o cap. 3 (Oliveira, Monterrat, Kestin, Lim, Bastani, Carvalho; l. 617) dizendo onde o TrailUp difere.
- A discussão vai além da descrição: aprovação por inércia lida como erro de comissão (l. 622); expressão
  lida como expressão (l. 620); limite do enquadramento integrativo (l. 623).
- O Quadro 21 separa a decisão que a literatura originou da que ela só confirmou (l. 585).

### Problemas encontrados

1. **Holstein et al. (2019) não volta na discussão da aprovação** [persiste, P9-3]. A 2.11 relata que
   professores pediram para "revisar e aprovar, caso a caso" (l. 142) e remete à 7.5. A 7.5 discute a
   aprovação só pelo risco (Goddard, l. 622) e não diz que o portão responde a esse pedido. O lado
   positivo da decisão fica sem a fonte que o sustenta.
2. **Conceitos do referencial que explicariam resultados e não são usados** [persiste, P9-3, e novo]:
   - Chrysafiadi e Virvou (2013), características estáticas e dinâmicas (l. 91), e Tondello et al. (2018),
     três traços em vez de sete tipos (l. 112): explicariam as "afinidades [...] próximas entre os perfis"
     e o vetor em sombra, que a 7.5 discute só pela construção do instrumento (l. 617) [persiste];
   - Ji et al. (2023) e a abstenção: a 7.1 conclui que "a recusa em responder [...] precisa ser feita pelo
     prompt" (l. 598) sem retomar a 2.10, que já diz que ter a fonte no pedido "não garante que a resposta
     seja fiel a ela" (l. 139) [persiste];
   - Bull (2020) e Pelánek (2017), modelos abertos do estudante (l. 93) [novo]: o aluno vê o perfil
     resultante e pode trocá-lo (5.7.1, 5.7.2), e o professor vê a diversidade de perfis (l. 285). É um
     modelo aberto, e a discussão não o reconhece;
   - Barrett et al. (2019) (l. 132) [novo]: a 7.5 diz que a expressão é "uma medida sem correspondência
     nessa literatura, e por isso a trata como expressão" (l. 620) e cita só Cho. A fonte que sustenta
     "expressão, e não estado" é Barrett, que não é citada ali;
   - VanLehn (2011), Kulik e Fletcher (2016) e Pane et al. (2017) (l. 88) [novo]: dão a ordem de grandeza
     do efeito de sistemas adaptativos (0,66 a 0,76 nos tutores; 0,07 a 0,09 na personalização em escala).
     Nem a 7.5 nem a limitação g ("só efeitos grandes seriam distinguíveis de zero", l. 633) os usam para
     dizer o que é plausível esperar.
3. **Autorregulação e feedback (2.3, 2.4) continuam fora da discussão** [persiste, P9-4]. A 7.1 os cita
   como origem de regras ("feedback sobre a tarefa, apoio à autorregulação", l. 584), mas a 7.5 não diz o
   que o sistema faz com eles nem o que fica sem resposta.
4. **Fonte de uma linha do Quadro 21 não casa com a decisão** [novo, média]. A linha de Bergdahl et al.
   (2024) diz que "os registros de uso têm capacidade limitada de informar o engajamento emocional" e liga
   a "A emoção estimada não reordena material" (l. 591). A emoção estimada vem da câmera (Quadro 9), não
   de registros de uso; a fonte que trata desse limite é Barrett et al. (2019).
5. **A regra de fronteira é discutida sem nenhuma fonte** [novo]. A 7.5 diz que ela "define onde o
   disparo acontece, mas o efeito sobre a disponibilidade ainda não foi medido" (l. 621). Não há
   referencial para comparar (ver prompt 2, problema 1), e a contribuição declarada como principal na 1.6
   é a única parte da discussão sem literatura.
6. **Discordâncias IA × autora sem o motivo da decisão** [parcial, P9-5/G19]. A 7.1 diz que três estudos
   aprovados "tinham as mesmas fragilidades que já haviam levado a autora a reprovar outros" (l. 583), e a
   nota do Quadro 45 só diz que a decisão foi mantida (l. 1316). O critério que justifica aprovar uns e
   reprovar outros com a mesma fragilidade não aparece, e isso pesa contra a consistência da análise
   crítica, que é a resposta à QP1.
7. **Erro de pontuação na limitação h** [novo, baixa]: "(seção 5.3),, de modo que" (l. 634).

### Pontos de melhoria

- Para cada resultado do cap. 7, uma frase que diga se confirma, complementa ou diverge da literatura do
  cap. 2, com a seção.
- Usar as fontes do cap. 2 que hoje só aparecem uma vez (Holstein, Chrysafiadi, Tondello, Bull, Barrett,
  Ji, VanLehn/Kulik/Pane) ou cortá-las do referencial.

### Sugestões práticas de reescrita

1. **7.5, parágrafo da aprovação (l. 622), no início:** "A aprovação responde ao que professores pediram
   no estudo de Holstein, McLaren e Aleven (2019): revisar e aprovar, caso a caso, o que o sistema faz
   (seção 2.11). Ela tem dois custos [...]".
2. **7.5, l. 617, depois de "(seção 8.1, item h)":** "Tondello et al. (2018) encontraram três traços, e não
   sete tipos, nas respostas ao BrainHex, o que também ajuda a explicar afinidades próximas; e o vetor
   observado em sombra é a característica dinâmica que Chrysafiadi e Virvou (2013) distinguem da estática."
3. **7.5, l. 620:** acrescentar "(BARRETT et al., 2019; seção 2.8)" depois de "e não como estado
   emocional".
4. **Quadro 21, l. 591:** trocar a fonte por "BARRETT et al., 2019" ou acrescentá-la, e manter Bergdahl
   só se a decisão for sobre a telemetria.
5. **7.1, l. 598, depois de "precisa ser feita pelo prompt":** "como prevê Ji et al. (2023): a fonte no
   pedido não garante resposta fiel a ela (seção 2.10)."
6. **7.5, novo parágrafo curto (ou na 8.1, item g):** "Nos tutores inteligentes, o efeito relatado fica
   entre 0,66 e 0,76 desvio-padrão (VANLEHN, 2011; KULIK; FLETCHER, 2016); na personalização adotada como
   modelo de escola, perto de 0,09 (PANE et al., 2017). Um piloto que só distingue efeitos grandes pode
   não ver um efeito do segundo tamanho."
7. **7.5, novo parágrafo:** o aluno vê o próprio perfil e pode trocá-lo, o que faz do perfil um modelo
   aberto no sentido de Bull (2020); o efeito disso não foi medido.
8. **7.5, uma frase:** o que o sistema faz com feedback e autorregulação (RD-05, RD-07, RD-08, RD-11) e o
   que fica para a fase 2.
9. **7.1, l. 583, ou nota do Quadro 45:** uma frase com o critério que manteve as três aprovações apesar
   das fragilidades apontadas, ou reabrir essas três decisões.
10. **8.1, item h (l. 634):** tirar a vírgula duplicada.

## 10. Materiais e Métodos × Resultados e Discussão

### Pontos positivos (inclui o que foi resolvido desde 05/12)

- **AUC e erro de calibração com método e definição [resolvido, G7].** Linhas 361 e 362.
- **"Entre 20% e 80%" saiu [resolvido, M4/G7, C21].** Não há mais ocorrência no texto.
- **Contagens por suíte, na mesma data, com os pulados e o motivo [resolvido, G8, C18].** Linha 601:
  API 4.749 + 1.632 pulados, console 2.629 + 1, app 1.930 + 1, microsserviço 553, e a segunda execução
  dos e2e. A conta fecha: 4.749 + 1.629 = 6.378.
- **Quadro 16 com a data e a origem em produção [resolvido, 10.5 do parecer]:** "conferido em 02/12/2026"
  (linha ~478).
- **Métricas da recuperação definidas no método antes do resultado (4.7 → 7.1), e linha de base usada na
  discussão (linha 598).**
- **Quadro 21 com data em cada relação** (linhas 588 a 594) e a origem na fonte (linha 596).
- **Nenhum experimento não executado traz resultado:** fase 1, fase 2 e H1 declarados como não feitos
  (linhas 604, 612, 852).

### Problemas encontrados

1. **P10-1 [novo] (Média) Resultado sem método e em conflito com outra afirmação.** "o que se observa na
   base atual" (linha 276) e "as afinidades do cadastro ficam próximas entre os perfis" (linhas 617 e 634)
   são uma observação de dado de usuários sem n, data nem medida, e a 8.1 f diz "nenhum dado de uso é
   relatado" (linha 632). As três passagens se remetem umas às outras (5.3 → 8.1 h; 7.5 → 8.1 h; 8.1 h →
   5.3), e nenhuma traz o dado.
2. **P10-2 [novo] (Média) A 7.2 não liga o resultado a cada requisito.** A linha 600 define viabilidade
   como "cumprir os requisitos do Quadro 49 [...] cada um conferido pela verificação indicada", mas a 7.2
   só relata totais de suíte. O leitor não sabe se os verificadores do RF04, RF05, RF08, RF10 e RF11, todos
   e2e e pulados na execução comum, rodaram e passaram na segunda execução, nem que o RNF02 tem o efeito "não
   medido" (linha 1395). Falta a ponte requisito → resultado que o próprio critério promete.
3. **P10-3 [novo] (Média) "Cada mudança foi verificada por testes automatizados antes de entrar no
   repositório" (linha 601) é mais do que o método sustenta.** A 4.4 diz que a integração contínua roda
   "quando ela está disponível" e ficou suspensa em dois períodos (linha 212); a própria 7.2 relata sete
   testes desatualizados que passaram despercebidos até 05/12; o Quadro 41 registra no nº 759 "18 testes de
   ponta a ponta já falhavam na suíte" (linha ~1113). O que o método permite dizer é "cada mudança entrou por
   pull request com a verificação registrada na descrição".
4. **P10-4 [novo] (Média) "Percurso completo" sem execução completa.** Linha 601: "O percurso completo
   está implementado: do salvamento do professor [...] à decisão adaptativa". Os testes verificam os elos
   separados; a geração com o modelo real não é testada (o Quadro 41 registra mais de uma vez "não havia
   chave do modelo na máquina"), e não se relata nenhuma execução do caminho inteiro, com registro. A
   conclusão repete ("cobre, de ponta a ponta", linha 867).
5. **P10-5 [persiste, 10.4 do parecer] (Média) Figuras de diagrama sem origem metodológica nem notação**
   (ver 3.4, item 1).
6. **P10-6 [novo] (Média) O protocolo é resultado ou proposta?** 7.4 "O protocolo como resultado" (linha
   611) diz que "a base do protocolo descrito na seção 8.2 está implementada". O método (4.2, linha 188)
   lista como etapa concluída a "definição do protocolo de avaliação em sala", mas o protocolo inteiro (perguntas,
   grupos, métricas, metas, Quadros 22 a 32) está na 8.2, sob "trabalhos futuros". Ou a definição é
   resultado (objetivo e, linha 72) e a 7.4 precisa dizer que o desenho da 8.2 é o entregável e só a
   aplicação é futura, ou ela é proposta e a etapa da linha 188 sai das concluídas.
7. **P10-7 [persiste, 10.1 do parecer] (Baixa) Coluna "Relação" do Quadro 21 sem procedimento.** A fonte
   diz "a partir da avaliação dos documentos e do histórico do repositório" (linha 596), mas o cap. 4 não diz
   como se decidiu entre "Orientou", "Consistente com" e "confirmou depois" (comparação de datas de commit
   com a data da leitura?).
8. **P10-8 [novo] (Baixa) Número ambíguo e dado vencido na 7.2.** "os 6.378 testes passaram" (linha 601)
   é só a API (4.749 + 1.629), e 3 seguem pulados; e o nº 1234 aparece como "ainda não incorporado ao
   repositório nesta data", mas foi mesclado em 05/12 às 23:55 (commit 0115b6a2), antes da versão de 06/12
   do texto.
9. **P10-9 [persiste em parte, G11] (Baixa) Mudança entre as duas medições sem motivo ligado ao
   resultado.** Linha 597: a falha foi a GS-30 (RD-08), e a regra reescrita foi a RD-09. O texto não diz por
   que a RD-09 foi reescrita nem por que a medição foi refeita, e o leitor lê a 2ª medição como tentativa de
   corrigir a falha.

### Sugestões práticas de reescrita

1. **7.2, depois da linha 601:** uma frase ou uma coluna nova no Quadro 49 ("Resultado em 05/12"):
   "Todos os verificadores do Quadro 49 passaram na segunda execução; o RNF02 foi verificado na regra, e o
   seu efeito sobre a disponibilidade não foi medido."
2. **7.2, linha 601:** trocar "Cada mudança foi verificada por testes automatizados antes de entrar no
   repositório" por "Cada mudança entrou por pull request, com a verificação registrada na descrição
   (Apêndice I)".
3. **7.2, linha 601:** "os 6.378 testes da API passaram, e 3 continuaram pulados"; e "corrigidos no pull
   request nº 1234, incorporado ao repositório em 5 de dezembro de 2026".
4. **7.2, "percurso completo":** ou citar um registro de execução do caminho inteiro (uma geração real
   aprovada e entregue, com data), ou trocar por "Cada elo do percurso está implementado e testado
   separadamente; a geração com o modelo real não entra nos testes".
5. **7.4, 1º parágrafo:** "O desenho do estudo, na seção 8.2, é um entregável deste trabalho (objetivo
   e); a aplicação é o trabalho futuro. A base desse desenho está implementada no banco [...]".
6. **5.3 (linha 276), 7.5 (linha 617) e 8.1 h (linha 634):** dar o dado com n e data, ou retirar a
   observação da base e manter só o argumento por construção.
7. **4.6 ou nota do Quadro 21:** uma frase sobre como a coluna "Relação" foi decidida.
8. **7.1, linha 597:** uma frase com o motivo da reescrita da RD-09 (C03, correção de fato) e a
   observação de que ela não tem relação com a falha da GS-30.

---

## 11. Materiais e Métodos × Considerações Finais

### Pontos positivos (inclui o que foi resolvido desde 05/12)

- **Extrapolação "a IA amplia" corrigida [resolvido, G9, C22]:** "a IA pode ampliar [...]; se isso
  acontece, e a que custo de revisão, é pergunta da fase 1" (linha 870).
- **Ressalva da regra de fronteira na conclusão [resolvido, G9, C23]:** "cujo efeito sobre a
  disponibilidade ainda não foi medido (seção 7.5)" (linha 867).
- **Limitações que faltavam entraram [resolvido, 11.3 do parecer, C25]:** papéis acumulados (q), regras e
  perguntas do mesmo agente (r), juiz do mesmo modelo (s), código sem revisão humana independente (t),
  modelos proprietários e repositórios privados (u), e2e fora da execução comum (v), linhas 643 a 648.
- **Escores ipsativos nomeados e ligados à limitação h [resolvido, G10, C19]** (linhas 276 e 634).
- **Separação entre o feito e o proposto** mantida no cap. 8 (linha 650) e no cap. 9 (linhas 868 e 869).
- **Trabalhos futuros específicos seguem as limitações** (linha 863: M2, validação do questionário, vetor
  observado, heurísticas, LTI).

### Problemas encontrados

1. **[novo] (Média) Conclusão que vai além do verificado:** "cobre, de ponta a ponta, o caminho do
   salvamento do professor à decisão adaptativa" (linha 867). O método verifica elos separados (P10-4).
2. **[novo] (Média) Limitação do método não registrada: o critério de "verificação" é o nome do arquivo
   de teste.** O Quadro 49 aceita um arquivo como prova do requisito sem dizer o que ele confere, e há ao
   menos um caso em que o teste confere menos que o requisito (RF04, 3.5 item 4). A 8.1 não diz que a
   aderência teste → requisito não foi revisada por outra pessoa.
3. **[persiste, 11.4 do parecer] (Baixa) Trabalhos futuros vagos:** "experimentos com maior número de
   turmas, comparação entre diferentes estratégias de apresentação" (linha 862) continuam sem objeto. Falta
   também a repetição da medição da recuperação (G11) entre os trabalhos futuros.
4. **[novo] (Baixa) "retenção" com três sentidos na mesma conclusão.** Linha 869: "com coorte registrada
   antes da coleta, linha de base travada e retenção da personalização [...]; faltam ainda o grupo e a
   retenção por aluno". A primeira é reter (esconder) a personalização da turma; a segunda é a retenção
   por aluno no protocolo; na linha 617, "medida de retenção depois do fim" é retenção de aprendizagem. O
   leitor não distingue.
5. **[persiste, resto da C09/G26] (Baixa) H2 sem H1 no texto.** O Quadro 22 tem "H1" (linha 675), mas a
   8.2.3 diz "A avaliação técnica da H2" (linha 700) e a 8.2.9, "O teste técnico da H2 foi adiado" (linha
   852).
6. **[novo] (Baixa) Vírgula dupla** em "ipsativos (seção 5.3),, de modo" (linha 634) e "parte delas,, e
   aguarda" (linha 866).
7. **[persiste, 12.1 do parecer] (Baixa) Migração do estudo não conferida em produção** (linha 613) não
   está na 8.1 nem no cap. 9.

### Sugestões práticas de reescrita

1. **Cap. 9, linha 867:** "O sistema está implantado em ambiente de produção, e cada elo do caminho, do
   salvamento do professor à decisão adaptativa, está implementado e testado".
2. **8.1, nova alínea w:** "a verificação de cada requisito é o teste indicado no Quadro 49; a
   correspondência entre o teste e o requisito foi decidida pela autora, sem revisão independente".
3. **8.3, linha 862:** "experimentos com mais turmas, para estimar a variação do efeito entre elas";
   "comparação entre a ordem sugerida pelo motor e uma ordem fixa"; acrescentar "a repetição da medição da
   recuperação e a comparação das respostas com e sem RAG (H1)".
4. **Cap. 9, linha 869:** trocar "retenção da personalização" por "trava da personalização nas turmas do
   estudo" (ou o termo da 8.2.6), e manter "retenção" só para a medida de aprendizagem.
5. **8.2.3 (linha 700) e 8.2.9 (linha 852):** "H2" → "H1".
6. **Linhas 634 e 866:** tirar a vírgula repetida.
7. **8.1 o (linha 641):** acrescentar "e a migração mais recente do estudo não foi conferida em produção
   (seção 7.4)".

---

## 12. Resultados e Discussão × Considerações Finais

### Pontos positivos (inclui o que foi resolvido desde 05/12)

- **Valorização coerente [resolvido em parte, G6 e 12.4 do parecer].** A 1.6 (linha 76) e o cap. 9
  (linha 867) dão o mesmo peso: a principal contribuição é de engenharia (QP2); a QP1 é "de evidência, e
  confirma no sistema o que a literatura já indicava" (linha 866), o mesmo tom da 7.1 (linha 584).
- **Limites da discussão retomados [resolvido em parte, 12.1 do parecer, C24]:** linha de base da
  recuperação (linha 866, "num corpus de 12 regras em que o acaso já recupera parte delas"), regra de
  fronteira (linha 867), grupo e retenção por aluno (linha 869), custo de revisão (linha 870).
- **"Formatos para todos" como decisão confirmada depois** (linha 866), igual ao Quadro 21 (linha 589).
- **Nada novo no cap. 9:** a frase sobre a IA ampliar o trabalho do professor foi convertida em pergunta
  (linha 870).
- **QP3 e QP4 com o mesmo limite da 7.3 e da 7.4** (linhas 868 e 869).

### Problemas encontrados

1. **[persiste, 12.2 do parecer, pendente com o orientador] (Baixa) O custo some na conclusão.** Ocupa
   um parágrafo da 7.5 (linha 618) e não aparece no cap. 9. Ou entra como limite operacional numa frase,
   ou sai da 7.5.
2. **[persiste em parte, 12.1 do parecer] (Média) Aprovação por inércia não retomada.** A 7.5 (linha 622)
   dá peso a ela ("Se a revisão virar um clique sem leitura, o portão continua existindo no banco, mas deixa
   de ser uma validação"), e a conclusão apresenta a aprovação como garantia ("essa regra está no banco,
   não apenas na interface", linha 867) e só menciona o "custo de revisão" (linha 870). O risco que a
   discussão nomeia, com Goddard, Roudsari e Wyatt (2012), não chega à conclusão.
3. **[novo] (Baixa) Limites da 7.2 não retomados.** "cobrem pouco o aparelho nativo e a operação
   contínua" e "esse é o principal risco operacional para o estudo em sala" (plano gratuito, linha 602) não
   aparecem no cap. 9, que diz só "verificada por testes, e não por uso em sala" (linha 867).
4. **[novo] (Baixa) A leitura da expressão facial (7.5, linha 620) e o limite do enquadramento
   integrativo (linha 623, "não pode afirmar que a integração funcione melhor do que as partes") não são
   retomados**, embora a conclusão diga que o trabalho "reuniu numa plataforma [...] componentes que a
   pesquisa [...] estuda separadamente" (linha 865). A frase da 7.5 é a ressalva natural dessa.
5. **[novo] (Média) Conclusão herda o P10-1 e o P10-4.** "afinidades próximas" sustenta parte da
   discussão (linha 617) sem dado, e "de ponta a ponta" vai à conclusão (linha 867) sem execução completa
   relatada.

### Sugestões práticas de reescrita

1. **Cap. 9, 3º parágrafo (linha 867), depois de "não apenas na interface":** "; ela garante que o
   professor decidiu, e não que leu, e o risco de aprovar sem ler (seção 7.5) só será medido com professores
   reais".
2. **Cap. 9, mesmo parágrafo, fim:** "Os testes cobrem pouco o aparelho nativo e a operação contínua, e a
   cota gratuita do modelo é o principal risco operacional para o estudo em sala (seção 7.2)."
3. **Cap. 9, 1º parágrafo (linha 865), depois de "estuda separadamente":** "sem comparar o conjunto com
   cada componente isolado (seção 7.5)".
4. **Custo:** decidir com o orientador; se ficar, uma frase no cap. 9 ("a projeção de custo da seção 7.5
   serve para comparar a geração por perfil com a geração por aluno, e não para orçar o sistema").
5. Resolver o P10-1 e o P10-4 nas seções de origem; a conclusão acompanha.

---

### Resumo por gravidade (prompts 3, 10 a 12)

| ID | Achado | Linha | Marca | Gravidade |
|---|---|---|---|---|
| 3.6 | Repositórios do sistema e de pesquisa privados: reprodução depende deles | 948, 950, 647 | [persiste, A6] | Alta (pendente) |
| P10-1 | "base atual" / afinidades próximas: dado de uso sem n, data nem medida, contra "nenhum dado de uso é relatado" | 276, 617, 632, 634 | [novo] | Média |
| 3.5-1 | 4.4 diz que as contagens da 7.2 vêm dos PRs; a 7.2 usa execução própria de 05/12 | 214, 601 | [novo] | Média |
| 3.5-2 | Três listas diferentes dos "cinco indicadores" | 211, 602, 639 | [novo] | Média |
| 3.1-1 | 4.1 promete "verificações no ambiente de produção (seção 7.2)", ausentes na 7.2 | 177 | [novo] | Média |
| P10-2 | 7.2 não liga o resultado a cada requisito do Quadro 49 | 600, 601 | [novo] | Média |
| P10-3 | "Cada mudança foi verificada por testes antes de entrar" contra CI suspensa e testes quebrados não detectados | 601, 212 | [novo] | Média |
| P10-4 | "Percurso completo" / "de ponta a ponta" sem execução completa nem modelo real nos testes | 601, 867 | [novo] | Média |
| P10-6 | Protocolo: resultado (objetivo e, 4.2, 7.4) ou proposta (8.2)? | 72, 188, 611, 649 | [novo] | Média |
| 3.2-1/2 | Embedding, segmentação, temperatura e prompts fora do método | 568, Quadro 11 | [persiste] | Média |
| 3.4-1 | Figuras de diagrama sem artefato de origem nem notação | 242 a 514 | [persiste, 10.4] | Média |
| 3.4-2 | Requisitos ditos derivados da pesquisa de 2025, só o RF01 a cita | 236, 1378, Quadro 49 | [novo] | Média |
| 12-2 | Aprovação por inércia não chega à conclusão | 622, 867 | [persiste em parte] | Média |
| 11-2 | Aderência teste → requisito sem revisão (RF04 testa um stub) | 1384 | [novo] | Média |
| demais | M2 "na validação"; API sem lock; 6.378 ambíguo; nº 1234 já mesclado; H2/H1; ",,"; "retenção" em três sentidos; custo fora do cap. 9; trabalhos futuros vagos | 362, 237, 601, 700, 852, 634, 866, 869, 618, 862 | misto | Baixa |

## 13. Referências e citações (NBR 6023 e NBR 10520)

Base: `abnt-citacao.md` (NBR 10520:2023) e `abnt-referencias.md` (NBR 6023:2018/2025) da skill. O que esses arquivos não cobrem está marcado [conferir na norma/manual da Ulbra]. Linhas = linhas de `monografia.md` (versão de 06/12/2026; Referências nas linhas 872–958).

**Como foi conferido.** Por script: extração de todas as chamadas autor-data (dentro e fora de parênteses, *et al.*, múltiplas com ";", apud, com página), extração das 87 entradas, cruzamento sobrenome + ano nos dois sentidos, ordem alfabética item a item (com o nome normalizado, sem acento e sem apóstrofo), e checagem por entrada de destaque, DOI/URL, acesso, local, prenome e número de artigo. Depois, leitura manual de cada achado.

**Contagens.** 87 referências (eram 73 em 05/12). Cerca de 293 chamadas no corpo e nos apêndices, 69 delas a TRAILUP (2026a), que eram 56. Todas as 87 referências são chamadas ao menos uma vez. Há 28 chamadas a obras que não estão na lista: 26 no Quadro 45, mais as linhas 1190 e 1399. Nenhuma citação direta de literatura.

### Pontos positivos

- **Toda referência é citada.** As 87 entradas têm ao menos uma chamada, com o mesmo ano. Pashler et al. (2007) e Cheng et al. (2026), antes só no apêndice, aparecem também no Quadro 21 (linhas 590 e 592).
- **Ordem alfabética certa nas 87.** Isso inclui os desempates: BROWN, Stephen antes de BROWN, Tim; MONTERRAT et al. antes de MONTERRAT; LAVOUÉ; GEORGE; RODRIGUES, Elias antes de RODRIGUES, Luiz; WU, Rong antes de WU, Wei. O mesmo autor segue em ordem cronológica, com letra no mesmo ano (EEF 2018 → 2025; GOOGLE 2026a/b; TRAILUP 2026a/b/c).
- **Resolvidos desde 05/12:**
  - os sinais `< >` saíram das URLs de EEF 2025, Fortim et al. e Pashler et al. [resolvido];
  - LEWIS et al. (2020) ganhou "Disponível em" e "Acesso em" (linha 918) [resolvido];
  - a fonte do Quadro 45 (linha 1316) agora declara os oito documentos "Só citação" que o texto não cita [resolvido em parte: o problema ficou declarado, mas não foi corrigido];
  - a literatura de Computação para a engenharia foi ampliada: Lewis, Ji, Zheng, Carvalho, Pankiewicz, Holstein e Craswell [resolvido em parte];
  - o destaque do título agora pode ser conferido na extração, e 83 das 87 referências estão em negrito.
- **Regra de autoria coerente.**
  - No texto, 2 ou 3 autores aparecem por nome, com ";" dentro dos parênteses e "e" fora, e 4 ou mais com *et al.*
  - Na lista, todos os autores aparecem por extenso, inclusive os 13 de Zheng et al.
- **Grafia de nomes compostos e particulares certa:** KHALIDI IDRISSI, FEITOSA MORAES, NASCIMENTO JUNIOR, ZAPATA-RIVERA, McLAREN, O’DONOVAN.
- **Apud usado uma vez só e na forma certa:** (POLIT; BECK, 2006 apud ALEXANDRE; COLUCI, 2011), linha 683, com só a fonte consultada na lista.
- **Citações diretas.** Não há citação literal de literatura, então nada exige página obrigatória nem recuo de 4 cm. As aspas do texto marcam termos do próprio sistema ("hipótese sem evidência", linha 589; "pull request nº N", linha 1104; a consulta-exemplo, linha 1263). Nas paráfrases em que a página ajuda, ela foi dada: WWC, 2022, p. 15-16, 27, 30, 40, 53; Raudenbush e Liu, 2000, p. 199 e 210; Barab e Squire, 2004, p. 10; Shute e Zapata-Rivera, 2012, p. 8-9.
- **Formatos certos em todas as entradas:** DOI no formato https://doi.org/ e "Acesso em" com mês abreviado ("8 nov. 2026", "5 dez. 2026").
- **Leituras parciais e preprints declarados no texto:** "consultados pelo resumo" (linha 141), "Desse artigo foi lido apenas o resumo" (linha 155) e "(preprint)" (linha 592).

### Problemas encontrados

#### A. Consistência entre citação e referência

1. **Chamadas sem referência no Quadro 45** [persiste, agora medido: 26, não 17]. As linhas 1268–1314 identificam os documentos no formato de chamada autor-data, mas estes não têm entrada nas Referências:
   - aprovados: DAT-07 Nacke, Bateman e Mandryk (2011); DAT-10 de la Fuente et al. (2020); DAT-11 Morris et al. (2003); DAT-12 Kritikou e Giovazolias (2022); DAT-13 Gyedu et al. (2026); DAT-15 Mayrhofer et al. (2026); DAT-16 Priestley et al. (2026); DAT-17 Barata et al. (2014, IJGBL); DAT-18 EEF (2024); DAT-20 EEF (2025, Evidence to Decision); DAT-22 Horner e Doeller (2017); DAT-24 EEF (2021, Improving Literacy); DAT-30 Davies e Henderson (2020); DAT-46 Hamilton et al. (2009);
   - reprovados: DAT-02 Galino Buen et al. (2026); DAT-08 Grosu (2022); DAT-26 van Kessel et al. (2025); DAT-27 Shi e Li (2026); DAT-28 Verdugo e Martínez-Líbano (2026); DAT-31 Bates (2011); DAT-38 Qi et al. (2025); DAT-39 Tan et al. (2021); DAT-42 Sobhaninia et al. (2026); DAT-43 Ghaty et al. (2026); DAT-44 CAST (2018); DAT-47 Hadi Mogavi et al. (2023).
2. **Qi et al. (2025) no Apêndice J, linha 1190** [novo]: "saída de Qi _et al._ (2025)" é uma chamada sem referência, pelo mesmo motivo do item 1.
3. **W3C com dois anos** [novo]. A linha 1399 (Apêndice M, RNF06) traz "WORLD WIDE WEB CONSORTIUM (2023)". A linha 445 e a referência (linha 955) trazem 2024.
4. **Rodrigues 2025 com duas formas de autoria** [novo].
   - A linha 1296 (DAT-29) traz "Rodrigues et al. (2025)".
   - A referência (linha 938) tem três autores, e a linha 96 os nomeia: "Rodrigues, Sousa e Nascimento Junior (2025)".
   - Com três autores, a chamada não usa *et al.*
5. **Barata et al. (2014): dois documentos, uma referência** [persiste]. DAT-17 (IJGBL, linha 1284) e DAT-25 (CHI PLAY, linha 1292) têm a mesma chamada, e só o CHI PLAY está na lista (linha 878). As chamadas do cap. 3 (linhas 150 e 166) ficam ambíguas para quem confere.
6. **EEF: mesmo autor e ano sem letra** [novo].
   - O Quadro 45 tem "EEF (2025)" duas vezes, em DAT-19 (linha 1286) e DAT-20 (linha 1287).
   - "EEF (2021)" (DAT-24) e COLLIN; QUIGLEY (2021) (DAT-34) são publicações da mesma fundação no mesmo ano.
7. **Sigla e nome por extenso para o mesmo autor** [novo]. O corpo e a lista usam EDUCATION ENDOWMENT FOUNDATION (linhas 54, 96, 100, 104, 589; entradas 904–905). O Quadro 45 usa "EEF" (linhas 1285–1302), e a lista não remete da sigla ao nome. [conferir no manual da Ulbra se a sigla é aceita na chamada quando a entrada é pelo nome]
8. **Destino "Só citação" sem citação** [persiste, agora declarado]. A linha 1316 admite que DAT-07, 11, 15, 16, 20, 22, 30 e 46 não são citados. Isso contradiz a definição do Quadro 20 (linha 561): "Fundamenta a monografia".
9. **Apóstrofo reto e curvo misturados** [novo, menor]:
   - nos nomes, "O'Donovan" reto na linha 1268, curvo nas linhas 149 e 165 e na referência 926;
   - nas referências, O'CONNELL (876) e SANT'ANNA e What's (941) estão retos, e O’Reilly (912), students’ (927) e O’DONOVAN (926) estão curvos.

#### B. Formatação das referências (NBR 6023)

10. **Título do periódico sem destaque em 4 entradas** [novo; em 05/12 não dava para conferir]. Nas 83 outras, o destaque é negrito. As quatro foram acrescentadas na rodada de 02/12, nas seções 2.10 e 2.11:
    - GODDARD; ROUDSARI; WYATT (909), *Journal of the American Medical Informatics Association*;
    - HOLSTEIN; McLAREN; ALEVEN (913), *Journal of Learning Analytics*;
    - JI et al. (914), *ACM Computing Surveys*;
    - PARASURAMAN; MANZEY (930), *Human Factors*.
11. **Destaque parcial em anais** [novo]. PANKIEWICZ; BAKER (929) traz "**Proceedings** [...]". As outras dez entradas de evento trazem "**Proceedings [...]**" ou "**Anais [...]**".
12. **Local do periódico sem padrão** [persiste].
    - Seis entradas trazem o local: ALEXANDRE (874, Rio de Janeiro), BROWN, Tim (889, Boston), JI (914, New York), LOURENÇO (920, Chía), MAWSON (921, Basel) e RODRIGUES, Elias (938, Petrolina).
    - As cerca de 44 outras usam [s. l.], inclusive periódicos com sede conhecida: BMJ, Frontiers, Educational Psychology Review, Scientific Reports, PNAS.
13. **Prenomes abreviados em parte da lista** [persiste]:
    - SCHULZ, K. F.; ALTMAN, D. G.; MOHER, D. (944);
    - FLETCHER, J. D. (916);
    - THOMAS, B., editor em BROOKE (887);
    - LAROCHELLE, H.; RANZATO, M.; HADSELL, R.; BALCAN, M. F.; LIN, H., editores em LEWIS (918).

    O resto da lista traz os prenomes por extenso.
14. **Número de artigo sem padrão** [novo].
    - Com "art.": 883, 896, 903, 915, 921, 927, 939, 956.
    - Sem "art.": 876 (e013537), 882 (e2422633122), 888 (1147498), 906 (i5239), 917 (170171), 920 (e2228), 925 (602451), 944 (c332).
    - Escolher um padrão. [conferir na norma/manual da Ulbra]
15. **Local da editora sem padrão em livros e anais** [novo].
    - Com o local: Springer (Boston/Cham), ACM (New York) e SBC em CARVALHO (893) e PIMENTEL (935), com Porto Alegre.
    - Com [S. l.]: Cambridge University Press (945), CRC Press (887), Curran Associates (918), SciTePress (946) e a SBC de FORTIM (908).
    - A mesma editora aparece com e sem local (SBC). [conferir: a NBR 6023 pede [S. l.] só quando o local não aparece no documento]
16. **As duas referências do NeurIPS seguem estruturas diferentes** [novo].
    - LEWIS (918): "In: editores (ed.). **Advances [...] 33**. [S. l.]: Curran Associates, 2020", sem o nome do evento.
    - ZHENG (958): "In: CONFERENCE ON NEURAL INFORMATION PROCESSING SYSTEMS, 37., 2023, New Orleans. **Advances [...] 36**. San Diego: NeurIPS Foundation".
17. **Evento sem local** [novo]. SIENEL (946): "14., 2021." sem cidade. PANKIEWICZ (929): "2024, [s. l.]". [conferir o local nos anais]
18. **Artigo de revista sem volume, número e páginas** [novo]. BROWN, Tim (889), Harvard Business Review, traz só "jun. 2008". [conferir: v. 86, n. 6, p. 84-92]
19. **Os dois preprints usam identificadores diferentes** [novo]. CHENG (895) usa "Disponível em: arxiv.org/abs/...". LIM (919) usa "DOI: 10.48550/arXiv...". O arXiv dá DOI aos dois. [conferir se 10.48550/arXiv.2604.03248 resolve]
20. **Ano e DOI de edições diferentes** [novo]. BROOKE (887) traz o ano de 1996 com DOI 10.1201/9781498710411-35, que é da reedição digital da CRC Press. [conferir: citar a edição de 1996 (London: Taylor & Francis) sem esse DOI, ou citar a reedição com o ano dela]
21. **Resolução 510 incompleta** [novo]. BRASIL (885) não traz a ementa nem a publicação no Diário Oficial da União. A LGPD (886) traz as duas. [conferir o modelo de ato normativo no manual da Ulbra]
22. **Paginação atípica e DOI** [novo, menor]. RODRIGUES, Elias (938) traz "p. A6 1-27" e não traz DOI. [conferir no artigo]
23. **Fontes que a banca não abre** [persiste].
    - TRAILUP (2026a), repositório privado, tem 69 chamadas (eram 56). A versão citada é a de 25 nov. 2026 (948), mas a linha 1104 diz que três pull requests foram compilados em 26 nov. 2026.
    - TRAILUP (2026c), também privado (950), não traz a versão.
    - FEITOSA MORAES et al. (2025), documento interno (907), é chamado nas linhas 49, 197, 209 e 1218.
    - Atenuante: os Quadros 41 e 45–48 transcrevem parte do que estava só no repositório.

#### C. Citações no texto (NBR 10520)

24. ***Et al.* sem padrão de destaque** [novo]. A expressão aparece em itálico 46 vezes (linhas 49, 96, 107, 129, 145–169, 351, 588–594, 740, 1190, 1200…) e em redondo 63 vezes (linhas 54, 88, 132, 138, 139, 173, 195, 447, 617, 620, 654, 698, 706, 712, 742, 757, 765, 766, 774, 1163, 1209, 1218 e todo o Quadro 45). A linha 54 mistura as duas formas. A regra da skill pede itálico.
25. **Apud sem itálico** [novo], na linha 683. A mesma regra pede itálico.
26. **Caixa alta fora de parênteses** [novo, menor]. No Apêndice M, as linhas 1396, "GOOGLE (2026a)", e 1399, "WORLD WIDE WEB CONSORTIUM (2023)", trazem caixa alta fora dos parênteses. O resto do texto segue caixa alta dentro e caixa normal fora. As chamadas sem parênteses em caixa alta na coluna "Fonte" do Quadro 21 (linhas 588–594) são aceitáveis como indicação de fonte. [conferir no manual da Ulbra qual versão da NBR 10520 vale para a caixa]
27. **Ordem dentro de citação múltipla** [novo]. A linha 617 traz "(KESTIN et al., 2025; LIM et al., 2025; BASTANI et al., 2025)", fora da ordem alfabética, que as outras citações múltiplas seguem (linhas 49, 54, 76, 176, 351, 366).
28. **Citações longas.** Nenhuma candidata. Não há citação direta de literatura com mais de 3 linhas, e a consulta-exemplo da linha 1263, com 30 palavras, é texto da autora. Não é preciso conferir recuo no Word.

### Pontos de melhoria (qualidade da bibliografia)

- **Recência adequada.**
  - 37 das 87 entradas (43%) são de 2021–2026, 25 de 2016–2020, 13 de 2011–2015 e 12 de até 2010.
  - Os clássicos estão onde cabem: Corbett e Anderson (1995), Baron (1996), Brooke (1996), Raudenbush e Liu (2000), Barab e Squire (2004), Peffers et al. (2007).
- **Versões mais recentes** [novo]:
  - CONSORT 2010 (SCHULZ et al., 944) foi substituído pelo CONSORT 2025 (Hopewell et al., 2025) [conferir]. A extensão para piloto de Eldridge et al. (2016) continua vigente.
  - *Lean UX* (GOTHELF; SEIDEN, 2013) tem edições posteriores [conferir a 3. ed., 2021].
  - Wazlawick (2014, 2. ed.) também [conferir se há edição mais recente].
  - O Toolkit da EEF de 2018 é usado de propósito ("versão de 2018", linha 1302), e isso é justificável.
- **Preprints** [persiste, declarados]: Cheng et al. (2026) sustenta a regra RD-06 e o Quadro 21, e Lim et al. (2025) sustenta trechos dos caps. 3 e 7 (linhas 154, 167, 173 e 617).
- **Lidos só pelo resumo** [persiste]: Parasuraman e Manzey (2010) e Bastani et al. (2025), os dois declarados. Bastani volta a ser usado nas linhas 594, 617 e 712 sem a ressalva repetida.
- **Fontes não acadêmicas** proporcionais ao uso: termos e preços do Gemini (GOOGLE 2026a/b), HBR (Brown, 2008), W3C, CAST e WWC. Cada uma sustenta o que é dela: uma regra de uso, uma norma ou um procedimento.
- **Dependência de fonte privada** [persiste]: 69 chamadas a um repositório que a banca não abre. É a principal fragilidade de verificabilidade.

### Sugestões práticas de reescrita

1. **Quadro 45 (linhas 1267–1314) e linha 1190.** Tirar o formato de chamada da coluna "Documento": escrever "Grosu, 2022, Management & Marketing" sem parênteses no ano, ou mover a identificação completa para uma lista "Documentos analisados" no Apêndice L, separada das Referências. A outra saída é incluir os 26 na lista.
2. **Os oito "Só citação" não citados (fonte do Quadro 45, linha 1316).** Ou citá-los onde fundamentam algo, ou trocar o destino deles para "Não definido". Aí a nota da linha 1316 deixa de ser necessária.
3. **Linha 1296.** Trocar "Rodrigues et al. (2025)" por "Rodrigues, Sousa e Nascimento Junior (2025)".
4. **Linha 1399.** Trocar "(2023)" por "(2024)" e "WORLD WIDE WEB CONSORTIUM" por "World Wide Web Consortium", ou pôr a chamada entre parênteses. Fazer o mesmo com "GOOGLE (2026a)" na linha 1396.
5. **Barata 2014.** Se DAT-17 for mantido como chamada, criar 2014a e 2014b e incluir o artigo do IJGBL na lista. Se não, aplicar a sugestão 1.
6. **EEF.**
   - Usar o mesmo nome em todo o trabalho, ou declarar a sigla na primeira ocorrência: "Education Endowment Foundation (EEF, 2018)".
   - No Quadro 45, distinguir as duas EEF de 2025 com a e b, se ambas ficarem como chamada.
7. **Referências 909, 913, 914 e 930.** Pôr em negrito o título do periódico.
8. **Referência 929.** Trocar "**Proceedings** [...]" por "**Proceedings [...]**".
9. **Local.** Escolher um critério para periódicos, todos com local ou todos com [s. l.], e aplicá-lo às cerca de 50 entradas. Nos livros e anais, pôr o local da editora quando ele aparece no documento. A SBC fica sempre "Porto Alegre: SBC" (908).
10. **Prenomes.** Completar SCHULZ, ALTMAN e MOHER (Kenneth F., Douglas G., David), FLETCHER (J. Dexter) [conferir] e os editores de Brooke e Lewis. Onde não for possível, abreviar todos.
11. **Número de artigo.** Usar "art." em todas as 16 entradas, ou em nenhuma.
12. **NeurIPS (918 e 958).** Dar às duas a mesma estrutura: "In: CONFERENCE ON NEURAL INFORMATION PROCESSING SYSTEMS, 34., 2020, [local]. **Advances [...] 33**. [editora]".
13. **Referência 889.** Acrescentar volume, número e páginas.
14. **Referência 895.** Usar o DOI do arXiv, como em 919.
15. **Referências 887, 885 e 946.** Acertar o DOI ou o ano de Brooke, acrescentar à Resolução 510 a ementa e a publicação no DOU, e pôr o local do evento em Sienel.
16. ***Et al.* e apud.** No Word, localizar todas as 109 ocorrências de "et al." e a de "apud" e pôr em itálico, inclusive no Quadro 45.
17. **Linha 617.** Reordenar para (BASTANI et al., 2025; KESTIN et al., 2025; LIM et al., 2025).
18. **CONSORT.** Conferir se a citação de CONSORT 2010 (linhas 707 e 774) deve passar para o CONSORT 2025, ou declarar por que a versão de 2010 foi mantida.
19. **TRAILUP 2026a e 2026c.** Alinhar a versão citada (25 nov.) com a compilação de 26 nov. (linha 1104) e dar a versão do 2026c. Para a banca, considerar um arquivo do repositório com acesso por link na data da defesa.
20. **Apóstrofos.** Padronizar o apóstrofo curvo (’) em nomes e títulos (876, 941, linha 1268).

## 14. Auditoria geral

Consolida os prompts 0 a 13. A tabela traz só os itens de gravidade alta e média. Os de gravidade baixa estão nos
prompts de origem.

### Alta

| ID | Onde | Problema | Origem |
|---|---|---|---|
| H1 | Folha de aprovação, linhas 20–26 | Os dois avaliadores ainda estão como `[PLACEHOLDER]`. | F1 |
| H2 | Objetivo b (69) × 6.1 (535, 571) × Apêndice (985) × cap. 9 (866) | O objetivo promete "levar essas regras ao motor de sugestão". O motor usa outro catálogo, de seis regras, e as 12 regras derivadas vão só para o RAG. Do jeito que está, o objetivo b não foi cumprido como foi escrito. Ou o objetivo muda, ou o texto mostra onde as 12 regras entram no motor. | 1, 6 [novo] |
| H3 | 1.6 (76), 7.5 (621), cap. 9 (867) | A contribuição chamada de "principal", a regra de fronteira, não tem fundamentação nos caps. 2 e 3, e o efeito dela não foi medido. | 2, 4, 8 [novo] |
| H4 | 2.7 (111), 3.x (146) | A escolha do BrainHex em vez do Hexad se justifica só por "já ter sido aplicado em estudos". O Hexad continua sem a fonte original. | 2 [persiste] |
| H5 | Referências 948 e 950, limitação (647) | O repositório do sistema é privado e recebe 69 chamadas. A banca não consegue verificar nem reproduzir. | 3.6, 13 [persiste, A6] |

### Média

| ID | Onde | Problema | Origem |
|---|---|---|---|
| M1 | 7.2 (601), 8.1 v (648) | O PR nº 1234 aparece como "ainda não incorporado", mas entrou na main em 05/12 às 23:55. "Cada mudança foi verificada por testes antes de entrar" contradiz a CI suspensa (212) e os 7 testes desatualizados. | 6, 10 [novo] |
| M2 | 4.1 (177), 7.2 (600–601), 9 (867) | A 4.1 promete verificações em produção que a 7.2 não traz. A viabilidade é definida pelo Quadro 49, mas o resultado não é ligado requisito a requisito. "Percurso completo" e "de ponta a ponta" aparecem sem uma execução do caminho inteiro. | 3, 10 [novo] |
| M3 | Objetivos d e e (72), 4.2 (188), 7.4 (611), 8.2 (649) | Não fica claro se o protocolo e a fase 1 são resultado ou proposta. O produto dos dois objetivos está dentro de "Limitações e trabalhos futuros". | 5, 10 [novo] |
| M4 | 276, 617, 632, 634 | "Base atual" e "afinidades próximas" são dado de uso sem n, data nem medida, e a 8.1 f diz que "nenhum dado de uso é relatado". | 10 [novo] |
| M5 | 4.4 (214) × 7.2 (601); 211 × 602 × 639 | A origem das contagens de teste se contradiz. Os "cinco indicadores" aparecem em três listas diferentes. | 3 [novo] |
| M6 | QP3 (61), 7.3 (610) | "Preparado para ser validado" não tem critério, e a resposta é "a estrutura existe". | 1 [novo] |
| M7 | 64; 62, 612, 869 × 580, 862 | Na linha 64, uma só frase anuncia as duas fases e diz que nenhuma está no escopo. "Retenção" tem mais de um sentido no texto. | 1, 12 [novo] |
| M8 | 344, 361–362, 475, 568; 286, 347, 352, 388, 407 | LangGraph, os modelos de evasão, Elo e o Vector Store não têm fonte de método. Os limiares (60%, 3 de 5, 120/400 ppm, 15 s e 10 s) não são declarados como escolha de projeto, e o Quadro 21 atribui o de 60% a Pashler. | 8 [persiste] |
| M9 | 2.10 (139) × 6 (568); método (568) | O RAG é fundamentado em Lewis, que usa recuperador neural, mas o sistema usa o serviço gerenciado da OpenAI sem discutir a diferença. Embedding, segmentação, temperatura e prompts continuam fora do método. | 3, 8 [novo e persiste] |
| M10 | 7.x (583, 598, 617, 620, 622; 591) | Fontes do referencial não voltam à discussão: Holstein, Chrysafiadi, Tondello, Ji, Barrett, Bull, VanLehn, Kulik e Pane. No Quadro 21, a linha de Bergdahl sustenta uma decisão sobre emoção que é assunto de Barrett. | 9 [persiste e novo] |
| M11 | 2.4 (99); 155 × 712 | A fundamentação cita o próprio sistema. Bastani, lido só pelo resumo, sustenta a medida principal da fase 2. | 2, 13 [persiste] |
| M12 | 47–48, 75; 53, 89; 214, 618; 865 | A contextualização tem uma fonte só e nenhum dado brasileiro. "Mediação docente" não tem fundamentação. O custo e o fator de 81 vezes são resultados sem objetivo. A pergunta-problema não tem resposta direta no cap. 9. | 1, 7 [persiste] |
| M13 | 236, 1378, Quadro 49; RF04 (1384) | Os requisitos se dizem derivados da pesquisa de 2025, mas só o RF01 a cita. O teste do RF04 confere um stub. | 3, 11 [novo] |
| M14 | Figuras de diagrama (242–514) | As figuras não dizem de que artefato vêm nem qual notação usam. | 3 [persiste] |
| M15 | 622 × 867 | A aprovação por inércia, discutida na 7.5, não chega à conclusão. | 12 [persiste em parte] |
| M16 | Quadro 45 (1268–1314), 1190, 1399; 878; 904–905 | Há 28 chamadas sem referência (26 no Quadro 45, Qi e W3C 2023×2024). Barata 2014 tem dois documentos e uma só referência. EEF 2025 aparece sem a/b e com sigla e nome por extenso. | 13 |
| M17 | Lista de referências | Quatro periódicos sem negrito (909, 913, 914, 930). O local, os prenomes, o "art." e a estrutura das duas referências do NeurIPS não têm padrão. Brown 2008 está sem volume e páginas. | 13 [novo e persiste] |
| M18 | Texto inteiro | *Et al.* aparece em itálico 46 vezes e em redondo 63 vezes, e o apud não está em itálico. | 13 [novo] |
| M19 | Corpo | A fonte efetiva de 465 trechos precisa ser conferida no Docs. | F2 [novo] |

### Ordem sugerida para atacar

1. Antes da banca, porque o leitor vê na primeira página:
   - H1, os avaliadores;
   - F2 e M19, a fonte do corpo.
2. Contradições internas que a banca acha numa leitura cruzada. Cada uma se resolve com uma frase:
   - H2, o objetivo b;
   - M1, o PR nº 1234 e os testes;
   - M3, protocolo como resultado ou proposta;
   - M4, a base atual;
   - M5, a origem das contagens e os cinco indicadores.
3. Fundamentação, porque exige leitura e fonte nova:
   - H3, a regra de fronteira;
   - H4, BrainHex contra Hexad;
   - M8 a M11.
4. Normalização das referências, um trabalho mecânico:
   - M16 a M18.
5. H5, o repositório privado, depende de decisão da autora e do orientador. Uma saída seria publicar um arquivo do repositório com acesso por link na data da defesa.

## 15. Estado depois da rodada 13 (06/12, versão das 14:56 no Drive)

A rodada 13 entrou como alterações controladas no mesmo arquivo do Drive, em catorze partes (13a a 13n).
Elas foram subidas às 10:58, 11:17, 11:40, 12:00, 12:17, 12:36, 12:45, 13:07, 13:37, 13:52 e 14:12. Rejeitar todas as alterações
devolve o texto da versão das 10:15.

Com todas aceitas, o LibreOffice dá 165 páginas, e o Docs (prévia "Aceitar todas") dá 173, o mesmo da
rodada 12. Os capítulos 2 a 9, as Referências e os apêndices começam nas mesmas páginas de antes. O
capítulo 1 desceu uma página, por causa da lista de siglas. Depois da 13k, os 96 títulos do índice
foram medidos de novo no Docs e estão nas mesmas páginas da versão das 12:45, com 173 páginas no total.
Na versão das 14:12 a medida se repete, exceto a 2.4 e a 2.11, que subiram uma página com os cortes do
capítulo 2 e voltaram, no sumário, aos números de antes da 13j.

Até a versão das 12:17, o LibreOffice dava 165 páginas e o Docs dava 176. O LibreOffice absorvia os
acréscimos nas sobras de página, e o Docs não. A parte 13i devolveu essas três páginas. No Docs, os
capítulos 1, 3 e 4 terminavam numa página com 4, 6 e 9 linhas, e a 13i corta, em cada um deles, só o
que o texto já diz em outra parte:
- capítulo 1: três frases da 1.6 e da 1.7, e a frase da 1.8 que lista os apêndices;
- capítulo 3: três frases da 3.1 e da 3.3 que se repetem na 2.7, na 4.6 e na 7.5, e duas da 3.4;
- capítulo 4: quatro trechos da 4.6 e da 4.7 que repetem a 4.5 e o começo da 4.7, e um da 4.8.

A 13j acerta os números do sumário e das listas pela paginação do Docs:
- os títulos foram medidos um a um;
- as legendas usam a medição da rodada 12 mais o deslocamento do título da seção, e as ambíguas foram
  conferidas na tela.

Às 12:29 as sugestões do arquivo foram aceitas por acidente, durante a medição no Docs. A versão das
12:36 as trouxe de volta.

Às 14:23 a autora aceitou todas as sugestões no Docs, e essa versão passou a ser a base. As
sugestões resolvidas estouraram o limite de comentários do documento:
- desde então, um docx com marcas de revisão subido sobre ela não abre no Docs (tentativas das 14:29, 14:37 e
  14:39). A versão das 14:41 é a cópia exata da das 14:23;
- digitada no modo Sugestões, a sugestão não ganha cartão e o Docs a grava sem autor (versão das 14:46);
- por decisão da autora, a única correção que faltava entrou como edição direta, numa versão sem marcas
  (14:56): na linha da rodada 13 do Quadro 42, "19 referências" passa a "20" e entram as decisões das
  partes L a N (custo no capítulo 9, hiperparâmetros do M2, cinco palavras-chave e critério da coluna
  "Relação" do Quadro 21).

O Docs abre essa versão e dá 173 páginas.

Decisões da autora nesta rodada:
- o objetivo b foi reescrito;
- os avaliadores da banca ficam para depois;
- a comparação BrainHex × Hexad (Hallifax *et al.*, 2019) é desnecessária e saiu, com o Hexad;
- os repositórios citados passam a ser os públicos: `Geisbelly/TrailUp` (2026a, commit 6350d3c6) e
  `Geisbelly/core-trailup` (2026c, commit bcd542a7);
- os nove documentos "Só citação" do Quadro 45 passam a ser citados onde fundamentam algo, o DAT-17
  inclusive;
- a lista de abreviaturas e siglas entra, compensada por cortes de repetição.

| ID | Estado | O que foi feito ou o que falta |
|---|---|---|
| H1 | resolvido | Prof. Dr. Jackson Gomes de Souza (UFT) e Prof. M.e Fabiano Fagundes (Ulbra Palmas), informados pela autora em 06/12 (13k). |
| H2 | resolvido | O objetivo b separa as 12 regras do RAG, com recuperação medida, do catálogo de seis regras do motor. |
| H3 | resolvido em parte | A regra de fronteira ganhou fonte: degradação graciosa (SCOTT; KAZMAN, 2009) e RLS (POSTGRESQL GLOBAL DEVELOPMENT GROUP, 2026). O efeito continua sem medida e declarado como limitação. |
| H4 | resolvido | O Hexad saiu do texto, por decisão da autora. |
| H5 | resolvido | Os dois repositórios são públicos, e as referências trazem o endereço e o commit. |
| M1 | resolvido | O PR nº 1234 aparece como incorporado em 05/12, e os testes, como os da execução comum. |
| M2 | resolvido | A 7.2 define viabilidade técnica como cumprir os requisitos do Quadro 49, que traz a verificação de cada um, e diz quais têm ressalva (RF04, RF13, RNF02). |
| M3 | resolvido | O título da 7.4 é "A base do protocolo como resultado", e a 1.3 fala em duas fases complementares. |
| M4 | resolvido | A "base atual" saiu ou virou tendência, sem número. |
| M5 | resolvido | As contagens têm uma origem só, a execução de 5 de dezembro. |
| M6 | resolvido | A QP3 tem critério, na 1.3 c e na 7.3. |
| M7 | resolvido | As fases foram separadas e "retenção" foi qualificada. |
| M8 | resolvido | LangGraph, evasão, M2 e Elo têm fonte; os limiares são escolha de projeto declarada, inclusive o de 60% no Quadro 21; o Vector Store tem fonte de método (OPENAI, 2026a, 2026b). |
| M9 | resolvido | A 2.10 descreve o RAG de Lewis *et al.* (2020), e a 6.5 diz o que o serviço da OpenAI faz e o que não informa (modelo de embedding, temperatura, onde estão os prompts). |
| M10 | resolvido | A 7.5 retoma Chrysafiadi e Virvou, Tondello, Bull, VanLehn, Kulik e Fletcher, Pane, Barrett, Holstein e Ji. A linha de Bergdahl no Quadro 21 cita Barrett. |
| M11 | resolvido | A 2.4 não cita mais o próprio sistema como fundamento. Bastani foi lido inteiro (Europe PMC): com salvaguardas, a queda some sem ganho; a explicação é o uso do tutor como muleta. |
| M12 | resolvido | Dado brasileiro na 1.1 (Inep, Censo 2024, p. 77: 60% de desistência e 39% de conclusão da coorte de 2015). "Mediação docente" com fonte (OLIVEIRA; SILVA, 2022, p. 6-7). O objetivo c inclui o custo. |
| M13 | resolvido | A 4.9 separa as três origens dos requisitos (pesquisa de 2025, literatura e normas, decisões de projeto), e o Quadro 49 diz que o teste do RF04 confere só o disparo. |
| M14 | resolvido | As fontes das figuras de diagrama dizem o artefato de origem e a notação (por exemplo, diagrama de sequência da UML). |
| M15 | resolvido | A aprovação por inércia chegou ao cap. 9. |
| M16 | resolvido | Qi, W3C 2024, as 26 chamadas do Quadro 45 e as letras da EEF (2025a e 2025b). O DAT-17 é o artigo publicado no IJGBL (v. 4, n. 4, 2014, Crossref), não um manuscrito: virou Barata *et al.* (2014a), citado na 3.2 (35 estudantes, três tipos pelo comportamento, participação maior sem mudança significativa nas notas), e o CHI PLAY virou 2014b no texto, no Quadro 2 e no Quadro 45. |
| M17 | resolvido | Negrito, "art.", prenomes e registros conferidos no Crossref. Nacke 2011 entrou como capítulo do volume do ICEC 2011 (ANACLETO *et al.* (ed.), Berlin: Springer, como o Crossref registra). |
| M18 | resolvido | *Et al.* e *apud* em itálico. |
| M19 | resolvido no arquivo | A fonte padrão é Times New Roman. Vale conferir um parágrafo comum no Docs. |

O que entrou além da tabela:
- os nove documentos "Só citação" (DAT-07, 11, 15, 16, 17, 20, 22, 30 e 46) são citados, a partir do
  PDF da pasta "Aprovados finais";
- a lista de abreviaturas e siglas (32 siglas, uma página), entre a lista de quadros e o sumário. TCC
  e ANCOVA ficaram de fora porque o texto as explica onde aparecem, e com elas a lista passava de uma
  página;
- para compensar, oito cortes de repetição no capítulo 1 e seis no capítulo 3, cada um de algo que o
  próprio capítulo já diz, e a URL do arXiv que repetia o DOI em Cheng *et al.* (2026);
- o Quadro 41 foi conferido: os PRs nº 784, 1074, 1075, 1077 e 1102 estão contidos no commit citado
  (6350d3c6, 25 nov.); 26 nov. é só a data em que as descrições foram transcritas.

A parte 13k tratou os itens de gravidade baixa que não dependem da autora:
- 1.1: saiu "distribuído pela Google Play em teste fechado"; a pesquisa de UX remete aos "achados e
  limites" da 4.3; a Evidence Base é definida onde aparece pela primeira vez;
- 1.6 remete à 5.2 na regra de fronteira; 1.7 encurta a frase da fase 2 (proposta para o mestrado, não
  aplicada, seção 8.2) e tira "decisão da autora" do limite dos menores; 1.8 diz que a metodologia é
  Design Science Research;
- 2.6: "estudos e meta-análises indicam" virou "a meta-análise de Sailer e Homner (2020) indica";
- 4.9 passou a "Requisitos, materiais e ambiente" (título e sumário) e diz o sistema e o fuso da
  execução dos testes (macOS, horário de Brasília) e que a API não tem arquivo de bloqueio;
- 5.7.5 remete à 2.6;
- M2: o AUC 0,753 e o ECE 0,002 são do conjunto de **teste**, e não da validação (core-trailup,
  `docs/m2_knowledge_tracing/RELATORIO_M2.md`, §3: bootstrap sobre o conjunto de teste);
- 7.4: a frase da migração por plataforma ficou direta ("entrou no repositório antes de ser aplicada em
  produção");
- 8.2.3 e 8.2.9: "H2" virou "RAG" (a sigla não era definida em lugar nenhum);
- 8.3: entrou a repetição da medida de recuperação com um corpus maior que as 12 regras;
- 9: "Quanto à QP2 está" virou "Na QP2 está"; a recuperação tem o número (revocação 0,87 contra 0,25 do
  acaso); a QP4 usa as quatro propriedades da 7.4 (janela travada, intenção de tratar, supressão de
  células pequenas, marcos) e diz o que é a retenção da personalização por aluno;
- F3: os três parágrafos em Cardo (o da regra de fronteira e os das duas cadeias de decisão, com setas) voltaram à fonte do estilo; F5: as
  legendas das Figuras 5, 7, 8 e 16 ficaram sem recuo, como as outras. F4 (telemetry) e F6 (pontilhado
  do sumário) já estavam resolvidos.

A parte 13l aplicou o que a autora decidiu em 06/12:
- custo no capítulo 9: uma frase, cerca de R$ 507 por mês para uma turma de 40 alunos, como estimativa
  sujeita ao dólar e aos preços e cotas dos provedores;
- 1.3: o parágrafo longo foi dividido e enxugado (o "Mesmo ela", sem referente, saiu);
- conceitos usados uma vez só: Abyaa *et al.* (2019) e Carpenter, Pan e Butler (2022) saíram do texto e
  das referências; Pekrun *et al.* (2011) e Wu e Yu (2022) voltam na 7.5, junto da emoção estimada (as
  oito expressões do classificador estão em `api/app/services/emotion_vision.py`);
- hiperparâmetros do M2 numa frase, lidos dos modelos em uso (`get_params` dos `.pkl` da v3) e do script
  de treino do core-trailup (`15_treina_v3.py`);
- 4.9: as tecnologias foram escolhidas pelo prazo e pela produtividade, aproveitando as disciplinas do
  curso e serviços prontos;
- `gemini-decision-1` com fonte: a página do modelo no Google AI Studio (GOOGLE, 2026c);
- cinco palavras-chave, as do título;
- a lista do Design Thinking ficou como está, porque os artefatos estão no Apêndice K.

Com a 13l, o Docs foi a 175 páginas: o fim dos capítulos 4 e 7 vazava duas linhas. A 13m devolveu as duas
páginas cortando repetição: na 4.3, duas frases que repetem a 4.1 e o parágrafo anterior; na 7.5, o
resumo da 2.6, a definição do erro de comissão (remete à 2.11) e quatro trechos de transição.

A 13n aplicou o Quadro 21 com as respostas da autora, colhidas numa página com a definição de cada
relação e as datas do histórico de PRs:
- a frase antes do quadro diz como a relação foi decidida, pela data da leitura e da decisão (a coluna
  tem três valores, e a frase falava em dois casos);
- emoção: continua "Consistente com"; a célula diz que ela não reordena, mas entra com tempo, acerto e
  toques na análise do estado do aluno;
- tutor de IA (Bastani *et al.*, 2025): "Orientou". A autora leu o estudo antes da decisão de 07/11 (PR
  nº 1059); 10/11 é só a data da busca da seção 3.3, e sai da célula;
- estilos de aprendizagem: aprofundar a estratégia de apresentação do conteúdo por perfil entrou como
  trabalho futuro na 8.3;
- para compensar, saiu da 7.1 a frase que repetia que o recall alto mede pouco.

Ficaram como estão:
- CONSORT: o texto continua citando o de 2010, por decisão da autora;
- o que já estava resolvido: RF04 (M13), data da medição, 6.378 testes, PR nº 1234 e a vírgula dupla.

## 16. Rodada 14 (06/12, versão das 16:14 no Drive)

A pedido da autora, o detalhe do protocolo do estudo em sala saiu do capítulo 8 para o novo
**Apêndice N – Protocolo do estudo em sala proposto**: o desenho (antiga 8.2.3, com o Quadro dos
grupos), as métricas, metas e análise (antiga 8.2.5), os componentes medidos e os pré-requisitos
(antiga 8.2.6) e as limitações do estudo (antiga 8.2.8). Nada foi cortado nessa mudança.

- No capítulo 8, a 8.2.3 passou a "Desenho, medidas e análise", com um resumo que remete ao
  Apêndice N; Cenários virou 8.2.5 e Condições, ética e cronograma virou 8.2.6. As remissões
  foram ajustadas no texto inteiro, inclusive nos Apêndices E e G.
- Os quadros foram renumerados pela posição (os nove do protocolo passam a 42–50); quem cita um
  quadro do Apêndice N fora dele leva "Apêndice N" junto. A linha histórica do Quadro 33 (antigo 42)
  não foi renumerada.
- Um Apêndice O com detalhes dos capítulos 4 e 5 chegou a ser montado, mas custava 2 páginas a mais no
  Docs (175) e foi desfeito por decisão da autora.
- Para compensar o tamanho, a autora aprovou 11 cortes de repetição nos capítulos 4 e 8 (4.1, 4.3, 4.4,
  4.5, 4.6, 8.2, 8.2.1, 8.2.2 e 8.3) e a retirada de 5 parágrafos vazios.
- Sumário, lista de quadros e lista de figuras com as páginas medidas no Docs; nova linha no Quadro de
  uso de IA (rodada 14).

Tamanho: 165 páginas no LibreOffice e 173 no Docs, iguais à versão anterior. Subida como edição direta,
sem marcas de revisão (o documento está no limite de comentários).

## 17. Conferência das normas (06/12, versão das 16:30 no Drive)

Conferida a versão da rodada 14 contra a NBR 14724, a 10520, a 6023, a 6027 e a 6028. Estava em
ordem:

- **Citações e referências:** as 105 referências são citadas no texto, e toda citação tem a sua
  referência (o apud de Polit e Beck leva só Alexandre e Coluci à lista).
- **Remissões:** todas as que apontam para seção, capítulo ou apêndice (A a N) levam a um lugar que
  existe.
- **Quadros e figuras:** os quadros 1–50 e as figuras 1–20 estão em sequência, com legenda acima e
  Fonte abaixo.
- **Títulos:** os 94 estão no nível certo e numerados em sequência, todos aparecem no sumário, e cada
  capítulo e apêndice começa em página nova.
- **Página:** A4, com margens de 3 e 2 cm, corpo 12 e espaçamento 1,5.
- **Resumo e Abstract:** 480 e 462 palavras, com as palavras-chave separadas por ponto e vírgula.

Correções aplicadas como edição direta, com o acordo da autora:

- **Quadro 13 – Eventos registrados pela telemetria:** ainda não era citado no texto. Em 5.6, a frase
  que remete ao Quadro 12 passou a remeter também ao 13.
- **Referências:** O'DONOVAN foi para antes de OPENAI. A ordem alfabética ignora o apóstrofo.
- **Fonte:** três parágrafos dos capítulos 5 e 6 estavam em Cardo e passaram para a fonte do resto do
  texto.
- **Sumário:** remedido no Docs, 1.5 passou para a página 20 e 8.3 para a 106.

Tamanho: 165 páginas no LibreOffice e 173 no Docs, iguais à versão anterior.

## 18. Quadros, 2.9 e Resumo (06/12, noite)

A pedido da autora, três ajustes de clareza:

- **Quadro 1 (Perfis BrainHex):** ganhou a coluna "O que motiva o perfil", e a legenda passou a
  "Perfis BrainHex: motivação, uso possível no TrailUp e o que não pode ser inferido". A frase da 2.7
  que listava as motivações ficou só com os nomes traduzidos e remete ao quadro. Ela diz também que
  cada arquétipo nomeia o que dá prazer ao jogador, e não um modo de aprender.
- **Outros quadros:** o Quadro 28 (registro da decisão adaptativa) ganhou a coluna "O que registra",
  e o texto avisa que os nomes dos campos ficam em inglês. No Quadro 38, `engajamento_comportamental`
  ganhou a tradução entre parênteses.
- **2.9 (rastreamento do conhecimento):** não ficava claro o que eram os "pesos fixos". Agora o texto
  diz quais são os quatro parâmetros do modelo de Corbett e Anderson (1995), estimados a partir dos dados.
  Diz também o que o TrailUp faz de fato: parte do domínio já estimado para o tópico, soma 0,08 a cada
  acerto e tira 0,07 a cada erro. Esses valores foram fixados no projeto, não estimados. O cálculo
  ignora chute e descuido e estima o domínio por tópico, e não por habilidade.
- **Resumo e Abstract:** cada um cabe numa página, com cerca de 380 e 360 palavras. Saíram a menção
  à SUS e a frase "as estruturas das duas fases já estão implementadas". A aprovação do professor
  aparece como garantida pelo banco, e a arquitetura cabe num parêntese.

## 19. Afirmações sem explicação (06/12, versões das 20:15 e das 20:22 no Drive)

A autora pediu que a monografia inteira fosse revisada atrás de "declarações sem significado ou
explicação, como o d", de significados que faltavam e de traduções. Foram cerca de 230 ajustes
pontuais, quase todos um parêntese ou uma oração curta junto do termo, na primeira vez em que ele aparece:

- **Números estatísticos com o que significam:**
  - d = 0,54 é "pouco mais de meio desvio-padrão". O 0,76 de VanLehn é a média com o tutor 0,76
    desvio-padrão acima da média sem ele. O 0,7 dos tutores quer dizer que o aluno mediano passaria
    a superar cerca de três quartos dos colegas sem tutor.
  - Em r = 0,22, o r vai de −1 a 1, e 0 é nenhuma relação. O p = 0,043 fica abaixo de 0,05, e o
    p = 0,031 também. "Estatisticamente significativo" ganhou explicação.
  - Heterogeneidade de 98,84%, poder de 80%, nível de 5%, intervalo de confiança, intervalo de
    Wilson e n efetivo de Kish também ganharam explicação.
  - Recall, acerto@3 e MRR da 7.1 aparecem com o que cada valor quer dizer (por exemplo, 29 das 30
    perguntas).
  - AUC e erro de calibração aparecem com a escala. "Só efeitos grandes" agora diz o tamanho: de
    0,35 a 0,66 desvio-padrão. A correlação de 0,60 do Apêndice E ganhou explicação, e o "n mínimo"
    do Apêndice N virou "número mínimo de alunos".
- **Termos em inglês e jargão:** foram traduzidos ou explicados RLS, gatilho, worker, deck, prompt, TTS,
  grounding, cache, source_hash, pull request, integração contínua, migrações, gradient boosting,
  EdNet, OULAD, Hexad, Design Thinking, Lean UX, metacognição, prática espaçada, complacência com a
  automação, "em sombra", preprint, ensaio cruzado e intenção de tratar, entre outros.
- **Regras do sistema que eram citadas sem conteúdo:**
  - "perfis representativos": os dois de maior afinidade e qualquer outro com 20 ou mais;
  - os pesos que convertem os eixos do questionário em perfis: eixo principal com peso 1 e
    secundários de 0,15 a 0,35;
  - os valores do estágio de atenção: parte de 0,5, a leitura fluida soma 0,18, a ociosidade tira até
    0,18 e alternar entre quatro ou mais itens tira 0,08;
  - o significado de RF04, RF13 e RNF02 onde aparecem fora do Apêndice M.

Os acréscimos levaram o documento de 162 para 167 páginas no LibreOffice. Para voltar ao limite, foram
cortadas repetições e frases enxutas no fim dos capítulos 2, 3, 7 e 8 e no Apêndice H, onde uma ou
duas linhas abriam página nova. Nada de conteúdo saiu: dados, números e fontes ficaram. Os principais
cortes:

- **7.2:** a segunda execução dos testes ficou numa frase só.
- **7.1:** a nova medição de 13/11 ficou mais curta.
- **8.1, item v:** saiu a repetição do número e da data do PR nº 1234, que continuam na 7.2.
- **Quadro 2:** três células da coluna População foram encurtadas (o detalhe está no texto da 3.1).
- **Quadro 1 e Quadro 31:** as células acrescentadas ficaram mais curtas.
- **3.4:** "a lacuna não é de tipologia" foi juntada à frase final.

Ficaram sem explicação, porque o texto não traz o dado e a explicação teria de ser inventada:
"desenhada e revista", "evidência de domínio", "conjuntos sensíveis", "Metas, Mistério e Squad",
"chamadas curtas" (na projeção de custo), "adaptador de visão local" e "transferem a forma"
[conferir com a autora].

Também foram corrigidas duas pontuações na explicação da AUC da 5.5: uma vírgula solta antes da
citação do OULAD e a frase "0,5 corresponde ao acaso, e 1, a separar todos os casos".

Tamanho: 163 páginas no LibreOffice, uma a mais que antes das duas rodadas, dentro do limite de 165.
Não foi medido no Docs. Sumário e listas foram conferidos, sem número de página fora do lugar. A versão
foi subida como edição direta. A versão das 20:15 está marcada no Drive como "Manter indefinidamente".

## 20. Gemini, Codex e acerto@3 (06/12, versão das 20:51 no Drive)

Feito sobre a versão que a autora subiu às 20:45. Ela tinha sido salva pelo Docs, e os três parágrafos
em Cardo voltaram à fonte do estilo.

- **4.6:** a autora reescreveu a frase da leitura pelas três lentes. Ela agora cita os dois modelos usados
  (Claude, da Anthropic, e Gemini, do Google). A autora também pôs vírgulas na definição de T e de C, na
  fórmula de custo da 4.4.
- **Codex:** ele aparecia como "Codex (OpenAI)", sem dizer o que é. Na 4.4, "agente de programação"
  ganhou definição: modelo de linguagem que, a partir de instruções, lê o repositório, escreve código e
  texto e executa testes. Na 4.7, o Codex aparece como agente de programação da OpenAI, do mesmo tipo
  do Claude usado no desenvolvimento. No item r da 8.1, "o mesmo agente de IA" passou a dizer qual
  (o Codex).
- **acerto@3:** os valores conferem com `docs/rag/avaliacao-retrieval-2026-11-10.md` (0,97 = 29 de 30
  no total, 0,96 nas 27 respondíveis). A definição na 4.7 passou a dizer o que é o 3: os três primeiros
  resultados.

Tamanho: 163 páginas no LibreOffice.

## 21. Clareza, diagramas e LangGraph (06/12, versão das 22:11 no Drive)

A autora pediu clareza com profundidade ("é um TCC"): definição na primeira vez em que cada termo
aparece, "determinístico" explicado e o boss e a mistura do material com versão e canal claros.

- **Definições em linha:**
  - retenção, regra de fronteira, diagnóstico, estado de estudo, data de corte, plano de personalização,
    E1 e as cinco partes da validação;
  - faixas, missões, conquistas, moedas, perfil em uso, modo de estudo, tema de apoio e perfil misto
    (1º e 2º perfis a menos de 10 pontos);
  - folga do cronômetro, exigência de aprovação, RAG como uma configuração só da API, tema do mapa,
    estado negativo, guarda de texto, modo de reforço, executor, selo de bônus e marcos;
  - ocultação dos recortes com menos de cinco alunos, estrato, pré-registro, finalidade, modo foco,
    sinais de sobrecarga, piloto e classificador de expressão, entre outros.
- **Motor determinístico:** dá sempre a mesma sugestão para os mesmos dados (resumo, abstract e 1.5).
- **Boss e mistura do material:**
  - a voz do boss está no aplicativo desde a versão 1.0.9 (15/11/2026);
  - a versão em distribuição e mínima é a 1.0.11, pelo teste fechado da Google Play, pelo arquivo de
    instalação do site e pela web;
  - a mistura por conteúdo está na mesma versão, desligada por uma chave de configuração no banco.
- **Ferramentas:** um parágrafo novo no capítulo 5 apresenta LangChain, LangGraph, FastAPI e Pydantic
  antes do primeiro uso. Expo e React Native ganharam o que cada um faz.
- **Diagramas:** as Figuras 1, 2, 8 e 19 foram trocadas pelas versões da `main` (Figura 1 com o RAG
  indexado). As Figuras 2, 4, 5, 9 e 20 mudaram de posição para não deixar página meio vazia.
- **Compensação:** os acréscimos levaram o documento a 169 páginas. Para voltar a 165, saíram
  repetições nos capítulos 1, 5 e 7: 1.8 sem a definição de DSR, LTI e menores; conferência da versão,
  disponibilidade, enquadramento integrativo, emoção e erro de comissão; três modelos, ML, gabarito,
  limitações da LGPD e incidentes.

Tamanho: 165 páginas no LibreOffice.

## 22. Quadros conferidos com o sistema (06/12, versões das 22:26 e das 22:37 no Drive)

Os 50 quadros foram conferidos contra a `main` (dfa34000) e, onde o código não bastava, contra o banco de
produção, só para leitura. Quinze foram corrigidos:

- **Quadro 7:** cinco partes com o Guia; Economia ajusta moedas, loja e metas e acompanha o fundo da turma.
- **Quadro 11:** TTS gemini-3.1-flash-tts-preview, com o 2.5 de reserva; imagem gemini-3.1-flash-image.
- **Quadros 12, 14, 15 e 17:** toque e rolagem; cadastro no site, trilha de tópicos e ranks da turma;
  expressão; progresso.
- **Quadro 18:** o modo de cuidado tem termo próprio. O armazenamento ficou correto: a mídia gerada e o
  arquivo da pesquisa vão ao R2, e arquivos do professor, fotos e molduras ficam no Storage do Supabase.
- **Quadro 25:** 75 diagramas, 78 casos de uso, 203 tabelas e 22 fluxos (a seção 4.9 também diz 78).
- **Quadro 26:** consentimento pedido no app, no primeiro acesso.
- **Quadros 28, 29 e 31:**
  - registro da decisão com os campos propostos, e o sistema grava só parte deles;
  - "Parcial" e "sempre devolve resultados";
  - o Guardião tenta o RAG antes do Gemini, mas em produção toda busca deu erro 429.
- **Quadro 49:** o console não tem medida por aba, e da sessão do professor só se sabem o início e o fim.
- **Voz do Guardião:** não existe voz de reserva na OpenAI desde o nº 1031. O CLAUDE.md foi corrigido
  no nº 1244.

Na versão das 22:37, a nota do Quadro 32 entrou no parágrafo de abertura do Apêndice I. Ela diz de onde
vêm as linhas, quem as compilou e o que se resolveu depois:
- a indexação e a medição do RAG fecharam as pendências dos nº 878 e 948;
- oito migrações chegaram ao banco de produção;
- seguem pendentes a coorte, a qualidade das respostas do RAG e a busca na sugestão.

Ficou para a autora: não dá para verificar pelo banco qual analisador de emoção roda em produção (Quadros 9
e 10), porque isso depende de uma variável do Dokploy.

Tamanho: 165 páginas no LibreOffice.

## 23. Enxugamento sem perder explicação (06/12, versão das 23:07 no Drive)

A autora pediu uma análise para diminuir páginas "tirando as redundâncias sem tirar as explicações que
o TCC exige". Quatro leituras, uma por bloco (pré-texto e capítulos 1 a 4, capítulo 5, capítulos 6 a 9
e apêndices), propuseram cortes, e a autora escolheu a opção B: os cortes sem risco no corpo e as
fusões de apêndices.

**Apêndices, de 14 para 10.** A numeração dos quadros não mudou, porque os apêndices absorvidos não
tinham quadro. As letras mudaram em todas as remissões, menos dentro do Quadro 33, que segue as letras da
data.

| Antes | Agora |
|---|---|
| A + K (artefatos do Projeto de UX numa frase, com o acesso pela autora) | A |
| B | B |
| C + D (intervenções e registro da decisão, numa página) | C |
| F (checklist do RAG) | D |
| H (o que o trabalho afirma) | E |
| I (pull requests) | F |
| J (declaração de IA) | G |
| L (Evidence Base) | H |
| M (requisitos) | I |
| N + E + G (protocolo, com o plano estatístico e o roteiro do piloto) | J |

- **Plano estatístico no protocolo:** foram junto as definições do intervalo de Wilson e do n efetivo de
  Kish, o motivo de não dividir a amostra em sete grupos e a explicação da correlação de 0,60.
- **Roteiro do piloto:** virou um parágrafo, que mantém a escolha de tópicos e perfis com os professores.
- **Apêndice H (antigo L):**
  - saiu o exemplo hipotético de consulta, porque a 6.8 já traz um exemplo real (a GS-19);
  - as duas aberturas viraram uma só;
  - foi corrigida a contradição sobre a planilha: ela registra a identificação e a decisão, mas não o
    motivo, e o ¶ da 4.6 agora fala do registro previsto.
- **Quadros e colunas:**
  - Quadros 28, 32, 33 e 40: novas larguras de coluna;
  - Quadro 32: as colunas "Pull request" e "Data" viraram uma só, e a fonte ficou curta, porque a
    abertura do apêndice já diz a origem das linhas;
  - Quadro 41: saiu a linha que só remetia ao Quadro 11.

**Corpo, cerca de 150 linhas.**
- **Capítulos 1 a 4:**
  - a cautela com o BrainHex, dita quatro vezes na 2.7, ficou numa só;
  - saíram as repetições de Carvalho et al. (2026), de Chrysafiadi e Virvou (2013), da ética e da técnica
    da pesquisa de UX;
  - fase 1 e fase 2 agora são definidas antes do primeiro uso.
- **Capítulo 5:**
  - saiu texto que repetia os Quadros 8, 15 e 16;
  - múltipla escolha e verdadeiro ou falso viraram uma linha só;
  - "salvar já enfileira" deixou de aparecer três vezes;
  - a câmera desligada aparece em três lugares, e não mais em sete;
  - saíram glosas de termos já definidos (a primeira ocorrência ficou).
- **Capítulos 6 a 9:** saíram as aberturas e as conclusões das QP que repetiam as seções, os limites
  repetidos e "10 de novembro" repetido. As citações foram mantidas, inclusive Raudenbush e Liu, que
  seguem no protocolo.
- **Fim de capítulo:** cortes pequenos recolheram as linhas que abriam página nova no fim dos
  capítulos 3, 5 e 6.

Todas as citações continuam no texto: três só mudaram de lugar.

**Ficou para a autora decidir:**
- remover o Quadro 10 (exige renumerar os Quadros 11 a 50);
- remover o checklist do RAG (Apêndice D);
- tirar linhas de catálogo do Quadro 32;
- cortar os percentuais de custo do ¶0442 e a frase de princípio "o professor permanece como agente".

Tamanho: 154 páginas no LibreOffice, contra 165, e cerca de 166 no Docs, contra 176. O número do Docs é
estimado pela altura da rolagem dividida pela altura da página, sem tocar no texto. O sumário no arquivo
traz a paginação do LibreOffice.

## 24. Custos, Quadro 32 e larguras (06/12, versão das 23:54 no Drive)

Rodada aprovada pela autora a partir das decisões que tinham ficado em aberto na seção 23.

- **Custos do §5.3:** saíram "menos de um quinto", 15% e 44%. A frase agora diz só a conta de
  materiais (no máximo 14 por perfil contra 80 por aluno, numa turma de 40 alunos com dois tópicos por
  mês) e manda o leitor à seção 7.5, onde está a projeção em reais. O número não aparece mais em dois
  lugares.
- **Quadro 32:**
  - saíram só as linhas nº 901 e nº 911, que não sustentam nada no texto;
  - as linhas nº 636, nº 710 e nº 892 também estavam na lista de corte, mas voltaram, porque são a
    evidência de afirmações do corpo: os 8 participantes (Quadro 16), o nome que não vai aos prompts
    (Quadro 18) e os estilos de aprendizagem (conclusão).
- **Larguras:** os Quadros 36 e 39 ganharam colunas novas, e o Apêndice H passou de 13 para 12 páginas.
- **Apêndice D (checklist do RAG):** continua onde estava. Movê-lo para dentro do H não economizaria
  página, porque o H já ocupa 84% da última página, e ainda quebraria a ordem dos Quadros 29 a 39.
- **Quadro 10 e a frase "o professor permanece como agente":** não foram mexidos. Ainda dependem da
  autora.

A numeração dos quadros e as remissões não mudaram. Tamanho: 153 páginas no LibreOffice, contra 154 na
rodada 23.

## 25. Quadro 10 e repetições dos capítulos 7 a 9 (07/12, versão das 00:08 no Drive)

Rodada aprovada pela autora ("pode tirar e seguir"), depois de ela ver no Drive que a rodada 24 só tinha
tirado uma página.

- **Quadro 10 (modelos treinados e situação de cada um):**
  - saiu, com a frase que remetia a ele;
  - os três modelos continuam descritos no texto da 5.5 e no item a) das limitações;
  - os Quadros 11 a 50 viraram 10 a 49: o número das legendas, as remissões do texto e a lista de quadros
    foram atualizados juntos. No PDF, a sequência vai de 1 a 49 sem buraco.
- **"O professor permanece como agente da decisão pedagógica…":** o parágrafo saiu. A mesma ideia está
  na 2.11, no 5.3 e na conclusão.
- **Capítulo 7:**
  - na abertura, saíram "todos os números têm data" e "a validação e os resultados pedagógicos não
    foram investigados", que já estão no item k das limitações e na 7.3;
  - a explicação das fragilidades dos três estudos discordantes ficou numa frase;
  - a repetição da medição de 13/11 ficou numa frase;
  - os testes pulados da API ficaram numa frase;
  - saíram a frase do resultado sobre o tipo de jogador que a 7.5 repete, o fecho da 7.4 que repetia a
    abertura, a migração não conferida em produção e o fecho da discussão que repetia a coluna
    "Relação" do Quadro 20;
  - o Quadro 20 ganhou largura na coluna "Achado" (1760 → 2900), que alongava a tabela.
- **Capítulo 8:**
  - saiu o parágrafo de abertura da 8.2 que listava as subseções;
  - a revisão da checagem sem apoio, descrita na 8.2.2 e na 8.2.4, ficou só na 8.2.4, com os critérios;
  - Bastani et al. (2025) e Pankiewicz e Baker (2024) ficaram numa frase, com a remissão à seção 3.3;
  - saíram os itens das limitações sobre testes de ponta a ponta (já na 7.2) e sobre indicadores de
    operação (já no item f). As letras seguintes foram atualizadas, e a remissão "item n" do 7.1 virou
    "item m";
  - também saíram a informação ao participante (repetida na 8.2.6), a leitura do tempo ativo (já na E3
    do Quadro 21) e a frase sobre análise multimodal da 8.3.
- **Capítulo 9:**
  - saíram três frases repetidas: a síntese do caminho do trabalho, a aprovação no banco (já na síntese)
    e "um sistema assim diz ao professor…";
  - "Nele" virou "Num sistema assim", porque a frase de referência saiu;
  - a conclusão continua respondendo às quatro QP.
- **Parágrafos vazios:** saíram dois, um depois da Justificativa e outro no meio das Referências.

Nenhuma citação saiu do texto. Tamanho: 151 páginas no LibreOffice, contra 153, e cerca de 164 no Docs,
contra cerca de 166, medido pela altura da rolagem dividida pela altura da página, sem tocar no texto.

**Ficou para a autora decidir:** os Quadros 35 a 38 do Apêndice H (cerca de 10 páginas de transcrição
do repositório) e o Quadro 31 do Apêndice F (6 páginas).

## 26. Tabelas no padrão aberto e sumário pela paginação do Docs (07/12, versão das 00:27 no Drive)

**Tabelas.** As 49 tabelas passaram para o padrão aberto que a ABNT adota das normas de apresentação
tabular do IBGE, como a autora pediu: "menos escuras e, se possível, sem linhas".
- Antes: cabeçalho roxo-escuro com letra branca, linhas intercaladas em lilás e bordas roxas por dentro
  e por fora.
- Agora:
  - o cabeçalho fica sem fundo, em negrito preto, inclusive quando se repete no alto da página seguinte;
  - há um traço cinza-escuro em cima, um abaixo do cabeçalho e um no fim, e nenhuma linha vertical ou
    entre as linhas;
  - as linhas pares levam um cinza bem claro (F2F2F2) para que as linhas de texto longas não se
    misturem.
- Dar um respiro de 1,4 pt em cada célula, em vez do cinza, custaria 7 páginas e ficou de fora.
- Nos Quadros 35 e 38, a coluna "Código" ficou mais larga, porque "DAT-05" quebrava em duas linhas, e
  no 35 "Reprovado" também.
- O tamanho não mudou: 151 páginas no LibreOffice.

**Sumário, lista de quadros e lista de figuras.**
- Os números de página vinham da paginação do LibreOffice.
- Agora vêm do PDF que o próprio Google Docs gera do arquivo (Arquivo > Fazer download > PDF), com 152
  páginas. Mudaram 46 das 159 entradas, todas em uma página: a partir da seção 1.7, alguns pontos do
  capítulo 2, a 5.4 e do fim do capítulo 8 aos apêndices.
- A ordem das entradas continua crescente.

**Correção da medida no Docs.** As rodadas 23 a 25 estimaram o tamanho no Docs pela altura de rolagem do
editor, e essa conta deu cerca de 164 a 166 páginas. O PDF do Docs tem 152. A diferença é do editor, que
não pagina como o arquivo impresso. Os números "no Docs" daquelas seções superestimam o tamanho. A
referência passa a ser o PDF exportado do Docs.

## 27. Ajustes da autora e Apêndice H menor (07/12, versões das 01:22 e 01:26 no Drive)

**Ajustes da autora preservados.** A autora mexeu direto no Drive (versão das 01:16). A versão nova
parte da revisada e traz por cima o que ela mudou:
- a largura das colunas das 49 tabelas;
- o tamanho e o recorte das 20 figuras;
- "manter com o próximo" nos títulos "Desenho do estudo em sala", "Métricas, metas e análise",
  "Componentes medidos e pré-requisitos do sistema" e "Limitações do estudo proposto";
- "Estudo em sala (fase 2)" com quebra de linha antes de "(fase 2)".

Fora do Apêndice H e da numeração dos quadros, o texto é o da versão dela.

**Apêndice H.** Cortes aprovados pela autora:
- **Antigo Quadro 33 e parágrafo do desenho planejado:** saíram. O que foi implementado está na seção
  6.4.
- **Coluna "Resposta esperada" do antigo Quadro 38:** saiu. A frase que apresenta o quadro deixou de
  citá-la.
- **Novo título e introdução:** "Apêndice H – Registro da triagem e insumos da Evidence Base". A
  introdução diz o que o apêndice reúne e remete à seção 6.4.
- **Renumeração:** os Quadros 34 a 49 passaram a 33 a 48, com as legendas, a lista de quadros e todas as
  remissões no texto.
- **Larguras:** as colunas dos quadros de documentos e de regras derivadas foram ajustadas para que
  códigos e rótulos não quebrem no meio. O quadro de evidências manteve as larguras da autora.

**Tamanho.** No PDF do Docs, o documento passou de 152 para 147 páginas, e o Apêndice H ficou com 9.

**Sumário.** O sumário foi refeito com a paginação desse PDF. Mudaram 8 entradas, todas em uma página:
1.7, 2.7.1, 2.11 e os Quadros 7, 21, 22, 44 e 45.

**Lista de abreviaturas e siglas (versão das 01:40).** A lista foi conferida contra o texto, de "1
Introdução" ao fim dos apêndices, sem as referências.
- **DSR e EEG:** estavam na lista, mas o texto só usava a forma por extenso. A sigla passou a aparecer
  na primeira ocorrência: "Design Science Research (DSR)", no capítulo 4, e "eletroencefalograma (EEG)",
  na seção 1.7.
- **Siglas que faltavam:** entraram 13, em ordem alfabética: DOCX, GB, HMM, HTML, JSON, MP4, NBR, PDF,
  PPTX, SDK, SVG, TCC e UTC.
- **Ficaram de fora de propósito:**
  - nomes próprios (R2, M2, KT3, FER+, TOEIC);
  - níveis da WCAG (AA, AAA);
  - siglas que só aparecem em títulos de obras ou eventos dentro dos quadros (IES, UDL, IJERPH, MDPI);
  - códigos internos já explicados nos quadros (QP1–QP4, RF01, UC01, E1, PD1…).
- **Tamanho:** a lista continua em duas páginas e o total segue em 147 no PDF do Docs. O sumário
  foi alinhado de novo à paginação do Docs: são as mesmas 8 entradas.

**Conferência e Quadro 36 (versão das 01:53).** A versão das 01:40 foi conferida pelo PDF do Docs:
- **Tamanho e páginas:** 147 páginas, nenhuma em branco.
- **Sumário e listas:** as 158 entradas batem com as páginas.
- **Numeração:** as legendas vão do Quadro 1 ao 48 e da Figura 1 à 20, e nenhuma remissão aponta para
  quadro ou figura inexistente.
- **Remissões renumeradas:** as que citam os Quadros 30 a 48 foram lidas uma a uma, e todas apontam
  para o quadro certo.
- **Comparação com a versão da autora (01:16):** palavra por palavra, só mudou o esperado: a
  renumeração, as siglas e o Apêndice H.

Achado: no Quadro 36 (regras do catálogo do motor), a coluna "Regra" cortava os identificadores no meio
("engajamento_comp / ortamental"). A coluna foi alargada de 2.100 para 3.100 twips, e o espaço saiu do
"Enunciado". Os identificadores cabem inteiros, e o documento segue com 147 páginas.

## 28. Quatro ajustes do orientador (07/12, versão das 02:32 no Drive)

O arquivo foi renomeado pela autora para "Monografia TrailUp.docx" (revisão das 01:55, com o conteúdo
igual ao da versão das 01:53).

1. **Contribuição como integração (seções 1.6 e 9).**
   - **1.6:** a contribuição deixou de ser "principalmente de engenharia". Passa a ser a integração entre
     modelagem do estudante e personalização adaptativa, IA generativa, fundamentação em evidências,
     supervisão do professor, recuperação de conhecimento e representação e interpretação dos dados do
     estudante.
   - A implementação aparece como "parte fundamental dessa contribuição, mas não a esgota".
   - As três partes viraram três frentes da integração. A primeira deixou de se chamar "de engenharia"
     e passou a "de arquitetura" (a regra de fronteira).
   - **Capítulo 9:** "Na QP2 está a principal contribuição, que é de engenharia" virou "a contribuição é
     a integração implementada", e a QP3 "faz parte dessa integração".
2. **Prontidão parcial (seção 1.3).** "Entrega o sistema pronto para elas" virou "entrega o sistema
   desenvolvido e uma infraestrutura parcialmente implementada para apoiar essas avaliações; os
   requisitos que faltam estão documentados como etapas de continuidade (seção 8.2 e Quadro 47)". O
   texto fica coerente com a 7.4, a 9 e o Quadro 47, que já diziam faltar o grupo e a retenção por aluno.
3. **Rastreabilidade dos testes (seção 7.2).**
   - **Conferido no repositório:**
     - o PR #1234 mudou só cinco arquivos de teste (`api/tests/test_e2e_*`);
     - de `6350d3c6` até a `main` de 07/12, nenhum arquivo do sistema mudou, só esses testes, a
       documentação e o gerador do site de documentação (`git diff --stat 6350d3c6 origin/main`);
     - o commit está no espelho público citado na referência TrailUp (2026a).
   - **Texto:** a 7.2 passou a dizer isso e a fixar que a versão descrita nos resultados é a do commit
     `6350d3c6`.
4. **Segurança do Storage (seção 5.8.2 e Quadro 47).**
   - **Medido em 07/12, com leitura só de consulta nos dois bancos:**
     - as cinco pastas do Storage estão públicas nos dois projetos;
     - no de produção, aberto em 21/11, não há nenhum arquivo nelas;
     - no projeto usado até 21/11, 1.379 arquivos anteriores ao gateway ainda abrem por link direto.
   - **Texto:** a limitação, que trazia a situação de 5/11, foi atualizada. Ela diz que fechar as pastas
     é pré-requisito do uso com estudantes e que as medidas do Quadro 17 não equivalem a conformidade
     integral de segurança.
   - **Quadro 47:** ganhou a linha "Pastas do Storage públicas".
   - **No sistema:** a correção é rodar `trailup_fechar_buckets_privados()` nos dois projetos (ver
     `docs/lgpd/storage-buckets-e-r2.md`). É mudança em banco real e não foi feita daqui.

**Tamanho.** O texto novo da 7.2 levou o Docs a 148 páginas, com duas linhas vazando no fim do capítulo
7. Para compensar, a redação foi enxugada sem tirar conteúdo:
- o texto novo da 7.2 ficou mais curto;
- a abertura do capítulo 7 passou a dizer "(7.1)" e "a base do protocolo (7.4)";
- a 7.3 passou a dizer "a pergunta da fase 1".

O documento voltou a 147 páginas no PDF do Docs, e o sumário foi alinhado de novo (7 entradas).

## 29. Pontos do áudio sobre supervisão docente e telemetria (07/12, versão das 12:56 no Drive)

A versão das 10:45 no Drive não era desta rodada. Ela foi baixada e comparada com a das 02:32. O texto é
o mesmo, e a única mudança real é a largura das colunas do Quadro 15 (1245/7815 para 1365/7695). Essa
largura foi levada para o pipeline.

O áudio "Supervisão docente e telemetria no TrailUp" foi transcrito localmente (Whisper). Entraram só os
pontos que as referências já citadas na monografia sustentam:

1. **Limitações (8.1).**
   - **Item i):** hoje o perfil declarado decide o material e o tom. A telemetria só pesa na ordem dos
     formatos, e essa ordem é fixada ao entrar no tópico. Uma queda de acerto durante a visita só muda
     a ordem na visita seguinte.
   - **Item j):** a revisão não indica onde o material diverge da base. Isso favorece a aprovação por
     inércia (seção 7.5).
2. **Trabalhos futuros (8.3).** Três itens respondem a limites da 8.1:
   - comparar o perfil declarado com o vetor observado e, quando o uso o contradisser, dar mais peso à
     telemetria (Chrysafiadi; Virvou, 2013), num perfil probabilístico combinado com outras medidas
     (Bergdahl et al., 2024);
   - o motor de sugestão reagir à queda de acerto num formato ainda na visita;
   - a revisão por confiança, que mostra ao professor onde o material diverge das fontes e com que
     confiança (Goddard; Roudsari; Wyatt, 2012).
3. **Ficou de fora.** Os outros pontos do áudio não têm referência própria na monografia:
   - aprovação automática por similaridade semântica;
   - troca dinâmica do tom do perfil;
   - limiar de 50% para reordenar;
   - modo de cuidado como escolha do aluno, com prompts metacognitivos.

**Tamanho.** Os acréscimos levaram o Docs a 148 páginas, com até 9 linhas a mais no fim do capítulo 8.
Para compensar, saíram repetições do capítulo 8, sem tirar conteúdo:
- **Abertura da 8.2:** saiu a descrição dos três grupos, que a 8.2.3 repete.
- **Limites da fase 1:** saiu "não diz se o sistema ensina", que repete a abertura da 8.2.2.
- **Fim da 8.2.1:** "ficam fixadas antes de qualquer coleta" já estava dito.
- **Parágrafo "O Apêndice J traz o roteiro…":** saiu, porque a 8.2.3 já remete ao apêndice.
- **Identificação na fase 1:** saiu "a fase 1 identifica os participantes", que está na 8.2.2.
- **8.3:** saiu "integração com outros ambientes educacionais", que repete a LTI 1.3. Saiu também
  "aprofundamento da estratégia de apresentação por perfil", que repete a "comparação entre estratégias
  de apresentação". Os dois parágrafos viraram um.
- **Redação mais curta:** o item d) dos cuidados da fase 2 e a frase do adiamento do teste do RAG.

O documento voltou a 147 páginas no PDF do Docs, e o sumário foi alinhado de novo (7 entradas).

### 29a. Modo de cuidado (07/12, versão das 13:33 no Drive)

A pedido da autora, o modo de cuidado também entrou. A versão das 12:56, marcada por ela para manter
indefinidamente, continua no histórico do arquivo.

- **8.1, item a):** os gatilhos do modo de cuidado (erros seguidos, tempo sem pausa, atividade largada)
  também são regras de projeto, e o efeito dele sobre o aluno não foi medido.
- **8.3:** o modo de cuidado vira o quarto item ("Quatro respondem a limites da seção 8.1"). Ele passa a
  oferecer escolhas ao aluno, como pausar o cronômetro ou revisar com cartões, e apoio para planejar e
  monitorar o estudo, em vez de decidir por ele (Edisherashvili et al., 2022; Education Endowment
  Foundation, 2025b; ambos já na seção 2.3). O gatilho não é a câmera (seção 5.7.1), então o risco de
  falso positivo da expressão facial, citado no áudio, não se aplica.
- **Compensação, depois do Quadro 22, onde está a folga do capítulo 8 no Docs:**
  - "a ausência do estudo não é substituída pela pesquisa com usuários de 2025, que só orientou o início
    do trabalho" virou "a pesquisa com usuários de 2025 não substitui o estudo";
  - saiu "experimentos com maior número de turmas", que repete o propósito da 8.2.

O documento continua com 147 páginas no PDF do Docs, e o sumário foi alinhado de novo (7 entradas).

### 29b. Aprovação por semelhança e troca dinâmica do tom (07/12, versão das 13:45 no Drive)

A pedido da autora, os dois pontos que tinham ficado de fora entraram no 8.3, presos aos itens a que
pertencem e escritos como passos posteriores a uma medida:

- **Troca dinâmica do tom:** vem depois da comparação entre o perfil declarado e o vetor observado. O
  item diz "e só então testar, como hipótese, trocar o tom do perfil durante a visita (seção 7.1)",
  porque o corpus não sustenta personalizar por tipo de jogador.
- **Aprovação por semelhança:** vem depois de medir o efeito da revisão por confiança. O item diz
  "aprovar sozinho o muito semelhante a material já aprovado, com amostra revisada pelo professor, pois
  semelhança não prova correção (Ji et al., 2023)". Hoje nenhum caminho de geração aprova sozinho
  (seção 5); o texto trata isso como trabalho futuro, não como estado do sistema.

**Compensação, toda depois do Quadro 22:**
- Saiu "Uma leitura fica definida de antemão: um resultado favorável por perfil BrainHex é lido contra
  a RD-02…". A mesma leitura está na 7.5 (exploratória pela PR1), nos moderadores da 8.2.1 e no
  Apêndice J ("Recorte exploratório (RD-02)").
- Redação mais curta:
  - "A primeira, o RAG indexado… já foi cumprida. As outras continuam em aberto:" virou "O RAG indexado
    e avaliado já existe (seções 6.7 e 7.1); faltam";
  - a abertura dos dois cenários do relato;
  - os itens e) e f) dos cuidados da fase 2;
  - "a correção e a calibração do M2";
  - o 8.3 abre com "Além da proposta da seção 8.2, ficam…";
  - o modo de cuidado ficou só com "pausar o cronômetro" como exemplo de escolha.

O documento continua com 147 páginas no PDF do Docs, e o sumário foi alinhado de novo (7 entradas).
