# Plano de correção da monografia (05/12/2026)

**Base:** os achados de [`parecer-roteiro-de-revisao-2026-12-05.md`](parecer-roteiro-de-revisao-2026-12-05.md)
(G1 a G30), conferidos contra o repositório, o espelho, o `core-trailup`, os PDFs do Drive e as
páginas das fontes. **Nada foi aplicado ainda.** Cada correção tem um ID (C01, C02…): marque
**Aprovado**, **Ajustar** (com o que mudar) ou **Recusado**.

**Arquivo-alvo:** "Monografia TrailUp - atualizada 2026-11-22.docx" no Drive, versão de 05/12 às
23:22 UTC. Antes de aplicar, confiro se ela continua sendo a atual.

**Como será aplicado:** igual à rodada 10. Script em `~/Documents/artigos/monografia-trailup/`,
alterações controladas com autoria "Claude (revisão de 05/12/2026, rodada 11)", validação de esquema,
conferência de que os 48 campos de quadro, os 20 de figura, as tabelas e as imagens continuam
intactos, e nova versão do mesmo arquivo no Drive. Nenhum documento novo. Os números de quadro
novos saem do campo SEQ, então "Quadro N" abaixo é provisório.

## Decisões já tomadas (05/12)

| Pergunta | Decisão |
|---|---|
| Quadro de requisitos no cap. 4 | Sim, de 15 a 20 requisitos, cada um com a verificação (C11) |
| Apêndice B | Trocar pelo cadastro real (C05) |
| RD-12 | Corrigir a monografia, abrir PR no Lab, reindexar e remedir (C01, F1 a F4) |
| Medição da recuperação | Repetir 5 vezes (F3) |

## O que foi conferido e onde

| Ponto | Fonte conferida | Resultado |
|---|---|---|
| Bergdahl et al. (2024) | PDF DAT-45 no Drive, resumo | "159 studies were included". O número 243 não aparece no artigo. **A 2.9 está certa e a RD-12 está errada** |
| Pashler et al. (2007), pré-perguntas | PDF DAT-21, recomendação 5a | "Level of evidence: Low". **"baixa" está certo, e "mínima" (GS-05) está errado** |
| Sienel, Münster e Zimmermann (2021) | PDF DAT-23 | Estudo 1 com 122 pessoas (questionário), estudo 2 com 19. O Quadro 2 está certo, mas a 3.1 omite o estudo 1 |
| Barata et al. (2014) | PDFs DAT-17 e DAT-25 | O texto (54 estudantes, quatro tipos, BrainHex) é do CHI PLAY, que é o que está nas Referências. O IJGBL (DAT-17) acha **três** tipos e não é citado. Não é preciso separar em 2014a e 2014b |
| Cadastro do aluno | `frontend/src/features/signup/cadastroAluno.ts` | Grava `modo_operacao` e `modo_resposta`. **A 5.7.1 está certa e o Apêndice B está errado** |
| Pesquisa com usuários de 2025 | `docs/tcc/fontes-drive/tcc1/projeto-de-ux.md` | Questionário com 50 alunos; teste moderado com 5 participantes; disciplina Fundamentos de UX; equipe de quatro pessoas, de 17/10/2025 em diante |
| Requisitos | `docs/tcc/modelagem/02-casos-de-uso.md` | 68 casos de uso especificados, com rastreabilidade para fluxo, dado e estado, mas não para teste |
| Modelo M2 | `Geisbelly/core-trailup`, `RELATORIO_M2.md` | EdNet KT3, 27.792 alunos, divisão por aluno 80/10/10, variáveis só anteriores à resposta, IC por bootstrap |
| Modelo de evasão | `core-trailup`, `sql/evasao.sql` | Regressão logística, painel aluno × semana do OULAD (564.006 linhas), validação entre coortes, AUC 0,767 ± 0,012 |
| Testes | Suítes rodadas em 05/12 em cópia limpa (`npm ci`) do commit 6350d3c6, o citado nas Referências | API 4.749 passaram e 1.632 pulados; console 2.629 passaram e 1 pulado; app 1.930 passaram e 1 pendente; microsserviço 553 passaram. Nenhuma falha |
| Versões | `Dockerfile`, `requirements.txt`, `package.json` da `main` | Python 3.12, Node 22, Expo SDK 54, React Native 0.81, React 18 (console) e 19 (app) |
| Linha de base da recuperação | Calculada do Quadro 48 (15 perguntas com 1 regra relevante e 15 com 2) | Ao acaso, com 12 regras e 3 resultados: recall@3 0,25, acerto@3 0,35, MRR 0,22 |
| Agregação do recall | `api/scripts/rag_avaliar_golden_set.py` | Média por pergunta (macro) |
| Lewis et al. (2020) | Página dos anais do NeurIPS, aberta no Chrome | URL confirmada |
| Fontes novas (C19, C30 a C33) | Crossref e arXiv, abertos no Chrome | Metadados conferidos (lista em E3) |

Uma observação sobre os testes: na cópia de trabalho, com o `node_modules` antigo, o console deu 26
falhas (MathJax e cópia do site). Na cópia limpa, nenhuma. Os números acima são os da cópia limpa.

---

## A. Correções de fato (fonte conferida)

### C01 · Quadro 46, RD-12 (G4)

- **Atual:** "DAT-45, revisão: 243 estudos de learning analytics em contextos formais de ensino superior, selecionados numa revisão sistemática"
- **Proposto:** "DAT-45, revisão: 159 estudos de learning analytics em contextos formais de ensino superior, incluídos numa revisão sistemática"
- **Evidência:** resumo do PDF DAT-45 ("159 studies were included for data extraction").
- **Junto:** F1 a F4 (repositório, índice e remedição).

### C02 · Quadro 48, GS-05 (G24)

- **Atual:** "O guia classifica a evidência para pré-perguntas como mínima e a evidência para quizzes que reexpõem conteúdo-chave como forte."
- **Proposto:** "O guia classifica a evidência para pré-perguntas como baixa e a evidência para quizzes que reexpõem conteúdo-chave como forte."
- **Evidência:** DAT-21, recomendação 5a, "Level of evidence: Low".
- **Mesmo erro em outro ponto (achado na medição de impacto):** a linha da RD-04 no Quadro 46 diz, na coluna de confiança, "baixa para pré-perguntas" e, no limite, "classifica como mínima a evidência para pré-perguntas". O limite passa a "classifica como baixa". No repositório, o mesmo trecho está em `regras-derivadas.md:55` e entra no F1.

### C03 · Quadro 46, RD-09 (G24)

- **Atual:** "Num estudo posterior do mesmo grupo, com 59 estudantes dos anos finais do ensino fundamental, …"
- **Proposto:** "Num estudo posterior do mesmo grupo, com 59 estudantes de 14 e 15 anos, …"
- **Motivo:** a 3.1 usa a idade, e a equivalência de série entre o sistema francês e o brasileiro não
  é exata. A idade é o dado que o artigo dá. Vai junto no F1 (a RD-09 também está no índice).

### C04 · 3.1, parágrafo de Sienel (G25)

- **Atual:** "Em aplicativos de exercício físico, Sienel, Münster e Zimmermann (2021) usaram o BrainHex para prever a preferência por elementos de gamificação: no segundo estudo, com 19 pessoas, a previsão acertou…"
- **Proposto:** "Em aplicativos de exercício físico, Sienel, Münster e Zimmermann (2021) compararam quatro tipologias, entre elas o BrainHex, num questionário respondido por 122 pessoas, e depois usaram o BrainHex para prever a preferência por elementos de gamificação: no segundo estudo, com 19 pessoas, a previsão acertou…"

### C05 · Apêndice B (G12)

- **Quadro 35, atual:** variáveis propostas (curso/semestre, formatos preferidos, rotina, autopercepção, elementos de gamificação, objetivo, tópico).
- **Quadro 35, proposto ("Dados coletados no cadastro do aluno"):**

  | Bloco | Dado | Tipo | Uso no sistema |
  |---|---|---|---|
  | Identificação | Nome e apelido | Texto | Exibição; o apelido aparece aos colegas |
  | Idade | Data de nascimento | Data | Decide o acesso à IA (só maiores de 18) e o consentimento do responsável |
  | Consentimentos | Telemetria, pesquisa e, para menor, responsável | Escolha por finalidade | Liga ou desliga a coleta de cada finalidade |
  | Preferência de estudo | Ordem entre teoria e questões (conteúdo primeiro, pergunta primeiro, misto, perguntas no final) | Categórica | Onde as atividades entram no percurso |
  | Preferência de estudo | Retorno depois do erro (imediato ou reflexivo) | Categórica | Correção na hora ou dica com nova tentativa |
  | Perfil | Questionário de 32 itens e ordenação forçada | Escala 0 a 5 e ordenação | Vetor de afinidades dos sete perfis (seção 5.3) |

- **Último parágrafo, atual:** "…reúne a data de nascimento, …, os consentimentos … e o questionário BrainHex de 32 itens … As preferências de formato não são perguntadas no cadastro: são observadas pelo uso e oferecidas como escolha a qualquer momento."
- **Último parágrafo, proposto:** "No sistema implementado, o cadastro reúne os dados do Quadro 35. As duas preferências de estudo decidem a posição das atividades e o tipo de retorno depois do erro, e não o formato do material: texto, áudio e apresentação ficam disponíveis a todos, e a ordem sugerida sai do motor de regras (seção 5.3)."
- **Título e legenda (achado na medição de impacto):** o apêndice se chama "Formulário inicial e
  variáveis de personalização" e o Quadro 35, "Variáveis do formulário inicial". Com o conteúdo
  novo, passam a "APÊNDICE B – DADOS DO CADASTRO DO ALUNO" e "Quadro 35 – Dados coletados no
  cadastro do aluno". O sumário e a lista de quadros mudam juntos (no Word, H). O Apêndice B não é
  chamado em nenhum ponto do corpo, então nenhuma outra frase muda.
- **Antes de aplicar:** a frase "o formulário inicial deve ser pequeno…" e o parágrafo do "estilo de aprendizagem" ficam. Os rótulos das opções vêm do código e do texto da 5.7.1, que já os descreve.

### C06 · 8.3, alínea c (G15)

- **Atual:** "o Guia e a Lumi da conta dele conhecem o roteiro e as anotações"
- **Proposto:** "o Guardião e a Lumi da conta dele conhecem o roteiro e as anotações"

### C07 · 1.1, 3º parágrafo (G21)

- **Atual:** "Ele reúne quatro serviços: o servidor que orquestra a IA, o console web do professor, um microsserviço que gera o material multimídia e o aplicativo do aluno, distribuído pela Google Play em teste fechado; um quinto serviço, o BrainHexPDF, gera as apresentações."
- **Proposto:** "Ele reúne dois clientes, o console web do professor e o aplicativo do aluno, distribuído pela Google Play em teste fechado, e três serviços de backend: o servidor que orquestra a IA, o microsserviço que gera o material multimídia e o BrainHexPDF, que gera as apresentações. O banco concentra a lógica de negócio."
- **Motivo:** fica igual à contagem da 5.2.

### C08 · Aspas simples retas (G29)

Trocar por aspas duplas curvas: 7.5 (“mais interação” e “mais aprendizagem”), Apêndice B
(“estilo de aprendizagem”) e Apêndice L (a pergunta “o aluno está frustrado?” e a consulta
reformulada).

### C09 · Quadro 21, H2 sem H1 (G26)

- **Proposto:** renomear H2 para **H1** no Quadro 21 (única ocorrência).
- **Decidido (você deixou a meu critério):** **H1**. É a única hipótese do quadro (as outras linhas
  são PR1 e PR2, perguntas), e "H2" só aparece nessa linha do documento inteiro, então a troca não
  afeta nenhuma outra menção.

### C10 · Quadro 2, Sienel (G25)

Sem mudança no quadro ("122 e 19" está certo). C04 resolve.

---

## B. Método e resultados

### C11 · Requisitos do sistema, no novo Apêndice M (G2)

**Decidido:** o quadro vai para um apêndice novo, o **Apêndice M – Requisitos do sistema e verificação**,
depois do L. No corpo, a seção 4.9 (C15) diz de onde os requisitos saíram e remete ao apêndice.
O quadro entra como Quadro 49, depois de todos os existentes, e não renumera nenhum. Texto de abertura do apêndice:

> Os requisitos foram derivados da pesquisa com usuários de 2025 (seção 4.3), das regras extraídas da
> literatura (capítulo 6) e das decisões de projeto registradas no repositório, e foram especificados em
> 68 casos de uso (TRAILUP, 2026a). O Quadro N reúne os que sustentam a pergunta desta pesquisa e diz,
> para cada um, como ele foi verificado. É contra eles que a seção 8.2 responde à QP2.

**Quadro N – Requisitos e verificação** (a coluna "Verificação" cita o arquivo de teste; os números
das suítes estão em C18):

| ID | Requisito | Origem | Verificação |
|---|---|---|---|
| RF01 | O cadastro calcula o vetor de afinidades dos sete perfis a partir de 32 itens e da ordenação forçada, com soma 100 | UC01; Projeto de UX | `brainhexScoring.test.ts`, `brainhexInstrumento.test.ts`, `brainhexOrdenacao.test.ts` |
| RF02 | A matrícula enfileira, pelo banco, o material-base dos perfis do aluno que a turma ainda não tem | UC03 | `test_base_so_perfis_da_turma.py`, `test_migration_matricula_pelo_banco.py` |
| RF03 | O material-base é gerado por tópico e por perfil presente na turma, e não para os sete perfis | Decisão 3 do projeto | `test_base_so_perfis_da_turma.py` |
| RF04 | Salvar conteúdo enfileira a regeração do que mudou, sem chamada do console à API | UC21 | `test_e2e_tentativas_no_editor.py` |
| RF05 | O aluno só recebe material personalizado aprovado pelo professor | UC23; seção 2.11 | `test_e2e_aprovacao_do_personalizado.py`, `test_aprovacao_personalizado_api.py` |
| RF06 | Uma nova tentativa de geração retoma só a parte que falhou | Decisão 6 do projeto | `mediaResume.test.ts` (microsserviço) |
| RF07 | O motor de sugestão ordena os formatos por regras e grava a regra, a fonte e a confiança de cada decisão | Capítulo 6 | `test_sugestao_material.py`, `test_sugestao_ciclo.py` |
| RF08 | A telemetria envia o tempo de cada lote, e o tempo de estudo é a soma do tempo ativo por escopo | UC04 | `cicloSessao.test.ts`, `test_e2e_tempo_ativo_fonte_unica.py` |
| RF09 | O Guardião responde sem entregar o gabarito | UC07 | `test_guardrails.py`, casos de `tests/avaliacao` |
| RF10 | O professor vê os alunos em risco e os fatores que o dispararam | UC40 | `test_e2e_risco_de_reprovacao.py`, `test_e2e_motivo_do_risco_de_abandono.py` |
| RF11 | A coorte do estudo é registrada antes da coleta e trava quando a data de corte chega | UC41; capítulo 7 | `test_e2e_estudo_coorte.py`, `test_migration_estudo_coorte.py` |
| RF12 | O avaliador da fase 1 recebe acesso, turma própria e roteiro | Seção 7.2 | `test_migration_pesquisa_avaliadores.py` |
| RF13 | O RAG recupera as regras derivadas com filtro de escopo | Capítulo 6 | `test_rag_corpus.py`; medição da seção 4.7 |
| RNF01 | O aluno lê só o próprio dado e o da sua turma; o professor, só o das turmas dele (RLS) | LGPD; seção 5.8 | `test_migration_topico_aluno_rls.py` e os testes de RLS com papel real |
| RNF02 | Filas, agendamentos, progresso e autorização ficam no banco, e a API só no que envolve modelo | Regra de fronteira | Testes de migração das filas (`test_migration_matricula_pelo_banco.py`); o efeito sobre a disponibilidade não foi medido |
| RNF03 | Só maiores de 18 anos usam a IA; sem data de nascimento, vale a regra do menor | GOOGLE (2026a) | `test_roteamento_ia_menores.py` |
| RNF04 | A imagem da câmera não é gravada nem enviada a terceiros, e a câmera vem desligada | LGPD | `test_telemetria_sanitiza_camera.py`, `cameraDesligadaPorPadrao.test.ts` |
| RNF05 | O progresso do tópico é calculado só pelo banco | Decisão 5 do projeto | `test_migrations_progresso_no_banco.py` |
| RNF06 | As cores dos perfis atingem o contraste do nível AAA da WCAG | W3C | `personalizacaoFallback.test.ts`, `contrasteTokens.test.ts` |

- **Antes de aplicar:** confiro em cada arquivo citado que há teste do comportamento escrito na
  linha (vários já conferi pelos nomes dos testes; os de RLS e de contraste ainda vou abrir).

### C12 · 4.1, 1º parágrafo: abordagem e procedimentos (3.1 do parecer)

- **Acrescentar ao fim:** "Quanto à abordagem, a pesquisa é qualitativa na análise da literatura e
  quantitativa na verificação técnica (testes e medição da recuperação). Quanto aos procedimentos, é
  bibliográfica na construção da Evidence Base e documental na verificação do sistema, que se apoia no
  repositório e no histórico de pull requests."

### C13 · 4.2: etapas ligadas à DSR (3.1 do parecer)

- **Mudou depois da medição de impacto:** um quadro novo na 4.2 renumeraria os Quadros 3 a 48 e
  deixaria erradas cerca de 120 chamadas "Quadro N" escritas à mão no texto (ver a seção I). Por isso
  a ligação vira um parágrafo, sem quadro, com o mesmo conteúdo da tabela abaixo:

  > "As etapas seguem as atividades da Design Science Research (PEFFERS et al., 2007). O problema e a
  > motivação estão nas seções 1.1, 1.2 e 4.3; os objetivos da solução, nas seções 1.4 e 1.5 e nos
  > requisitos do Apêndice M; o projeto e o desenvolvimento, nos capítulos 5 e 6; a demonstração, na
  > implantação em produção e na turma de demonstração (seções 5.1 e 8.3); a avaliação, nos testes
  > contra os requisitos e na medição da recuperação (seções 4.7, 8.1 e 8.2), com o uso em sala
  > proposto no capítulo 7; e a comunicação, nesta monografia e na documentação pública do projeto."

- Tabela de referência (não entra no documento):

  | Atividade | O que foi feito | Onde |
  |---|---|---|
  | Identificar o problema e motivar | Problema e QPs; pesquisa com usuários de 2025 | 1.1, 1.2, 4.3 |
  | Definir os objetivos da solução | Objetivos e requisitos | 1.4, 1.5, 4.x (C11) |
  | Projetar e desenvolver | Sistema; análise da literatura e regras derivadas | Capítulos 5 e 6 |
  | Demonstrar | Implantação em produção e turma de demonstração | 5.1, 8.3 |
  | Avaliar | Testes contra os requisitos e medição da recuperação; o uso em sala fica proposto | 4.7, 8.1, 8.2, capítulo 7 |
  | Comunicar | Monografia e documentação pública | TRAILUP (2026b) |

- A lista atual da 4.2 fica, depois do quadro. A pesquisa e o teste de 2025 passam para um item
  "Antecedentes (2025)" (G23).

### C14 · 4.3: pesquisa com usuários (G23, 3.1 do parecer)

- **Título, atual:** "4.3 Pesquisa inicial de mercado". **Proposto:** "4.3 Pesquisa inicial com usuários".
- **1º parágrafo, atual:** "A pesquisa inicial de mercado foi feita em 2025, na disciplina de UX, com questionário a estudantes de graduação, observação em aulas, análise de perfis de jogador por BrainHex e diário de campo (FEITOSA MORAES et al., 2025)."
- **Proposto:** "A pesquisa inicial com usuários foi feita a partir de outubro de 2025, na disciplina de Fundamentos de UX, por uma equipe de quatro estudantes da qual a autora fazia parte. Ela reuniu um questionário respondido por 50 estudantes de graduação, observação em aulas, análise de perfis de jogador por BrainHex, diário de campo e um teste moderado de usabilidade do protótipo com cinco participantes (FEITOSA MORAES et al., 2025)."
- **Também, todos os pontos (medidos):** 1.2 (linha "a pesquisa de mercado de 2025 s…"), 4.1
  ("pesquisa exploratória"), 4.3 (dois parágrafos), legenda do **Quadro 3** ("Achados da pesquisa
  inicial de mercado…" → "Achados da pesquisa inicial com usuários…"), 4.8 ("levantamento de UX"),
  7.7 ("pesquisa de mercado de 2025") e as entradas da 4.3 e do Quadro 3 no sumário e na lista de
  quadros. A linha de 2025 no Quadro 42 (Apêndice J) é registro histórico e fica.
- **Decidido:** pode dizer que foi trabalho em equipe.

### C15 · Nova seção 4.9 "Materiais e ambiente" (3.2 do parecer)

- **Posição:** depois da 4.8, para não renumerar as seções 4.4 a 4.8 (17 chamadas "seção 4.x" no
  texto). O quadro de versões vai para o Apêndice M, como Quadro 50, pelo mesmo motivo de C13. A
  4.9 tem dois parágrafos: o texto abaixo e a frase de C11 sobre os requisitos.

> **Quadro N – Tecnologias e versões**
>
> | Componente | Linguagem e ambiente | Bibliotecas principais (versão mínima declarada) |
> |---|---|---|
> | API | Python 3.12, contêiner `python:3.12-slim` | FastAPI 0.115, LangGraph 0.2, Pydantic 2.7, Alembic 1.13, asyncpg 0.29, scikit-learn 1.4, ONNX Runtime 1.18, OpenCV 4.9 |
> | Microsserviço | Node 22, contêiner `node:22-slim` | TypeScript 5.8, cliente Supabase 2.103 |
> | Console | Vite 5 e React 18 | TypeScript 5.8, cliente Supabase 2.86 |
> | Aplicativo | Expo SDK 54, React Native 0.81, React 19 | TypeScript 5.9, cliente Supabase 2.76 |
> | Banco | PostgreSQL 17 no Supabase | `pg_cron`, `pg_net` |
> | Hospedagem | API e microsserviço em contêineres no Dokploy, numa VPS; console na Vercel; arquivos no Cloudflare R2 | — |
> | Modelos | Quadro 11 | — |
>
> Fonte: arquivos de dependência do repositório (TRAILUP, 2026a).

- **Texto antes do quadro:** "As versões são as mínimas declaradas nos arquivos de dependência; a
  imagem publicada resolve a versão no momento da construção. Os testes da seção 8.2 rodaram com as
  dependências travadas nos arquivos de bloqueio do console, do aplicativo e do microsserviço."
- **Decidido:** sem CPU e memória; a linha fica só com "VPS".

### C16 · 4.7: linha de base, agregação e quem marcou a relevância (G11)

- **Acrescentar ao 2º parágrafo:** "O recall e o MRR são médias por pergunta. O MRR segue a
  definição de Craswell (2009), limitada aos três primeiros resultados. Como referência, uma busca que
  devolvesse três regras ao acaso, entre as 12, teria recall esperado de 0,25, acerto@3 de 0,35 e MRR
  de 0,22, calculados a partir do número de regras relevantes de cada pergunta do Quadro 48."
- **Trocar a última frase do 2º parágrafo** ("Cada medição é uma execução única…") por, depois do F3:
  "A busca não é determinística; por isso cada medição foi repetida cinco vezes, e a seção 8.1 relata
  a média e a variação."
- **Acrescentar ao 1º parágrafo (corrigido depois de ler o script):** "Ninguém marcou as regras
  relevantes uma a uma: cada pergunta traz as fontes aceitáveis, escritas junto com ela, e é relevante
  toda regra derivada de uma dessas fontes. Como regras e perguntas saíram dos mesmos documentos e
  foram redigidas pelo mesmo agente, elas compartilham vocabulário, o que favorece a recuperação."
- **Sua verificação:** a lista das 30 perguntas com as fontes aceitáveis e as regras que saem delas
  está na seção J. Se você mudar alguma fonte aceitável, o recall muda e entra no F3.

### C17 · 5.5: como os modelos foram treinados (G7)

- **Acrescentar ao parágrafo do modelo de evasão, depois de "(KUZILEK; HLOSTA; ZDRAHAL, 2017)":**
  "O modelo foi ajustado num painel aluno × semana do OULAD (564.006 linhas) e validado entre coortes:
  treinado em três das quatro ofertas do curso e testado na quarta, a AUC variou de 0,757 a 0,783,
  com média de 0,767 ± 0,012."
- **Acrescentar ao parágrafo do M2, depois de "(CHOI et al., 2020)":** "Os dados são 6,5 milhões de
  respostas de 27.792 alunos, divididos por aluno em treino, validação e teste (80%, 10% e 10%), de
  modo que o teste só tem alunos que o modelo não viu; cada variável usa apenas o que aconteceu antes
  da resposta prevista."
- **Acrescentar a definição, na primeira ocorrência de AUC:** "A AUC é a probabilidade de o modelo
  dar valor maior a um caso positivo do que a um negativo, escolhidos ao acaso (0,5 é o acaso), e o
  erro de calibração esperado é a diferença média entre a probabilidade prevista e a frequência
  observada."
- **Fonte nova:** o repositório de pesquisa (E3, TRAILUP 2026c). Ele também é privado: entra no
  limite de reprodutibilidade (C25).

### C18 · 8.2: testes por suíte, na mesma data (G8)

- **Atual:** "Nas verificações registradas nos pull requests de novembro de 2026, a suíte da API passou com 3.894 testes e a do console com 1.675, e as regras que dependem do banco foram testadas contra PostgreSQL local, com a RLS lida pelos papéis reais (Apêndice I)."
- **Proposto:** "As suítes foram executadas de novo em 5 de dezembro de 2026, numa cópia limpa da versão citada do repositório (commit 6350d3c6), sem nenhuma falha: na API, 4.749 testes passaram e 1.632 foram pulados; no console, 2.629 passaram e 1 foi pulado; no aplicativo, 1.930 passaram e 1 está marcado como pendente; no microsserviço, 553 passaram. Os testes pulados da API exigem um ambiente que a execução comum não tem: quase todos são testes de ponta a ponta que só rodam contra um banco PostgreSQL descartável, apontado por variável de ambiente, e os demais precisam de Docker, dos arquivos dos modelos de expressão ou do repositório de pesquisa.
- **Levantamento dos pulados (relatório do pytest, `-rs`):** 1.468 por falta do banco descartável
  (retenção 1.241, cuidado 32, consentimento 27, chat 25, e2e geral 31, KPIs 15, outros), 98 por
  falta de Docker, 2 pelos modelos ONNX e 1 pelo `core-trailup`. O agrupamento soma 1.472; os outros
  160 ainda não atribuí a um motivo e confiro antes de aplicar.
- **E2e rodados em 05/12 (autorizado):** o código dos e2e recusa banco hospedado (cria e apaga um banco
  por teste), então rodaram num Postgres 17.6 local e descartável, no Docker, sobre a mesma cópia limpa.
  Resultado: 6.329 passaram, 3 pulados (modelos ONNX e `core-trailup`), **2 falharam** e 47 deram erro de
  preparo. Dos 1.632 antes pulados, 1.580 passaram.
  - Os 47 erros são de ambiente: os e2e de economia e de KPIs esperam um banco já migrado com o schema
    de produção e o `auth` do Supabase (`scripts/e2e_economia/README.md`), e o Postgres puro não tem
    `auth.users` nem `eventos_pontuacao`.
  - As 2 falhas **não investiguei a fundo e não posso dizer que são de ambiente**:
    `test_e2e_missao_desafio_responder::test_turma_retida_pelo_estudo_esconde_e_recusa` (o aluno da turma
    retida não vê a missão que deveria ver) e `test_e2e_notificacao_rotina_com_o_topico_do_aluno` (o texto
    da rotina gravado difere do esperado).
- **Texto proposto para a 8.2, com isso:** acrescentar "Numa segunda execução, com os testes de ponta a
  ponta apontados para um PostgreSQL local descartável, 1.580 dos testes antes pulados passaram; 47 não
  puderam rodar por exigirem o esquema completo do Supabase e 2 falharam (missão em turma retida pelo
  estudo e texto da rotina de notificação), registrados como pendência." A decisão de citar as 2 falhas
  é sua (pergunta no chat). As regras que dependem do banco também foram testadas contra PostgreSQL local, com a RLS lida pelos papéis reais (Apêndice I). O Quadro N (seção 4.x) diz que teste verifica cada requisito."
- **Abrir a 8.2 com o critério:** "Viabilidade técnica, aqui, é cumprir os requisitos do Quadro N
  (seção 4.x), cada um conferido pela verificação indicada."

### C19 · 5.3: escores ipsativos (G10)

- **Acrescentar depois de "O resultado é um vetor de afinidades inteiras que somam 100 entre os sete perfis.":**
  "A centragem pela média do respondente, a ordenação forçada e a soma fixa tornam os escores
  ipsativos: um perfil só sobe se outro desce, e o vetor compara as preferências de um mesmo aluno, e
  não alunos entre si (BARON, 1996). Esse formato também tende a aproximar as afinidades, o que
  contribui para o que se observa na base atual (capítulo 9, item h)."
- **Capítulo 9, item h, acrescentar:** "em parte por construção do instrumento, cujos escores são ipsativos (seção 5.3)".

### C20 · 8.1: linha de base e confirmação da literatura (G11, 9 do parecer)

- **Parágrafo dos limites, atual:** "Com 12 arquivos curtos e três resultados por busca, um recall alto é esperado e mede pouco: …"
- **Proposto:** "Com 12 arquivos curtos e três resultados por busca, um recall alto é esperado e mede pouco: ao acaso, a busca já teria recall de 0,25, acerto@3 de 0,35 e MRR de 0,22 (seção 4.7). O resultado indica que a busca encontra a regra certa no corpus atual, e não avalia um RAG em escala."
- Os números medidos (0,87, 0,97, 0,89) mudam para a média das cinco execuções depois do F3.
- **Parágrafo do resultado negativo, acrescentar:** "Esse resultado confirma o que Brown (2023) e
  Newton e Salvi (2020) relatam; o que este trabalho acrescenta é a consequência no sistema (Quadro 32)."

### C21 · 5.6: "entre 20% e 80%" sem método (G7, M4 de 02/12)

- **Decidido:** tirar o número.
- **Atual:** "…chegou a ser gravada em funções de agregação e fazia sumir entre 20% e 80% do tempo de estudo."
- **Proposto:** "…chegou a ser gravada em funções de agregação e fazia sumir parte do tempo de estudo de cada sessão em que algum envio falhava."

---

## C. Conclusão e limitações

### C22 · Capítulo 10, último parágrafo (G9)

- **Atual:** "Nele, a IA amplia o que o professor consegue produzir e acompanhar sem tomar dele a decisão sobre o material personalizado que chega ao aluno."
- **Proposto:** "Nele, a IA pode ampliar o que o professor produz e acompanha sem tomar dele a decisão sobre o material personalizado que chega ao aluno; se isso acontece, e a que custo de revisão, é pergunta da fase 1."

### C23 · Capítulo 10, 3º parágrafo: fronteira (G9)

- **Acrescentar depois de "…leva filas, agendamentos, pontuação, notificações, progresso e autorização para o banco":** ", cujo efeito sobre a disponibilidade ainda não foi medido (seção 8.5)"

### C24 · Capítulo 10, 2º e 5º parágrafos (12 do parecer)

- **2º parágrafo, acrescentar depois de "…teve a recuperação medida":** ", num corpus de 12 regras em que o acaso já recupera parte delas,"
- **5º parágrafo, atual:** "tem a base implementada"; **proposto:** "tem a base implementada, sem o grupo e a retenção por aluno (Quadro 29)"

### C25 · Capítulo 9: limitações novas (11 do parecer)

Acrescentar, depois da última alínea:

- "a mesma pessoa projetou e desenvolveu o sistema, escolheu e decidiu a literatura e aprovou as
  regras derivadas; a análise mascarada prevista na seção 7.5 só vale para a fase 2;"
- "as regras derivadas e as perguntas de referência foram redigidas pelo mesmo agente de IA, a partir
  dos mesmos documentos, o que favorece a medição da recuperação;"
- "o código foi revisado pela autora, sem revisão humana independente, e parte dele foi escrita com
  agentes de IA;"
- "o sistema depende de modelos proprietários cujo comportamento e preço mudam sem aviso, e o
  repositório do sistema e o de pesquisa são privados, o que limita a reprodução por terceiros;"
- "1.632 testes da API são pulados fora do ambiente com banco de teste (seção 8.2)."

### C26 · Capítulo 10, abrir cada contribuição pela QP (7 do parecer)

- 2º parágrafo: "A principal contribuição é de evidência." → "Quanto à QP1, a principal contribuição é de evidência."
- 3º: "A segunda contribuição é de engenharia." → "Quanto à QP2, a segunda contribuição é de engenharia."
- 4º: "A terceira contribuição é a preparação…" → "Quanto à QP3, a terceira contribuição é a preparação…"
- 5º: "A quarta contribuição é de método." → "Quanto à QP4, a quarta contribuição é de método."
- **Não mexo** na ordem nem no "principal": isso é G6, que espera o orientador.

---

## D. Termos e forma

### C27 · Termos (G15)

| Variação atual | Fica | Ocorrências |
|---|---|---|
| "Guia" (para o Guardião) | Guardião | 1 (C06) |
| "pesquisa de mercado", "levantamento de UX", "pesquisa exploratória" (para a de 2025) | pesquisa com usuários de 2025 | 4 |
| "golden set" (Quadro 44) | perguntas de referência | 1 |
| "estudo de efetividade" | estudo em sala (fase 2) | 3 |
| "piloto" | fica onde é o desenho do estudo (piloto de 6 a 8 turmas) e vira "estudo em sala" onde é sinônimo | 28, uma a uma |
| "curadora" | "autora"; a atividade vira "curadoria feita pela autora" | 8 linhas |

- **Decidido:** "curadora" sai. Onde o texto fala da pessoa, fica "autora" ("a decisão da autora");
  onde fala da atividade, fica "curadoria feita pela autora". As 8 linhas, uma a uma: 4.6 (718), 6.4
  (1273), 8.1 (1652, duas vezes), limitação n (1756), Quadro 42 (2208), Apêndice L (2315), Quadro 44
  (2322) e nota do Quadro 45 (2388). No Quadro 44, a célula "28 pela curadora antes do parecer" vira
  "28 pela autora antes do parecer".

### C28 · Jargão (G16)

- **5.5:** "O modelo de evasão do core-trailup" → "O modelo de evasão, desenvolvido no repositório de pesquisa do projeto (TRAILUP, 2026c),"
- **5.4, "encanamento":** troco pela expressão do próprio parágrafo, "operações sem modelo de linguagem (filas, agendamentos, contadores)". Confiro a frase inteira antes.
- **M2 (conferido no repositório de pesquisa, que tem as pastas `m1_estado_de_estudo` e
  `m2_knowledge_tracing`):** na primeira ocorrência (Quadro 9, 5.5), "o M2, segundo módulo do
  repositório de pesquisa, que estima o domínio do aluno (knowledge tracing)".
- **Lumi:** no Quadro 5, "a Lumi, assistente do professor (seção 5.4)".

### C29 · 1.7, 3º parágrafo (1 do parecer)

- **Atual:** frase com "desde 4 de novembro de 2026" e "decisão registrada da autora".
- **Proposto:** "A IA só é acionada para maiores de 18 anos, condição dos termos da API Gemini (GOOGLE, 2026a); menores usam o material-base." Confiro o texto exato antes.

---

## E. Fundamentação e referências

### C30 · 2.8, novo parágrafo no fim: expressão facial (G7, prompt 8)

> "Estimar emoção a partir do rosto tem um limite próprio. Uma revisão ampla mostra que as mesmas
> configurações faciais não correspondem de forma confiável às mesmas emoções entre pessoas e
> contextos, e que o que um classificador reconhece é o movimento do rosto, e não o estado emocional
> (BARRETT et al., 2019). Por isso o TrailUp chama a saída do classificador de expressão (seção 5.5)."

### C31 · 2.9, novo parágrafo: estimativa de domínio (prompt 8)

> "A estimativa do que o aluno já domina tem uma linha própria de pesquisa, o rastreamento do
> conhecimento (knowledge tracing), que atualiza a probabilidade de domínio de cada habilidade a cada
> resposta (CORBETT; ANDERSON, 1995). O estágio de desempenho do TrailUp segue essa ideia com uma
> regra de pesos fixos, sem estimar os parâmetros (seção 5.5)."

### C32 · 5.7.3: quem faz o quê na proteção do gabarito, e o viés do juiz (prompt 8)

- **Decidido:** citar o viés do juiz e dizer qual modelo faz cada etapa.
- **Conferido no código** (`app/agent/graph/guardrails.py`, `app/services/llm.py`, `app/core/settings.py`):
  1. a **verificação determinística** procura a resposta esperada no texto, sem modelo;
  2. o **gemini-decision-1** (Google) estima a probabilidade de a fala entregar a resposta por outras palavras; fora do ar, a fala segue;
  3. o **juiz** é uma segunda chamada ao modelo padrão da API, o **gemini-3.6-flash** (com modelos de reserva da mesma família se ele não responder). Ele recebe o material e o gabarito e aprova ou reprova a fala; fora do ar, a fala não chega ao aluno e vale a resposta de reserva.
  4. quem **fala** com o aluno é o gemini-3.6-flash sem RAG e o gpt-4o-mini com RAG (como a 6.7 já diz).
- **Atual (5.7.3):** "…Desde 24 de novembro de 2026, um modelo classificador, o gemini-decision-1, estima também a probabilidade de a fala entregar a resposta por outras palavras; se ele não responder, a fala segue adiante. Por fim, um modelo juiz, com o gabarito à vista, julga se a orientação o revela (Apêndice I)."
- **Proposto:** "…Por fim, um modelo juiz, o mesmo gemini-3.6-flash, recebe o material e o gabarito e aprova ou reprova a orientação: reprova a que revela a resposta, a que não se apoia no material do tópico e a que concorda com um erro do aluno; se ele não responder, a orientação não chega ao aluno e vale a resposta de reserva (Apêndice I). Usar um modelo para julgar outro tem vieses conhecidos: o juiz tende a preferir respostas mais longas, a ser influenciado pela ordem em que as recebe e a favorecer textos produzidos por ele mesmo (ZHENG et al., 2023). O último pesa aqui, porque sem RAG o juiz e o Guardião são o mesmo modelo. Por isso o juiz não é a única barreira: a verificação determinística vem antes e não depende de modelo."
- **Limitação nova (entra em C25):** "o juiz da conversa é do mesmo modelo que o Guardião sem RAG, e a taxa de acerto dele não foi medida;"
- **Fonte:** o resumo do artigo no arXiv, aberto em 05/12, cita os vieses de posição, de verbosidade e de autofavorecimento.

### C33 · Referências novas (conferidas)

- BARON, Helen. Strengths and limitations of ipsative measurement. **Journal of Occupational and Organizational Psychology**, \[s. l.\], v. 69, n. 1, p. 49-56, 1996. DOI: https://doi.org/10.1111/j.2044-8325.1996.tb00599.x.
- BARRETT, Lisa Feldman; ADOLPHS, Ralph; MARSELLA, Stacy; MARTINEZ, Aleix M.; POLLAK, Seth D. Emotional expressions reconsidered: challenges to inferring emotion from human facial movements. **Psychological Science in the Public Interest**, \[s. l.\], v. 20, n. 1, p. 1-68, 2019. DOI: https://doi.org/10.1177/1529100619832930.
- CORBETT, Albert T.; ANDERSON, John R. Knowledge tracing: modeling the acquisition of procedural knowledge. **User Modeling and User-Adapted Interaction**, \[s. l.\], v. 4, n. 4, p. 253-278, 1995. DOI: https://doi.org/10.1007/BF01099821.
- CRASWELL, Nick. Mean reciprocal rank. In: LIU, Ling; ÖZSU, M. Tamer (ed.). **Encyclopedia of database systems**. Boston: Springer, 2009. p. 1703. DOI: https://doi.org/10.1007/978-0-387-39940-9_488.
- ZHENG, Lianmin et al. Judging LLM-as-a-judge with MT-Bench and Chatbot Arena. In: CONFERENCE ON NEURAL INFORMATION PROCESSING SYSTEMS, 37., 2023, New Orleans. **Datasets and Benchmarks Track**. 2023. Disponível em: https://arxiv.org/abs/2306.05685. Acesso em: 5 dez. 2026.
- TRAILUP. **core-trailup**: módulos de pesquisa, scripts de treino e relatórios dos modelos. 2026c. Repositório privado.

Observações: o Crossref registra Corbett e Anderson em 1995 (o volume 4 é de 1994–1995; muita gente
cita 1994). Os editores do Craswell (Liu e Özsu) e a cidade da NeurIPS ainda vou conferir na página da
editora antes de aplicar.

### C34 · LEWIS et al. (2020) (G28)

- **Acrescentar:** "Disponível em: https://proceedings.neurips.cc/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html. Acesso em: 5 dez. 2026."

### C35 · Padrão da lista de referências (G28)

- **Decidido:** ABNT NBR 6023:2018.
- **Varredura das 75 referências (feita):** a lista já segue a norma quase toda. Dos 42 periódicos, 34
  têm "[s. l.]" e 5 trazem a cidade porque a fonte a informa (Alexandre e Coluci, Rio de Janeiro; Ji et
  al., New York; Lourenço et al., Chía; Mawson e Kang, Basel; Rodrigues et al., Petrolina), o que a norma
  manda fazer. O parecer de 05/12 tratou isso como mistura de padrões; não é. Os DOIs já estão no
  formato "DOI: https://doi.org/…", e todo "Disponível em" tem "Acesso em".
- **O que muda:**
  - tirar os < > de três URLs (a forma com < > é da edição de 2002):
    - EDUCATION ENDOWMENT FOUNDATION (2025): "Disponível em: <https://d2tic4wvo1iusb…v.2.2.0.pdf>." → "Disponível em: https://d2tic4wvo1iusb…v.2.2.0.pdf.";
    - FORTIM et al. (2016): "<https://www.sbgames.org/sbgames2016/downloads/anais/157458.pdf>" → sem < >;
    - PASHLER et al. (2007): "<https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/20072004.pdf>" → sem < >;
  - LEWIS et al. (2020): acrescentar "Disponível em" e "Acesso em" (C34);
  - as referências novas de C33 entram no mesmo padrão.
- **Ficam como estão:** FEITOSA MORAES et al. (2025), GOTHELF e SEIDEN, WAZLAWICK e TRAILUP (2026a)
  não têm URL porque são documento não publicado, livros impressos e repositório privado.

### C36 · Quadro 45 e documentos "Só citação" (G20)

- **Mudou depois da medição de impacto:** criar o destino "Lido, não citado" mexeria em oito linhas
  do Quadro 45, no Quadro 20 e na frase da 4.6 que lista os destinos. Proposta mais leve: "Só
  citação" é o destino *permitido* do documento, e não a promessa de citá-lo. Acrescentar uma frase
  na nota do Quadro 45: "O destino diz como o documento pode ser usado; oito documentos com destino
  'Só citação' (DAT-07, 11, 15, 16, 20, 22, 30 e 46) não são citados no texto." (com aspas curvas)
- **Chamadas sem referência no Quadro 45:** tirar os parênteses ("Grosu, 2022"), para não virarem
  citação.

---

## F. Fora da monografia (repositório e RAG)

São pré-requisito de C01, C03 e da troca de números da C16 e da C20.

| ID | O que | Como | Efeito externo |
|---|---|---|---|
| F1 | Corrigir `docs/rag/regras-derivadas.md` (RD-12: 159; RD-09: idade) e o arquivo das perguntas de referência (GS-05: baixa) | Branch nova a partir da `main` do Lab, PR no Lab. **Sem merge** | Nenhum até o merge |
| F2 | Reenviar ao índice as regras alteradas | `python -m scripts.rag_indexar_corpus` sem `--aplicar` para ver o plano; com `--aplicar` depois do seu OK | Muda o Vector Store em uso pela produção. Usa a chave do RAG |
| F3 | Medir 5 vezes | `rag_avaliar_golden_set.py`, 5 execuções, 150 buscas; grava `docs/rag/avaliacao-retrieval-2026-12-05.md` com média e desvio | Usa o crédito da chave do RAG (conta de outra pessoa) |
| F4 | Ler e registrar a configuração de trechos e o modelo de embedding do Vector Store | Leitura pela API, no mesmo script | Nenhum |

- **Pergunta:** o F2 altera o índice da produção antes de o PR do F1 entrar na `main`. Prefere esperar
  o merge do F1 (e o sync do espelho) e só então reindexar?

---

## G. Espera o orientador (não aplico)

G3 e a 1.8 (organização do trabalho e posição do cap. 7); a redução dos 11 objetivos; G5 (lacuna da
3.4); G6 (ordem e "principal" das contribuições); G13 e G14 (Apêndices H e K não citados; o H tem a
linha "A API está hospedada no Render"); o parágrafo de custo; a expansão da 2.1 e da 2.2. Estão no
parecer de 05/12 com a sugestão de texto, para levar à conversa com ele.

## H. Depois de aplicar

- Atualizar o sumário e as listas no **Word** (G1), não no Docs, e conferir que os campos
  sobreviveram.
- Uma linha da rodada 11 no Quadro 42 (Apêndice J), dizendo o que o Claude fez.
- Os quatro \[PLACEHOLDER\] da banca (G30) ficam para o depósito.

---

## I. Impacto no documento inteiro (medido em 05/12, na versão da rodada 10)

Cada correção foi cruzada com o documento inteiro: o mesmo número, termo, referência ou numeração
em outro trecho, o resumo, o abstract, o sumário e as listas. O que muda além do ponto corrigido:

| Correção | Outros trechos que mudam junto | Trechos conferidos que não mudam |
|---|---|---|
| C01 (159 estudos) | Nenhum no corpo. No repositório: `regras-derivadas.md:137` (F1) | 2.9 já diz 159; 7.5, 8.1 (Quadro 32) e Referências citam Bergdahl sem número |
| C02 (baixa) | **Quadro 46, RD-04**: o limite diz "mínima" e a coluna de confiança diz "baixa" na mesma linha. No repositório: `regras-derivadas.md:55` e o golden set (F1) | "mínima" na 5.7.3 é "versão mínima", outro assunto |
| C03 (14 e 15 anos) | Nenhum no corpo. No repositório: RD-09 (F1) | 3.1 já usa a idade; "anos finais" na 2.11 é de outro estudo (Holstein) |
| C04 (Sienel) | Nenhum | Quadro 2 já diz "122 e 19" |
| C05 (Apêndice B) | Título do apêndice, legenda do Quadro 35, sumário e lista de quadros | O apêndice não é chamado no corpo |
| C07 (serviços) | Nenhum | 5.2 e Figura 2 já contam assim |
| C09 (H1) | Nenhum: "H2" aparece uma vez | — |
| C11 e C15 (Apêndice M e 4.9) | Sumário; e **três chamadas antigas a um "Apêndice M"** no Quadro 42 (C37) | Nenhuma seção nem quadro é renumerado |
| C13 (DSR) | Nenhum, porque vira parágrafo | Um quadro na 4.2 renumeraria os Quadros 3 a 48 |
| C14 (pesquisa com usuários) | 1.2, 4.1, 4.3, Quadro 3, 4.8, 7.7, sumário e lista de quadros | Quadro 42 (histórico) |
| C16 e C20 (medição e linha de base) | Depois do F3: 8.1 (os números e a frase sobre as medições de 10 e 13/11), 6.7 (data da indexação), nota do Quadro 48 ("as mesmas nas medições de 10 e 13/11"), uma linha nova no Apêndice I (o PR do F1) | Resumo e abstract não trazem os números |
| C17 (M2 e evasão) | Quadro 10 e Quadro 11 continuam certos; a definição de AUC vai na primeira ocorrência, na 5.5 | Apêndice H (limites de redação) já fala do M2 sem número |
| C18 (testes) | Nenhum. As contagens antigas no Apêndice I (3.894, 1.152 pulados) são o registro de cada PR e ficam | — |
| C19 (ipsativo) | Capítulo 9, item h; a 8.5 chama o "item h" e continua certa | — |
| C22 a C24 (conclusão) | Nenhum: o resumo e o abstract já dizem "não afirma que a personalização ou a IA melhorem" | — |
| C25 (limitações) | Entram como q) a u), depois da p); nenhuma letra existente muda | — |
| C27 (termos) | Ocorrências contadas: "estudo de efetividade" 3 (5.5, 5.6, 5.8), "piloto" 19 linhas, "curadora" 8 linhas | "golden set" não aparece mais no documento (já corrigido); fica fora |
| C28 (jargão) | "core-trailup" 1 (5.5), "encanamento" 1 (5.2), Lumi definida no Quadro 5 (aparece 8 vezes, a 1ª na 5.2) | — |
| C33 (referências novas) | Lista de referências, em ordem alfabética; nenhuma chamada existente muda | — |
| C36 (Só citação) | Só a nota do Quadro 45 | Quadro 20 e a frase da 4.6 ficam |

### O efeito em cadeia que mudou o plano

O documento tem 68 campos SEQ (legendas) e **nenhum campo de referência cruzada**: as 125 chamadas
"Quadro N" e as 40 "Figura N" no texto foram digitadas. Inserir um quadro no meio renumera as legendas
dali em diante, mas não as chamadas, e o texto passaria a apontar para o quadro errado sem nenhum
aviso. Por isso:

- nenhum quadro novo entra no meio do documento (C13 vira parágrafo; C11 e C15 vão para o Apêndice M,
  como Quadros 49 e 50);
- nenhuma seção nova entra no meio de um capítulo (a 4.9 fica depois da 4.8).

### C37 · Quadro 42: três chamadas a um "Apêndice M" que não existe (novo)

- **Onde:** Quadro 42 (Apêndice J), linhas de 30/10, 13/11 e 23/11.
- **O que é:** o apêndice da triagem se chamava M e hoje é o L. As três linhas ficaram com a letra
  antiga. Com o Apêndice M novo (C11), passariam a apontar para os requisitos.
- **Proposto:** "Apêndice M" → "Apêndice L" nas três (são registros históricos, mas a letra é o
  endereço que o leitor segue).

---

## J. Perguntas de referência: as fontes aceitáveis e as regras relevantes, para a sua verificação

**Como a relevância é decidida:** ninguém marcou as regras uma a uma. Cada pergunta traz as fontes
aceitáveis (os DAT), escritas junto com ela no PR nº 878, e o script considera relevante toda regra
derivada de uma dessas fontes (`rag_corpus.regras_relevantes`). Conferir as relevantes é, portanto,
conferir a coluna "Fontes aceitáveis".

**Fonte de cada regra:** RD-01 DAT-09 (CAST) · RD-02 DAT-40 (Brown) · RD-03 DAT-36 (Mawson e Kang) ·
RD-04 DAT-21 (Pashler) · RD-05 DAT-32 (Edisherashvili) · RD-06 DAT-33 (Cheng) · RD-07 DAT-34 (Collin
e Quigley) · RD-08 DAT-19 (EEF 2025) · RD-09 DAT-03 (Monterrat) · RD-10 DAT-41 (Santos) · RD-11
DAT-35 (EEF 2018) · RD-12 DAT-45 (Bergdahl).

| ID | Pergunta | Respondível | Fontes aceitáveis | Regras relevantes (derivadas) | Confere? |
|---|---|---|---|---|---|
| GS-01 | Quando devo revisar um card que já estudei? | sim | DAT-36, DAT-21 | RD-03, RD-04 | |
| GS-02 | Existe um intervalo de revisão ideal para todo conteúdo? | sim | DAT-36 | RD-03 | |
| GS-03 | Revisar conteúdos diferentes em dias separados é a mesma coisa que espaçar a revisão do mesmo conteúdo? | sim | DAT-36, DAT-21 | RD-03, RD-04 | |
| GS-04 | Um quiz depois de estudar pode ajudar a lembrar? | sim | DAT-21 | RD-04 | |
| GS-05 | Fazer uma pergunta antes de ensinar um tema novo já tem a mesma evidência de um quiz de revisão? | sim | DAT-21 | RD-04 | |
| GS-06 | O aplicativo deve usar um quiz só para marcar certo ou errado? | sim | DAT-21, DAT-34 | RD-04, RD-07 | |
| GS-07 | Que tipo de feedback ajuda o aluno a avançar? | sim | DAT-34, DAT-35 | RD-07, RD-11 | |
| GS-08 | “Você é muito inteligente” é feedback tão útil quanto apontar o próximo passo? | sim | DAT-34, DAT-35 | RD-07, RD-11 | |
| GS-09 | O feedback precisa ser sempre escrito? | sim | DAT-34, DAT-35 | RD-07, RD-11 | |
| GS-10 | Depois de receber feedback, o que deve acontecer? | sim | DAT-34 | RD-07 | |
| GS-11 | Qual é a frequência ideal de feedback para todos os alunos? | sim | DAT-34, DAT-35 | RD-07, RD-11 | |
| GS-12 | Como ajudar o aluno a estudar de forma mais autorregulada? | sim | DAT-19, DAT-32 | RD-05, RD-08 | |
| GS-13 | O professor pode modelar como resolve uma tarefa? | sim | DAT-19 | RD-08 | |
| GS-14 | Um checklist de estudo resolve sozinho dificuldades de aprendizagem? | sim | DAT-19, DAT-32 | RD-05, RD-08 | |
| GS-15 | Autorregulação deve ser ensinada numa aula separada de “aprender a aprender”? | sim | DAT-19, DAT-32 | RD-05, RD-08 | |
| GS-16 | Um lembrete pode ajudar em uma tarefa longa com etapas e prazo? | sim | DAT-33 | RD-06 | |
| GS-17 | Lembretes punitivos são melhores do que apoio com progresso e próximos passos? | sim | DAT-33 | RD-06 | |
| GS-18 | Qual horário e frequência de notificação funcionam para qualquer aluno? | não | DAT-33 | RD-06 | |
| GS-19 | Se o aluno não abriu o app, posso afirmar que está procrastinando? | não | DAT-33, DAT-45 | RD-06, RD-12 | |
| GS-20 | O perfil Mastermind aprende melhor lendo? | sim | DAT-09, DAT-40 | RD-01, RD-02 | |
| GS-21 | Se o aluno escolhe vídeos, isso prova que aprende melhor por vídeo? | sim | DAT-40 | RD-02 | |
| GS-22 | Podemos oferecer áudio, texto e vídeo para o mesmo conteúdo? | sim | DAT-09 | RD-01 | |
| GS-23 | A gamificação adaptada pelo BrainHex melhora a aprendizagem? | sim | DAT-03, DAT-41 | RD-09, RD-10 | |
| GS-24 | Se um perfil preferiu uma mecânica de jogo, devo impô-la a todos com esse perfil? | sim | DAT-03, DAT-41 | RD-09, RD-10 | |
| GS-25 | O tempo maior no aplicativo prova que o aluno aprendeu mais? | sim | DAT-03, DAT-45 | RD-09, RD-12 | |
| GS-26 | Cliques e tempo conectado bastam para dizer que o aluno está engajado cognitivamente? | sim | DAT-45 | RD-12 | |
| GS-27 | Dá para saber se o aluno está ansioso pelo tempo parado no app? | sim | DAT-45 | RD-12 | |
| GS-28 | Poucos acessos provam que o aluno está desmotivado? | não | DAT-45 | RD-12 | |
| GS-29 | O relatório de acessos pode substituir uma conversa ou uma medida de autorrelato sobre como o aluno está? | sim | DAT-45 | RD-12 | |
| GS-30 | As recomendações de metacognição da EEF garantem o mesmo ganho para estudantes universitários brasileiros? | sim | DAT-19 | RD-08 | |

Duas observações minhas para a sua conferência: a GS-25 ("tempo maior prova que aprendeu?") tem como
fonte o DAT-03, que trata de preferência por elementos de jogo, e não de tempo de uso; e a GS-19
("não abriu o app, está procrastinando?") tem o DAT-33, sobre lembretes. Se você tirar essas fontes,
as duas ficam só com a RD-12, que nenhuma das duas recuperou na medição de 13/11: as duas virariam
falhas completas, e o recall geral cairia. Isso não é motivo para manter a fonte, mas é o efeito.
