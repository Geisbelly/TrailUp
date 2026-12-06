# Proposta para os 7 pontos que esperavam o orientador (05/12/2026)

Base: rodada 11, a versão enviada ao Drive às 22:52 de 05/12. As referências a parágrafos usam o texto
com as alterações aceitas (`r11.txt`). **Nada disto foi aplicado.** Depois da sua aprovação, tudo entra
numa rodada 12, com alterações controladas, no mesmo documento.

Decisões da autora (05/12): 1, o capítulo 7 vira trabalhos futuros; 2, limpar os objetivos; 3, reescrever
a lacuna; 4, a contribuição principal passa a ser a de engenharia; 5, analisar os Apêndices H e K e dizer
onde citá-los; 6, encolher o custo e deixar claros os limites dele; 7, expandir a 2.1 e a 2.2.

---

## 1. O capítulo 7 vira trabalhos futuros

### O que está hoje

O capítulo 7, "Proposta de continuação para o mestrado", vem **antes** dos resultados (cap. 8). Ele tem
cerca de 450 parágrafos, as seções 7.1 a 7.9 e os Quadros 21 a 31. Só um quadro, o 32 (cap. 8), fica entre
ele e os apêndices.

### Proposta (recomendada): o capítulo 7 entra no capítulo de trabalhos futuros

| Hoje | Depois |
|---|---|
| 7 Proposta de continuação (7.1 a 7.9, Quadros 21 a 31) | sai daqui |
| 8 Resultados e discussão (8.1 a 8.5, Quadro 32) | **7** Resultados e discussão (7.1 a 7.5, **Quadro 21**) |
| 9 Limitações e trabalhos futuros | **8** Limitações e trabalhos futuros |
| (lista de limitações a) a v)) | **8.1** Limitações |
| (o antigo cap. 7) | **8.2** Proposta de continuação para o mestrado (**8.2.1 a 8.2.9**, **Quadros 22 a 32**) |
| (os dois parágrafos finais do cap. 9) | **8.3** Outros trabalhos futuros |
| 10 Conclusão | **9** Conclusão |

A vantagem: a ordem fica a esperada (resultados, depois limites e trabalhos futuros), e o leitor não
encontra um desenho de estudo antes de saber o que foi feito.

O custo, medido no texto:

- **Os quadros renumeram em ciclo**, só de 21 a 32: o 32 passa a 21, e os 21 a 31 passam a 22 a 32.
  Os quadros 1 a 20 e 33 a 50 não mudam. As legendas mudam sozinhas pelo campo SEQ. As **menções digitadas**
  mudam no script por uma tabela de troca: cerca de 48 no corpo e 6 nos apêndices.
- **As seções renumeram**: "seção 7.x" passa a "seção 8.2.x" (cerca de 35 menções), "seção 8.x" passa a
  "seção 7.x" (cerca de 39), "capítulo 7" passa a "seção 8.2" (cerca de 20), "capítulo 9, item h" passa a
  "seção 8.1, item h", e "capítulo 10" passa a "capítulo 9". As faixas ("seções 7.1 a 7.7") são trocadas
  à mão, uma a uma.
- **A lista de referências fica de fora da troca.** Lá, "capítulo 9" é capítulo de livro.
- **O sumário e a lista de quadros** se atualizam no Word (F9), como nas outras rodadas.
- **A movimentação aparece no Word como "movido"** (marcas `moveFrom`/`moveTo`), e não como 450 parágrafos
  apagados e 450 inseridos. O `lib.py` ainda não faz isso: escrevo e testo numa cópia antes. Se o Word não
  mostrar a marca, volto ao par apagar e inserir.

Textos que mudam de sentido, não só de número:

- **1.3, 265:** "estão implementadas no próprio sistema (capítulo 7)" → "(seções 7.3 e 7.4; o desenho das
  duas fases está na seção 8.2)".
- **1.7, 285:** "as duas fases são propostas para o mestrado (capítulo 7)" → "…e descritas como trabalho
  futuro (seção 8.2)".
- **4.1, 450 e 451; 4.4, 496; 7 (atual 8), abertura, 1567:** "proposto no capítulo 7" → "proposto como
  trabalho futuro (seção 8.2)".
- **Abertura do antigo cap. 7 (1119 e 1120):** "Este capítulo descreve…" → "Esta seção descreve…". A frase
  "os resultados que já existem estão no capítulo 8" sai, porque eles agora vêm antes.
- **Antigo 9 (1658):** "A principal continuidade científica do projeto é a proposta do capítulo 7" →
  "…é a proposta da seção 8.2".
- **Resumo e abstract:** "A avaliação fica estruturada como proposta de continuação…" → "A avaliação fica
  como trabalho futuro, estruturada como proposta de continuação…" ("is left as future work, structured
  as…").

### Alternativa mais barata, se preferir

Criar o capítulo **8 Trabalhos futuros: proposta de continuação para o mestrado** logo depois dos
resultados, e deixar o 9 só com as limitações. Os capítulos 9 e 10 não mudam de número, e só os capítulos 7
e 8 trocam de lugar. O ponto fraco: os trabalhos futuros vêm antes das limitações.

### 1.8 Organização do trabalho (novo, no fim do capítulo 1)

Entra no fim do capítulo 1, depois da 1.7, e por isso não renumera nada:

> 1.8 Organização do trabalho
>
> Além desta introdução, o trabalho tem oito capítulos. O capítulo 2 apresenta a fundamentação teórica, e
> o 3, os trabalhos relacionados. O capítulo 4 descreve a metodologia; o 5, o desenvolvimento do TrailUp;
> e o 6, a Evidence Base e o RAG. O capítulo 7 apresenta os resultados e a discussão. O capítulo 8 reúne as
> limitações e os trabalhos futuros, entre eles a proposta de avaliação para o mestrado, com a validação
> com especialistas e o estudo em sala, cujo desenho foi fixado antes de qualquer coleta. O capítulo 9
> conclui. Os apêndices trazem os requisitos e a sua verificação, a triagem da Evidence Base, as evidências
> dos pull requests e a declaração de uso de inteligência artificial.

---

## 2. Objetivos (1.4 e 1.5)

### O problema

- O objetivo geral tem quatro verbos: desenvolver, fundamentar, preparar e propor.
- Os 11 objetivos específicos não seguem as QPs.
- Três deles são tarefas, e não objetivos: o 1º (consolidar a fundamentação), o 8º em parte (definir
  indicadores) e o 11º (documentar limitações).
- Três são princípios de projeto, e não há como dizer se foram atingidos: o 5º, o 6º e o 7º.
- A medição do RAG não tem objetivo.

### Para onde vão os princípios de projeto

Os três já são requisitos no Apêndice M, Quadro 49:

| Objetivo de hoje | Requisito que já o cobre |
|---|---|
| 5º, preservar o conteúdo do professor e a decisão sobre o que a IA gera | RF05 (o aluno só recebe material aprovado) |
| 6º, BrainHex como referência inicial, sem classificação permanente | RF01 (vetor de afinidades) e RF07 (o perfil só desempata a ordem) |
| 7º, telemetria e desempenho como informação complementar | RF08 |

### Proposta

**1.4 Objetivo geral:**

> Desenvolver o TrailUp, plataforma adaptativa de aprendizagem para estudantes de graduação em que as
> decisões de personalização se apoiam numa análise crítica da literatura e o material gerado pela
> inteligência artificial passa pelo professor antes de chegar ao aluno, deixando o sistema preparado
> para a avaliação proposta como trabalho futuro.

**1.5 Objetivos específicos** (com alíneas, na ordem das QPs):

> a) analisar criticamente documentos sobre personalização e derivar regras com fonte, população e grau de
> confiança para as decisões do TrailUp (QP1);
>
> b) levar essas regras ao motor de sugestão de material e ao corpus do RAG, e medir a recuperação das
> regras derivadas em perguntas de referência (QP1);
>
> c) desenvolver e implantar o sistema e verificá-lo contra os seus requisitos por testes automatizados
> (QP2);
>
> d) implementar no sistema a estrutura da validação com especialistas (QP3);
>
> e) definir o protocolo de avaliação em sala e implementar a sua base no banco do sistema (QP4).

Os objetivos saem de 11 para 5. O b) cobre a medição do RAG, que não tinha objetivo. Os indicadores de
operação (o 8º de hoje) entram no e), porque fazem parte do protocolo.

**Fechamento da 1.5** (frase nova, logo depois da lista):

> Três princípios de projeto acompanham esses objetivos e estão no Apêndice M como requisitos: o professor
> decide o que o aluno recebe (RF05), o perfil BrainHex é hipótese inicial e não classificação permanente
> (RF01 e RF07), e a telemetria e o desempenho complementam o perfil (RF08).

Isso também cita o Apêndice M na introdução.

### Impacto medido

- **4.2, 469 (DSR):** cita "seções 1.4 e 1.5". Continua certo.
- **Matriz de rastreabilidade (Apêndice A, Quadro 33):** conferi, e ela não cita objetivo pelo número.
  Não muda.
- **Cap. 10 (futuro 9):** não cita objetivo pelo número. Não muda.
- **Lista no Word:** hoje os objetivos saem sem marcador visível no texto extraído. Escrevo as alíneas como
  nas QPs (a) a e)) e confiro no Word.

---

## 3. A lacuna (3.4 e introdução)

### O problema

O último parágrafo da 3.4 (447) define a lacuna pelas três características do próprio TrailUp. A terceira,
"avaliação de aprendizagem definida antes da coleta", o trabalho também não cumpre, porque a avaliação está
proposta. A banca tende a ler isso como lacuna feita sob medida.

### Proposta para a 3.4, parágrafo 447 (substitui o parágrafo)

A nova versão diz o que falta nos trabalhos e se apoia só no que o Quadro 2 já mostra:

> Nos trabalhos encontrados, a adaptação ao tipo de jogador foi avaliada pela preferência e pelo uso, e
> nenhum desses estudos mediu aprendizagem (Quadro 2). Os que mediram aprendizagem com modelos de
> linguagem não adaptaram o material a um perfil de jogador: Kestin et al. (2025) usaram o mesmo material
> para todos, e Lim et al. (2025) adaptaram ao curso e aos interesses do estudante. Falta, portanto, um
> sistema em que o material gerado por modelo de linguagem siga um perfil de jogador tratado como hipótese
> declarada, ao lado da evidência que o limita, e em que o efeito dessa adaptação possa ser medido. Essa
> afirmação vale para o corpus analisado e para a busca exploratória da seção 4.6, e não para a literatura
> inteira. A lacuna também não é de tipologia: o trabalho não propõe um novo modelo de jogador. Este
> trabalho constrói esse sistema e deixa a medição do efeito como trabalho futuro (seção 8.2).

**Fica de fora uma frase que conferi e não posso sustentar:** "nenhum trabalho põe o professor entre a
geração e o aluno". De Bastani et al. (2025) só o resumo foi lido, e o Quadro 2 não tem essa coluna. Se
você quiser a frase, preciso ler Kestin, Lim e Bastani inteiros antes.

### Proposta para a introdução, 1.2, parágrafo 256

O parecer pediu a lacuna também na introdução. A frase nova entra antes de "O problema de pesquisa é
formulado na seguinte pergunta":

> Nos trabalhos relacionados (capítulo 3), a adaptação ao tipo de jogador foi avaliada pela preferência,
> sem medir aprendizagem, e os estudos que mediram aprendizagem com modelos de linguagem não adaptaram o
> material a um perfil de jogador.

### Impacto medido

- **Quadro 2, linha do TrailUp (443):** a coluna "Como avaliou" diz "Protocolo definido antes da coleta
  (capítulo 7)". Passa a "Protocolo definido antes da coleta, proposto (seção 8.2)".
- **4.1, 450:** fala em comparação "qualitativa (seção 3.4)". Continua certo.
- **3.4, 372:** o parágrafo de enquadramento integrativo (Wazlawick) fica como está.

---

## 4. A contribuição principal passa a ser a de engenharia

### O problema

- A 1.6 põe a contribuição de evidência em primeiro lugar, e o cap. 10 a chama de "principal".
- O resultado negativo sobre formato × perfil já está em Brown (2023) e em Newton e Salvi (2020), e a 2.5
  os cita.
- A 1.6 lista três contribuições e o cap. 10 lista quatro: a QP3, preparação para a pesquisa, conta como
  a terceira.

### Proposta para a 1.6, parágrafo 282, da frase "Essa contribuição tem três partes" ao fim

> Essa contribuição tem três partes. A principal é de engenharia: o artefato implantado e a regra de
> fronteira que leva filas, agendamentos, autorização e o protocolo de pesquisa para o banco, com a
> aprovação do professor garantida por ele, e não só pela interface. A segunda é de evidência: o trabalho
> levou ao sistema o resultado negativo da literatura sobre adaptar o formato ao perfil (BROWN, 2023;
> NEWTON; SALVI, 2020), que a análise crítica confirmou, e esse resultado mudou o que o sistema diz sobre
> as próprias sugestões. A terceira é de método: uma avaliação em sala definida antes da coleta, com a
> base implementada no banco e os pré-requisitos que ainda faltam listados (Quadro 30).

(O Quadro 29 passa a 30 se o item 1 for aprovado.)

### Proposta para o capítulo 10 (futuro 9)

A ordem das QPs fica como está, porque mudá-la renumeraria as QPs no texto inteiro. Só muda o rótulo:

- **1662 (QP1):** "Quanto à QP1, a principal contribuição é de evidência." → "Quanto à QP1, a contribuição
  é de evidência, e confirma no sistema o que a literatura já indicava."
- **1663 (QP2):** "Quanto à QP2, a segunda contribuição é de engenharia." → "Quanto à QP2 está a principal
  contribuição, que é de engenharia."
- **1664 (QP3):** "Quanto à QP3, a terceira contribuição é a preparação do sistema para a pesquisa" →
  "Quanto à QP3, a preparação do sistema para a pesquisa faz parte da contribuição de engenharia".
- **1665 (QP4):** "a quarta contribuição é de método" → "a contribuição é de método".

Com isso, a introdução e a conclusão passam a falar das mesmas três contribuições.

### Impacto medido

- **Resumo e abstract:** não chamam nenhuma contribuição de principal. Não mudam.
- **8.5 (futura 7.5) e cap. 3:** não falam em "principal contribuição". Não mudam.
- **1.6, 283:** "contribuição prática" é outra coisa (aplicação concreta). Não muda.

---

## 5. Apêndices H e K: o que são e onde citar

### O que o corpo cita hoje

O corpo cita os Apêndices D, E, G, I, J, L e M. Não cita os Apêndices **A, B, C, F, H e K**. A ABNT não
proíbe apêndice sem chamada, mas a banca costuma perguntar para que ele serve. Você pediu o H e o K, e
deixo abaixo também onde caberiam os outros quatro.

### Apêndice H, "Limites que devem ser mantidos na redação" (Quadros 39 e 40)

**O que é:** duas tabelas "evitar afirmar × preferir".

- O **Quadro 39** é um guia de redação de quando o trabalho começou.
- O **Quadro 40** resume o que a verificação do sistema permite dizer.

**Problemas encontrados:**

- O título e o 1º parágrafo falam com quem escreve ("o texto deve evitar"), e não com quem lê. É nota
  interna.
- Duas linhas do Quadro 39 contradizem o texto de hoje:
  - "O teste fornece evidência inicial sobre viabilidade/efetividade". Nenhum teste mediu efetividade.
  - "Áudio foi selecionado como alternativa e sua adequação será avaliada". O áudio não é selecionado por
    perfil: todos os formatos ficam disponíveis para todos.
- A linha "A API está hospedada no Render / roda no Dokploy" (Quadro 40) é uma correção do histórico do
  repositório. A monografia nunca disse Render, e a linha sugere ao leitor que já disse.

**Proposta:** manter o apêndice, porque o Quadro 40 é um bom resumo do que o trabalho não afirma.

- Mudar o título para **"APÊNDICE H – O QUE ESTE TRABALHO AFIRMA E O QUE NÃO AFIRMA"**, e o 1º parágrafo
  para "Os Quadros 39 e 40 reúnem, para cada afirmação que o trabalho não faz, a formulação que os
  resultados sustentam".
- Apagar a linha do Render.
- Trocar o "Preferir" das duas linhas que contradizem o texto:
  - "Não há medida de efeito; os testes verificam o funcionamento do sistema";
  - "Todos os formatos ficam disponíveis; a ordem por perfil é hipótese".

Apagar linha não renumera quadro.

**Onde citar:**

- No fim da **1.7, Delimitação** (286), depois de "…corresponde a uma modalidade de aprendizagem": "O
  Apêndice H resume o que o trabalho afirma e o que não afirma."
- Na abertura das **limitações** (antigo 9, 1635): "…junto com qualquer resultado (Apêndice H):".

### Apêndice K, "Artefatos do Projeto de UX" (lista de 16 artefatos)

**O que é:** a lista do que a disciplina de UX de 2025 produziu, guardado no Drive institucional e aberto
a pedido. Ele sustenta a 4.3, que cita esses artefatos sem dizer onde estão.

**Onde citar:** na **4.3, 472**: "Os artefatos derivados incluem persona, mapa de empatia, matriz CSD,
storyboard, protótipo, relatório de testes e análise dos dados (Apêndice K)." Não precisa de mais nada.

### Os outros quatro sem chamada

Proposta curta, só se você quiser:

| Apêndice | Onde chamar |
|---|---|
| A, Matriz de rastreabilidade | 4.2, 469, ao lado do Apêndice M |
| B, Dados do cadastro | 5.3, onde o cadastro é descrito |
| C, Matriz de intervenções do MVP | 5.x, motor de intervenção |
| F, Checklist do RAG | 6.4 ou a abertura do cap. 6 |

Confiro o parágrafo exato de cada um na aplicação.

---

## 6. Custo: encolher e dizer o limite

### O que está hoje

- **4.4, 499:** a fórmula e a origem (C = 434,92 + 72,30·T por perfil; C = 434,92 + 163,80·T por aluno;
  R$ 1,39 por material, com 50% de acréscimo). É o lugar certo para o método.
- **8.5, 1628:** os valores (R$ 507 e R$ 1.158; R$ 599 e R$ 2.073; R$ 12,68 e R$ 2,89 por aluno; 86% fixo)
  e os limites.
- Os valores conferem com a fórmula:
  - 434,92 + 72,30 = 507,22;
  - 434,92 + 723 = 1.157,92;
  - 434,92 + 163,80 = 598,72;
  - 434,92 + 1.638 = 2.072,92.
- **`docs/custos.md`** confirma que só a VPS (R$ 80) é gasto real e que os R$ 435 de parte fixa são
  projeção.

### Proposta para a 8.5 (futura 7.5), parágrafo 1628 (substitui o parágrafo)

> A projeção de custo da seção 4.4 compara as duas formas de gerar o material: para uma turma de 40 alunos
> com dois tópicos novos por mês, cerca de R$ 507 por mês na geração por perfil e R$ 599 na geração por
> aluno; para dez turmas, R$ 1.158 e R$ 2.073. Ela serve para comparar as duas formas, e não para orçar o
> sistema, por três motivos: só os R$ 80 da VPS têm fatura, e os planos pagos dos demais serviços são
> supostos; o volume de tokens e o consumo da IA por aluno são hipóteses, sem medição em uso; e o preço do
> modelo de texto dobra em 1º de janeiro de 2027 (GOOGLE, 2026b).

**Sai:** o custo por aluno (R$ 12,68 e R$ 2,89) e os 86% de custo fixo. Os dois saem da mesma conta e não
acrescentam nada à comparação.

**Fica:** a comparação, que é o argumento a favor da geração por perfil, e os três limites, ditos como
motivo para não ler o número como orçamento.

### Impacto medido

- **8.5, 1626:** "o custo de gerá-las, estimado adiante". Continua certo.
- **4.4, 498:** o gasto real (R$ 314,24 e R$ 80 por mês) não muda.
- **4.4, 499:** não muda. A fórmula continua lá, e é ela que reproduz os números.
- **Limitações:** a u) já diz que o preço dos modelos muda sem aviso. Não precisa de item novo.
- **`docs/custos.md`:** não muda (nenhum número novo).

---

## 7. Expansão da 2.1 e da 2.2

### Como as fontes foram conferidas

Conferi os metadados no Crossref nesta sessão. Os trechos que sustentam cada frase foram lidos no texto
completo, quando havia cópia aberta, ou no resumo (ERIC ou OpenAlex). Nada saiu de memória.

| Fonte | O que foi lido | Uso |
|---|---|---|
| Shute; Zapata-Rivera (2012), cap. de livro, Cambridge UP | texto completo (cópia da autora) | 2.1 e 2.2, com página |
| Pane et al. (2017), RAND | texto completo | 2.1, com página |
| Pelánek (2017), UMUAI | texto completo (preprint aceito do autor) | 2.2, com página do preprint |
| Bernacki; Greene; Lobczowski (2021), Educ. Psychol. Rev. | só o resumo | 2.1, sem página |
| VanLehn (2011), Educational Psychologist | só o resumo | 2.1, sem página |
| Kulik; Fletcher (2016), Rev. Educ. Res. | só o resumo | 2.1, sem página |
| Abyaa; Khalidi Idrissi; Bennani (2019), ETR&D | só o resumo | 2.2, sem página |
| Bull (2020), IEEE TLT | só o resumo | 2.2, sem página |

As frases das fontes lidas só pelo resumo dizem apenas o que o resumo diz. Essas fontes não sustentam
nenhuma decisão do sistema, só o panorama. Se você tiver acesso institucional, vale baixar os quatro PDFs
fechados antes da banca. Ficaram de fora Brusilovsky e Millán (2007), cujo capítulo não foi lido, e Bull e
Kay (2016), cujo volume diverge entre as fontes.

A expansão também tira a citação do próprio sistema (TRAILUP, 2026a) da 2.1, como o parecer pediu.
O que ela sustentava já está no capítulo 5 (as quatro camadas do sistema, na 5.1).

### 2.1 Aprendizagem personalizada e adaptação

O 1º parágrafo (290) fica. O 2º (291) é substituído por três.

> [novo] A expressão não tem definição única. Numa revisão sistemática de 376 estudos, Bernacki, Greene e
> Lobczowski (2021) mostram que as definições variam, que os desenhos costumam combinar vários componentes
> e que a pesquisa tende a avançar sem uma teoria definida antes. Os autores organizam a área por quatro
> perguntas: personalizada por quem, em função de quê, como e com que finalidade. E recomendam explicitar a
> teoria de mudança que liga a adaptação ao resultado esperado. Na formulação de Shute e Zapata-Rivera
> (2012, p. 7), os sistemas educacionais adaptativos monitoram características importantes do estudante
> e ajustam o ambiente de ensino para apoiar a aprendizagem.
> - O que se ajusta pode ser o feedback, a sequência do conteúdo, o andaime ou a forma de apresentar o
>   material.
> - As características usadas podem ser cognitivas, metacognitivas, afetivas, traços ou estilos (SHUTE;
>   ZAPATA-RIVERA, 2012, p. 17).
>
> [novo] A evidência sobre o efeito depende de qual adaptação e de como se mede.
> - VanLehn (2011) encontrou, nos sistemas tutores inteligentes, efeito de 0,76 desvio-padrão, próximo
>   ao da tutoria humana (0,79) e menor do que a área supunha.
> - Kulik e Fletcher (2016), em 50 avaliações controladas, encontraram efeito mediano de 0,66
>   desvio-padrão. Ele dependia muito de a medida ser um teste elaborado localmente ou padronizado.
> - Em escolas que adotaram a personalização como modelo de ensino, Pane et al. (2017, p. 34) estimaram
>   efeitos de cerca de 0,09 desvio-padrão em matemática e 0,07 em leitura. Só o primeiro foi
>   estatisticamente significativo, e o desenho, segundo os autores, não permite conclusões causais fortes
>   (PANE et al., 2017, p. 4).
>
> [novo, no lugar do 291] No TrailUp, as perguntas de Bernacki, Greene e Lobczowski (2021) têm respostas
> declaradas.
> - Quem decide o que chega ao aluno é o professor.
> - O que se adapta é a ordem sugerida e o tom do material, e não os formatos disponíveis.
> - A finalidade, a continuidade do estudo e o engajamento, é hipótese a avaliar (seção 8.2).
>
> O perfil inicial é uma das informações usadas, ao lado do contexto da turma e do tópico, do material
> curricular, do progresso e dos sinais de uso.

### 2.2 Modelagem do estudante

O 1º parágrafo (293) fica. Entram dois depois dele, e o 2º (294) ganha uma frase no fim.

> [novo] O modelo do estudante é o que liga o estudante ao material.
> - Shute e Zapata-Rivera (2012, p. 8-9) descrevem a adaptação como um ciclo de quatro processos: captar,
>   analisar, selecionar e apresentar.
> - Na análise, o sistema cria e mantém um modelo do estudante em relação ao domínio e o atualiza a cada
>   nova informação. Um problema difícil resolvido corretamente, por exemplo, aumenta a confiança na
>   inferência sobre o que ele domina (SHUTE; ZAPATA-RIVERA, 2012, p. 9).
> - Pelánek (2017, p. 1) resume esse papel: o modelo estima o estado atual do estudante, e essa estimativa
>   guia o comportamento personalizado do sistema.
> - A revisão de Abyaa, Khalidi Idrissi e Bennani (2019), sobre 107 publicações, distingue a modelagem
>   automática, feita pelo sistema, da modelagem colaborativa.
>
> [novo] O modelo não precisa ficar escondido.
> - Os modelos abertos do estudante mostram o que o sistema estima, ao estudante e também a professores e
>   pais, e deixam discutir ou editar essa estimativa (BULL, 2020).
> - A forma mais comum são medidores de habilidade e barras de progresso, que facilitam a conversa entre
>   estudante e professor (PELÁNEK, 2017, p. 10).
> - O mesmo autor lembra que uma regra simples, como um número de acertos seguidos, já basta para decidir
>   quando o estudante domina um item, mesmo sem modelo probabilístico (PELÁNEK, 2017, p. 10).
>
> [acréscimo ao fim do 294] A estimativa do que o aluno domina, a cada resposta, é tratada na seção 2.9.

### Referências novas (NBR 6023, conferidas no Crossref)

> ABYAA, Abir; KHALIDI IDRISSI, Mohammed; BENNANI, Samir. Learner modelling: systematic review of the
> literature from the last 5 years. **Educational Technology Research and Development**, [s. l.], v. 67,
> n. 5, p. 1105-1143, 2019. DOI: https://doi.org/10.1007/s11423-018-09644-1.
>
> BERNACKI, Matthew L.; GREENE, Meghan J.; LOBCZOWSKI, Nikki G. A systematic review of research on
> personalized learning: personalized by whom, to what, how, and for what purpose(s)? **Educational
> Psychology Review**, [s. l.], v. 33, n. 4, p. 1675-1715, 2021. DOI: https://doi.org/10.1007/s10648-021-09615-8.
>
> BULL, Susan. There are open learner models about! **IEEE Transactions on Learning Technologies**,
> [s. l.], v. 13, n. 2, p. 425-448, 2020. DOI: https://doi.org/10.1109/TLT.2020.2978473.
>
> KULIK, James A.; FLETCHER, J. D. Effectiveness of intelligent tutoring systems: a meta-analytic review.
> **Review of Educational Research**, [s. l.], v. 86, n. 1, p. 42-78, 2016. DOI: https://doi.org/10.3102/0034654315581420.
>
> PANE, John F.; STEINER, Elizabeth D.; BAIRD, Matthew D.; HAMILTON, Laura S.; PANE, Joseph D.
> **Informing progress**: insights on personalized learning implementation and effects. Santa Monica:
> RAND Corporation, 2017. DOI: https://doi.org/10.7249/RR2042.
>
> PELÁNEK, Radek. Bayesian knowledge tracing, logistic models, and beyond: an overview of learner modeling
> techniques. **User Modeling and User-Adapted Interaction**, [s. l.], v. 27, n. 3-5, p. 313-350, 2017.
> DOI: https://doi.org/10.1007/s11257-017-9193-2.
>
> SHUTE, Valerie J.; ZAPATA-RIVERA, Diego. Adaptive educational systems. In: DURLACH, Paula J.; LESGOLD,
> Alan M. (ed.). **Adaptive technologies for training and education**. Cambridge: Cambridge University
> Press, 2012. p. 7-27. DOI: https://doi.org/10.1017/CBO9781139049580.004.
>
> VANLEHN, Kurt. The relative effectiveness of human tutoring, intelligent tutoring systems, and other
> tutoring systems. **Educational Psychologist**, [s. l.], v. 46, n. 4, p. 197-221, 2011. DOI: https://doi.org/10.1080/00461520.2011.611369.

Notas sobre as referências:

- **Shute e Zapata-Rivera:** a cidade não está no Crossref. Confiro na folha de rosto do PDF antes de
  aplicar. Se não estiver lá, fica [S. l.].
- **Páginas de Pelánek:** são do preprint. Antes de aplicar, decido entre citar sem página ou indicar a
  versão do preprint.
- **Corbett e Anderson:** o ano de 1995 da 2.9 confere com o Crossref (v. 4, n. 4).

### Impacto medido

- **2.1, 291:** a frase "A arquitetura existente já resolve o contexto… (TRAILUP, 2026a)" sai. TRAILUP,
  2026a continua citado em outros lugares, então a referência fica.
- **2.9:** cita Corbett e Anderson (1995). A 2.2 passa a apontar para ela. Sem conflito.
- **Seção 8.2:** a referência só existe se o item 1 for aprovado. Se não for, o texto fica "(capítulo 7)".
- **Lista de referências:** oito entradas novas, em ordem alfabética.
- **Quadros 45 e 46 (Evidence Base):** as fontes novas não entram neles. São fundamentação, e não
  documentos da triagem.
- **Afirmações de efeito:** o capítulo 2 passa a ter números de efeito de tutores e de personalização,
  mas nenhuma frase os transfere para o TrailUp. A seção 8.5 (futura 7.5) não precisa mudar.

---

## Ordem de aplicação sugerida (rodada 12)

1. Os itens 2 a 7 primeiro: são trocas pontuais e não mexem na numeração.
2. Por último, o item 1 (movimentação do capítulo e renumeração de seções e quadros).
3. Com tudo aplicado, a conferência de sempre: as menções a "Quadro N", "seção N.N" e "capítulo N"
   contra as legendas e os títulos; SEQ; abertura no Word.

Antes de aplicar, confirmo se você aceitou alterações no Drive depois das 22:52 de 05/12. Se aceitou, a
rodada 12 parte dessa versão.
