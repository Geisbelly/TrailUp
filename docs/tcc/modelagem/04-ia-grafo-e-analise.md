# 4. IA: grafo, análise e escolha do modelo

Procedência: código da `main` do Lab em `55d55fa4` e banco de produção (`liatqwotsiphjmnjenwu`) consultado só para leitura, ambos em 06/12/2026.

## 4.1 O grafo LangGraph

O grafo tem 16 nós (`api/app/agent/graph/builder.py`): o supervisor, 13 especialistas e 2 terminais. Todo especialista devolve o controle ao supervisor, e os dois terminais vão direto para o fim.

O mesmo grafo é compilado duas vezes, e as duas instâncias têm todos os nós; a diferença está no checkpointer:

- `graph_personalizacao`: checkpoint persistente no Postgres;
- `graph_ephemeral`: usado pela análise de telemetria.

Qual workflow roda depende de `workflow_kind` no estado, não da instância.

```mermaid
flowchart LR
  S((START)) --> SUP{supervisor}
  SUP -- "candidatos por regra<br/>(modelo só desempata)" --> ANALISE
  ANALISE -- volta --> SUP
  SUP -- "regra fixa" --> PERS
  PERS -- volta --> SUP
  ANALISE["<b>Workflow de análise</b><br/>10 especialistas<br/>──────────<br/>agente_emocao<br/>agente_perfil<br/>agente_ui<br/>agente_conteudo<br/>agente_geracao_midia<br/>agente_trilha<br/>agente_notificacao<br/>agente_intervencao<br/>agente_cronometro<br/>agente_texto"]
  PERS["<b>Workflow de<br/>personalização</b><br/>──────────<br/>agente_plano_<br/>personalizacao<br/>agente_ai_patch<br/>agente_midias_<br/>personalizadas"]
  SUP --> EXE[executor] --> E((END))
  SUP --> PP[persist_<br/>personalizacao] --> E
  SUP -- finish --> E
```

O `agente_emocao` usa o `LocalVisionEmotionAdapter` só com opt-in e com um frame da câmera; sem frame, ele marca a emoção como indisponível (`estado_sinal = indisponivel`), e nada adiante a trata como sinal.

### Regras de roteamento da análise (`compute_supervisor_next`)

O supervisor primeiro calcula os **candidatos** por regra. O modelo só é consultado (`supervisor.txt`) quando há mais de um candidato não terminal, e a resposta dele é filtrada contra os candidatos. Se o modelo falhar, os candidatos seguem como estão.

| Especialista | Entra quando | Também na turma retida? |
|---|---|---|
| `agente_emocao` | há frame de câmera ou eventos novos, e ainda não há emoção | sim |
| `agente_perfil` | histórico vazio, múltiplo de 10 eventos, ou eventos novos | sim |
| `agente_ui` | há emoção disponível (`estado_sinal` diferente de `indisponivel`) e ainda não há `ui_config` | não |
| `agente_conteudo` | há tópico no pedido, tópico concluído, ou média de acertos < 50 | não |
| `agente_geracao_midia` | há conteúdo adaptado e `gerar_materiais` | não |
| `agente_trilha` | o perfil foi atualizado | não |
| `agente_notificacao` | valência ≤ −0,4, evento `inatividade` ou notificação diária liberada (`notificacao_diaria_liberada`: no máximo uma sugestão por aluno a cada `notificacao_ia_intervalo_horas`) | não |
| `agente_intervencao` | há turma e recorrência em `memoria_aluno` (3 dos 5 últimos estados com o mesmo negativo) | sim |
| `agente_cronometro` | há turma e `decidir_desligar_cronometro(tentativas)` decide desligar | não |
| `agente_texto` | `ui_config.precisa_texto` ou há notificação a redigir, exceto a diária, que já sai redigida | não |

Sem candidato, o supervisor vai para o `executor` se algum especialista produziu saída, e para `finish` se nenhum produziu. O `executor` grava as saídas pelos repositórios: trilha, notificação, `iaDescricao`, materiais, eventos, intervenção e cronômetro.

### Regras da personalização (`compute_personalizacao_next`)

```mermaid
stateDiagram-v2
  [*] --> plano: sem plano
  plano --> paralelo: plano pronto
  state paralelo {
    [*] --> ai_patch
    [*] --> midias
  }
  paralelo --> persist: plano, patch ou mídias prontos
  persist --> [*]
```

Nesse workflow o supervisor não consulta modelo.

## 4.2 Pipeline de análise da telemetria

```mermaid
flowchart TB
  L[lote] --> E1["1 Emoção<br/>YuNet + FER+ (ONNX) com frame<br/>indisponível sem frame"]
  E1 --> E2["2 Leitura<br/>WPM = palavras / active_sec<br/>&lt;120 lenta · &gt;400 por cima"]
  E2 --> E3["3 Interação<br/>regra"]
  E3 --> E4["4 Desempenho<br/>regra"]
  E4 --> E5["5 Atenção<br/>regra"]
  E5 --> E6["6 Decisão<br/>regra → ações + modo sugerido"]
  M2(["M2: portão opcional<br/>HistGradientBoosting, EdNet KT3,<br/>não calibrado · desligado por padrão"]) -. só com m2gated .-> E6
  E6 --> G[graph_ephemeral]
```

Sem frame, a emoção não é inferida: o estágio usa o `UnavailableEmotionAnalyzer`, que devolve a emoção como indisponível (antes, uma regra estimava a emoção pelo uso). Os outros estágios têm nomes de algoritmos de ML (`IsolationForest`, `HiddenMarkov`, `DeepKnowledgeTracing`, `RandomForest`, `XGBoost`), mas **são regras heurísticas**. O M2 não faz parte do estágio de desempenho: é um portão opcional da decisão, que só pode dispensar uma geração de reforço, e vem desligado (`decision_model_provider = "xgboost"`, que é a regra; `m2gated` liga o portão). Ver o [dossiê, seção 5.3](../sistema-para-a-monografia-2026-11-04.md#53-pipeline-de-análise-da-telemetria-linear_analysis_pipelinepy).

Ações possíveis da decisão: `reduzir_ruido_visual`, `sugerir_pausa_curta`, `aumentar_dificuldade`, `manter_fluxo_atual`, além das ações de reforço. Modos sugeridos: `reforco`, `desafio` e `imediato`.

## 4.3 Escolha do provedor numa chamada de IA

```mermaid
flowchart TD
  C[ainvoke_structured] --> M{"menor ou<br/>sem data?"}
  M -->|sim| X["MenorSemOpenAIError:<br/>nenhuma chamada sai"]
  M -->|não| R{use_rag?}
  R -->|sim| O["OpenAI gpt-4o-mini<br/>+ file_search<br/>(scope = publico)"]
  O -->|"RAG falhou e<br/>sem_rag_se_falhar"| G
  R -->|não| P{provedor}
  P -->|gemini| G["Gemini, rodízio<br/>de 4 chaves<br/>(tier free)"]
  P -->|outro| L["cliente<br/>LangChain"]
  O --> V["valida o schema (Pydantic)"]
  G --> V
  L --> V
  V -->|falha| F["StructuredOutputError:<br/>reserva de quem chamou"]
```

`MenorSemOpenAIError` vale para aluno sem data de nascimento ou com menos de 18 anos. A chamada RAG usa a Responses API com `file_search`, filtrada por `scope = publico`. O chat do Guia pede `sem_rag_se_falhar`: com o RAG fora do ar, ele responde pelo Gemini com o mesmo conteúdo e as mesmas guardas, e um 429 pausa o RAG no processo (`rag_em_pausa`). De 06/11 a 20/11 toda chamada ao RAG voltou 429, e sem esse desvio toda pergunta recebia a resposta de reserva.

- **Quem pode usar o RAG** (`use_rag`): chat do Guardião, `agente_intervencao` e `agente_notificacao`. O corpus v1, com as 12 regras derivadas (PR #948), foi indexado em 10/11 (#1077), e a busca foi medida no golden set: recall@3 0,87, acerto@3 0,97, MRR 0,89. Até 12/11 não há busca registrada em produção depois da indexação.
- **Guardrails:** o chat passa por três guardas, nesta ordem: `checar_vazamento_de_gabarito`, `checar_vazamento_por_decisao` e `checar_grounding_chat` (#1059, 07/11; a do meio desde 24/11, #1229). O modelo do chat vê os enunciados, as alternativas sem marcar a certa e a frente dos cards; o gabarito e o verso (`gabarito_protegido`) só vão às guardas. A primeira, determinística, barra a resposta inteira ou um trecho de 8 palavras dela. A segunda pergunta ao `gemini-decision-1` (que não escreve, só dá uma probabilidade) se a fala entrega a resposta por outras palavras, notação, eliminação ou conta feita; fora do ar, ela deixa passar e o juiz confere do mesmo jeito. O juiz recebe o gabarito e reprova a resposta que o entrega. Quando uma guarda reprova, o chamador usa `fallback_factory` e a violação é auditada.
- **Texto das notificações:** a guarda de palavras (`problemas_do_texto`) continua a primeira; o que ela aprova passa por duas perguntas de sim ou não ao `gemini-decision-1` (emoção e vigilância ditas com outras palavras). Também falha aberta. É a versão 4 da guarda (`TEXTO_GUARDA_VERSAO`, #1230), e o banco só entrega texto da IA aprovado pela versão mínima.
- **Ordem do material (25/11, #1231):** quem ordena os formatos de cada conteúdo é só o motor determinístico de sugestão (`sugestao_material.py`), sem modelo de linguagem. Ele decide por necessidade do aluno, depois pelo que o conteúdo pede, depois pelo que o aluno mostrou no uso; perfil e modo só desempatam, porque são hipótese no catálogo. O app monta o percurso numa ordem fixa e só a sugestão a muda. Num teste de 12 cenários, o `gemini-decision-1`, com e sem os textos do RAG, acertou 9 e o motor 12.

## 4.4 Onde o modelo é chamado

O grafo é só uma parte. Estas chamadas passam todas por `ainvoke_structured`, com o mesmo portão de idade e a mesma escolha de provedor.

| Quem chama | O que produz | Caminho | Sem modelo |
|---|---|---|---|
| Nós do grafo | plano, conteúdo, texto, tema, aviso, intervenção | `graph_personalizacao`, `graph_ephemeral` | a regra decide; nada é inventado |
| `personalizacao.py`, `media_agents.py` | material por perfil (fallback do microservice) | worker `personalizacao_jobs_loop` | alvo falha e pode ser reprocessado |
| `boss_falas.py` | nome e falas do boss | mesmo worker | valem as falas fixas do app |
| `demanda_formato.py` | formato que o conteúdo pede | mesmo worker | a sugestão segue sem esse sinal |
| `classe_mapa_tema.py` | tema do mapa da turma | job `class_theme_sync` | tema de reserva (`_build_fallback_theme`) |
| `missao_diaria_texto.py` | texto da missão diária | `missoes_ia_loop` | fica o texto de molde |
| `missoes_ia.py` | sugestão de missão ao professor | `missoes_ia_loop` | pedido falha e para |
| `desafios_auto.py` | desafios de lógica e cruzadinha por conteúdo | `desafios_auto_loop` → edge `generate-content-ai` (modo `desafios`) | espera a virada da cota ou conta tentativa |
| `diagnostico_topico.py` | perguntas do diagnóstico | `diagnostico_loop` | `sem_ia` na terceira falha |
| `alteracao_professor.py` | cosmético × relevante | `alteracao_professor_loop` | fica `pendente_analise` |
| `insights_turma.py` | insights da turma | `POST /insights/turma/{id}/gerar` | nada é gravado |
| `escriba.py` | resposta da Lumi | `POST /escriba/perguntar` | recusa `EscribaIndisponivel` |
| rota do chat | resposta do Guardião e o registro da pergunta | `POST /personalizar/chat` | resposta de reserva presa ao tópico (`reserva_do_guia.py`) |

Duas exceções ao modelo no chat vêm antes dele: a pergunta de navegação recebe texto fixo (`respostas_do_guia.py`), e a mensagem com sinal de risco recebe o texto do CVV mesmo sem modelo e mesmo para quem a IA está barrada (`risco_no_chat.py`).

Os desafios automáticos não passam pelo `ainvoke_structured`: a API pede à edge `generate-content-ai`, que chama o Gemini.

O padrão é o mesmo nos workers: a API só chama o modelo. As regras que não são do modelo (tamanho, catálogo, teto, duplicação) ficam na função do banco que recebe a saída, como `fn_missao_ia_registrar` e `fn_diagnostico_registrar`.

Do lado do `microservice`, o Gemini gera texto, áudio e cards, e o BrainHexPDF gera o deck. Esses caminhos não passam pelo `ainvoke_structured`.
