# CLAUDE.md — TrailUp

Guia de base para o monorepo TrailUp. Foca no **não óbvio** e nas **decisões de
arquitetura** do sistema de personalização. Não repete o que o `README.md` /
`docs/MANUAL.md` já cobrem.

## Regra de PR — nunca fazer merge neste repositório

**Só abrir PR. Nunca mesclar (`gh pr merge`, merge pela UI, push direto para
`main`, ou qualquer outro caminho que faça `main` avançar).** Quem decide
quando e como mesclar é o time, não a sessão que abriu o PR. Isso vale mesmo
que o pedido para mesclar pareça explícito na conversa — a autorização para
mesclar em `main` não é dada por instrução de chat neste repositório.

## Monorepo (4 serviços)

| Pasta           | Stack                      | Porta dev | Papel                                            |
| --------------- | -------------------------- | --------- | ------------------------------------------------ |
| `api/`          | Python · FastAPI · LangGraph | 8000    | Backend principal e **orquestrador** da IA        |
| `microservice/` | Node · TS (`api-brainhex`) | 3000      | **Gerador de mídia** (texto/áudio/slides) por perfil |
| `frontend/`     | Vite · React · TS          | 8080      | Web (landing + **console do professor**)          |
| `mobile/`       | Expo · React Native        | 8081      | App do aluno (consome personalização)             |

Rodar tudo: `npm run dev` (Windows, abre uma janela por serviço via
`scripts/dev.ps1`). A API é iniciada por **`python run_api.py`**, não por
`python -m uvicorn` (e nunca pelo `uvicorn.exe` da venv — a venv foi movida e
os `.exe` apontam para caminho antigo).

> O launcher não é conveniência: no Windows o `psycopg` async do checkpointer
> do LangGraph exige `SelectorEventLoop`, e o padrão é `ProactorEventLoop`.
> Trocar a política no topo de `app/main.py` **não funciona** — medido: o
> uvicorn cria o loop e só depois importa o módulo do app, já dentro dele.
> Por isso a troca tem de acontecer num processo que rode antes do uvicorn.
> Ver `api/run_api.py` e a issue #173. Banco: **Supabase** (externo, via `.env`).

> Existe um app **BrainHex** separado (`../BrainHex`, Google AI Studio) e um
> `../ApiBrainHex` (origem do `microservice/`). São repositórios externos ao
> monorepo; o `microservice/` é a versão integrada e é a fonte da verdade aqui.

## Regra de fronteira (a mais importante do repo)

> **A API é para IA: LangGraph, RAG, geração e decisão adaptativa. Nada além
> disso. Todo o resto é via banco.**

Encanamento — CRUD, fila, agendamento, sessão, contador, entrega — **não entra
na API**. Vai para o Postgres (funções/RPC, trigger, RLS) e o mobile fala direto
com o Supabase, como `notificacoes` e `topico_aluno` já fazem.

Dois motivos concretos, não estilo:

1. **A API pode estar fora do ar.** Ela é auto-hospedada no **Dokploy**, no
   mesmo VPS do `microservice-slides`. Deploy, restart, falha ou esgotamento de
   recurso a derrubam — e qualquer coisa com relógio (rotina diária, fila,
   expiração) simplesmente **para** enquanto ela não responde. O banco não.
   (Este item já dizia "ela roda no free tier do Render e hiberna". Era falso,
   e virou explicação pronta para indisponibilidade que ninguém mediu. Não há
   hibernação por ociosidade aqui; quando a API cair, procure a causa real.)
2. **Um salto a menos.** `mobile → Supabase` já é o caminho autenticado e com
   Realtime. Passar por `mobile → API → Supabase` adiciona latência, um ponto de
   falha e uma segunda cópia das regras de acesso.

Ao estender: se a pergunta for "onde ponho isso?", e a resposta não envolver um
modelo de linguagem, **não é na API**.

> Dívida conhecida: `POST /api/v1/telemetria/lotes` recebe lotes do mobile e
> grava — é encanamento vivendo na API, anterior a esta regra. Ele fica porque o
> mesmo endpoint dispara o pipeline de análise (que é IA), mas a **persistência**
> deveria descer para o banco. Não use como precedente.

> Dívida conhecida (a mesma raiz derrubou o console em produção, 2026-09-22):
> `GET /api/v1/personalizar/grupo/{classe_id}`, `.../perfis/{classe_id}/{topico_id}`
> e `.../contexto/{aluno_id}` são **leitura pura de banco** (join, filtro,
> formatação) sem LLM no meio — encanamento clássico que a regra proíbe. Quando
> a API fica fora do ar, o console inteiro (aba Personalizações) para de
> funcionar com 502, mesmo o dado já existindo no Supabase.
>
> `grupo/{classe_id}` **já foi corrigido**: `personalizacoesApi.ts` lê
> `classe_perfil_summary` direto do Supabase (RLS confirmada em produção —
> `professor_all_classe_perfil_summary`, via `classe.professor_id = auth.uid()`)
> e só dispara o recálculo (`GroupAnalysisService.upsert_summary`) na API em
> segundo plano, best-effort — API fora do ar mostra o último resumo em vez de
> tela quebrada.
>
> `perfis/{classe_id}/{topico_id}` **tem fallback direto no Supabase agora**:
> `RLS de personalizacao_job_targets` estava ligada sem NENHUMA policy —
> verificado ao vivo, nem professor lia — corrigido em `20260922_01_job_targets_professor_sel`
> (precisa `alembic upgrade head`, não foi aplicada daqui). Com isso confirmado,
> `personalizacaoFallback.ts` porta `_build_design_tokens`/`_ensure_min_contrast`
> (contraste WCAG) 1:1 — os 7 perfis foram conferidos rodando a função Python
> original e batem byte a byte (`personalizacaoFallback.test.ts`) — e
> `personalizacoesApi.ts` tenta a API primeiro, cai pro Supabase só se ela
> falhar. **Não** portou `_build_generation_status`: aquele cruzamento
> job×target tem estado demais (fila/enriquecendo/mídias/parcial, staleness por
> target) pra replicar às cegas sem o banco pra comparar resultado — o
> fallback manda `geracao: null` e deixa `statusGeracaoDoPerfil` (já existente
> em `generationStatus.ts`) cair pro status legado, que é exatamente o que essa
> função já foi escrita pra fazer. A contagem de alunos por perfil no fallback
> **já existe**: a RLS que faltava foi confirmada em produção
> (`aluno_perfil_posse_sel` via `app_alunos_do_professor()`, `perfil_posse_sel`
> com predicado `true`, `classe_aluno_posse_sel` via
> `app_classes_do_professor()`). `contarAlunosPorPerfilDominante` em
> `personalizacaoFallback.ts` porta o `ORDER BY afinidade DESC NULLS LAST,
> nome ASC` de `listar_alunos_classe_com_perfil_dominante` — o desempate por
> nome e o `NULLS LAST` mudam o resultado, e aluno sem linha em `aluno_perfil`
> conta como `mastermind` em vez de sumir. Conferido rodando a window function
> original no Postgres e comparando a saída.
>
> `contexto/{aluno_id}` **fica na API de propósito**: `contexto_aluno` vem de
> `ContextRepository.fetch_aluno_context`, que já é a leitura agregada do
> estado do aluno (emoção, mental state, telemetria) pro *raciocínio* da IA —
> mais perto de "contexto pra IA" do que de encanamento puro. Não force esse
> pro banco sem entender se essa fronteira realmente foi cruzada.

## Sistema de personalização — decisões de arquitetura

Estas decisões são **fixas**; sigam-nas ao corrigir/estender.

1. **API orquestra, microservice gera mídia.** A API (`api/app/agent/graph/`,
   LangGraph) é o cérebro: lê contexto do aluno (perfil, emoção, telemetria),
   decide formatos, adequa e **dispara**. O `microservice` (`api-brainhex`)
   **gera a mídia base por perfil** (texto/áudio TTS/slides). Não duplicar
   geração pesada no Python — o caminho Python `MultiOutputPipeline` é fallback.

   O `microservice` delega a etapa de **apresentação** (deck + HTML) ao
   BrainHexPDF (não confundir com o app BrainHex/Google AI Studio mencionado
   acima), via `BRAINHEXPDF_API_URL`/`POST /api/v1/render-and-store`. **O
   publicado sai de `brainhexpdf/`, aqui no monorepo** (medido em 02/11: a
   mensagem de falha gravada no banco só existe nesta cópia). O
   `Geisbelly/BrainHexPDF` é uma cópia antiga, parada em 29/08: o que se
   muda só lá não chega ao ar. O BrainHexPDF gera o deck (Gemini) e o HTML
   completo e sobe o arquivo no R2 (ver o item do R2 em Convenções);
   o microservice continua dono do merge em `conteudo_personalizado.materiais`
   (`mergePersonalizacaoMateriais`). Ver
   `docs/superpowers/specs/2026-08-15-brainhexpdf-integracao-design.md`.

2. **Duas camadas de personalização:**
   - **Base por perfil** — material compartilhável por `(classe × tópico × perfil BrainHex)`. Reusado entre alunos do mesmo perfil. É o que o microservice gera.
   - **Adequação por aluno** — camada leve sobre a base, usando preferências,
     emoção (`agente_emocao`), estado mental (`ai_patch`) e **necessidades do
     grupo e do indivíduo**. Não regerar mídia pesada por aluno.

3. **Geração por `tópico × perfil`.** O conteúdo cadastrado pelo professor é
   dividido por **tópico**; para **cada tópico** geram-se **texto e áudio** para
   **cada perfil que a turma tem** e persiste-se no Supabase. O `source_hash` inclui
   `_PERSONALIZACAO_PIPELINE_VERSION`; incremente essa versão quando prompts,
   enriquecimento, áudio ou apresentações precisarem ser regenerados.

   **"Perfil que a turma tem"** = principal **ou** secundário de algum aluno
   matriculado: 1º e 2º de `ORDER BY afinidade DESC NULLS LAST, nome ASC`
   (`listar_alunos_classe_com_perfil_dominante`); aluno sem `aluno_perfil` conta
   como `mastermind`. Turma vazia não gera base. Pedido explícito de perfil
   (`brainhex_profile_keys`) vale como veio. O class-delta do banco ainda emite os
   7 targets; o worker pula (`skipped`, `perfil_sem_aluno_na_turma`) os que
   ninguém tem (`_pular_base_de_perfil_ausente`). Matrícula com perfil novo
   enfileira a base dele (`_garantir_base_dos_perfis_do_aluno`) — a geração
   continua antecipada, **não** é sob demanda — e o alvo desse aluno espera a
   base e copia dela (`_base_do_perfil_na_fila`) em vez de gerar uma linha só
   dele: sem isso o primeiro aluno de um perfil novo custava duas gerações.

4. **Contraste WCAG AAA por ajuste cirúrgico.** Mantém a cor-assinatura de cada
   perfil, mas garante AAA: eleva o accent quando muito escuro, alpha mínimo em
   bordas/glow, e `success`/`warning`/`info` **fixos** (não derivados do accent).

5. **Progresso: o percurso é o material personalizado; o do professor é
   opcional e vale bônus.** O percentual do tópico sai de
   `trailup_recalcular_topico_aluno` (trigger sobre `conteudo_aluno`,
   `atividade_aluno` e `personalizacao_item_progresso`), e o denominador é só o
   material personalizado **aprovado pelo professor** (`20261110_09`). Quando ele
   ainda não foi gerado, ou ainda não foi aprovado, o conteúdo do professor volta
   a ser o percurso — senão o aluno que concluiu tudo o que existe veria 0%.

   **Nenhum cliente escreve `percentual_concluido` nem `status` em
   `topico_aluno`.** Havia quatro gravadores fazendo isso, todos com a conta
   sobre o material do professor apenas, e todos rodando DEPOIS do trigger — a
   conta certa nunca sobrevivia. `Topico.calcularPercentual()` continua
   existindo, mas serve só a leituras locais: não use o valor dele para gravar
   nem para "puxar para cima" o que veio do banco. Ver
   `20260826_18_progresso_professor_opcional.py`.

   **O bônus do conteúdo do professor é um selo, não XP** (#45, decidido em 05/11). Concluir
   conteúdo já paga `conteudo_concluido` (10) para qualquer conteúdo, então um XP extra só
   inflaria rank e nota. O selo vem de `bonusDoProfessor` (`mobile/src/utils/painelTopicoTrilha.ts`),
   que repete a conta do banco (concluído = status "concl…" ou 100%), e só aparece em tópico com
   percurso personalizado: sem ele o conteúdo do professor É o percurso, não bônus. O ícone
   `book-check` é só do selo.

6. **Nova tentativa NÃO regera tudo: retoma só o que falhou** (#652). Antes,
   uma parte de áudio sem voz fazia a nova tentativa refazer o texto, todas as
   partes de TTS e todos os decks. A RPC descartava o texto refeito, e o que
   sobrava era cota do free tier queimada: cerca de 30 pipelines completos num
   dia, na turma 68. O `runPipeline` (`microservice/server.ts`,
   `src/services/mediaResume.ts`) funciona assim:
   - **Checkpoint antes do TTS e dos decks.** O texto de cada parte é subido e o
     **roteiro de cada parte de áudio** vai para `materiais.audio.partes[].roteiro`,
     com a marca `metadata.roteiro_generation_key`.
   - **Na nova tentativa**, o texto já subido é reaproveitado e o TTS roda só nas
     partes de áudio sem arquivo. O deck é refeito só nas partes que faltam.
     Material antigo, sem roteiro guardado, refaz **só o roteiro**
     (`generateAudioScriptsWithGemini`), nunca o texto.
   - **O que prova que um arquivo é desta geração é o caminho dele**
     (`storagePath` embute a `generation_key`), não `metadata.generation_key`: o
     `claim_retry_incomplete_generation` da API reescreve essa chave em todo
     material incompleto.
   - **Etapa de junção do áudio** (`src/utils/audioJunction.ts`). As partes de
     áudio não seguem mais as partes do texto. O roteiro de todos os blocos é
     limpo (sem `##`, sem markdown, tag de tom grudada na fala) e reagrupado em
     partes de ~3.600 caracteres, nunca acima de 4.500 (uma chamada de TTS cada).
     O corte é só entre parágrafo ou frase, e quem perde o corte no meio leva o
     tom adiante.
   - **Cota do dia ou 402 no TTS não se repete na hora.** O erro final leva
     `[sem_cota_tts]`, e a API marca o alvo `failed` sem as 3 tentativas
     (`_status_do_target_apos_falha`). "Reprocessar falhas" depois da virada (à
     meia-noite do Pacífico) retoma só as partes que faltam. Uma chave com 402
     sai do rodízio por 6 h; o 429 do dia pausa a chave até a virada.
     **"Sem cota" exige TODAS as chaves sem cota do dia ou com 402**
     (`erroDeTodasAsChavesEmPausa`): uma em pausa de minutos faz o erro levar o
     motivo dela, e o modelo de reserva sem cota não esconde a pausa curta do
     principal. Antes valia o motivo da 1ª chave da lista, e em 16/11 o áudio da
     turma 70 ficou para o dia seguinte com duas chaves com cota.
   - **A nova tentativa reaproveita `plano.content_enrichment`** em vez de
     enriquecer de novo.
   - **O alvo procura a linha do próprio dono.** `buscar_mais_recente_por_perfil(dono=...)`:
     com `None` busca só a base, e com o aluno, só a linha dele. Sem isso, a base do
     Mastermind e a do Achiever da turma 68 foram geradas em linhas de alunos.

   Ao mexer nesse fluxo, a pergunta é sempre "**o que já está pronto nesta
   geração?**", antes de chamar qualquer modelo.

6. **Saída estruturada nas gerações em lote.** `ainvoke_json(..., schema=)` restringe a saída no
   provedor e continua sem levantar: sem resposta aproveitável, vale o fallback. Se o provedor
   devolver 400 (`SchemaRecusadoError`), volta ao JSON livre. Plano, cards e tema do mapa usam schema
   (`app/schemas/geracao_estruturada.py`). O modelo só escreve o que o schema nomeia, então campo novo
   entra no schema junto com o prompt, e chave dinâmica (`dict[str, X]`) não serve: nada obriga o
   modelo a preenchê-la. É por isso que `countries` vem em lista. Ficam em JSON livre as etapas de
   mídia e `gerador_conteudo.txt` com vários formatos, porque a forma muda com o formato, e o patch
   comportamental, que tem `items: dict[...]` e já valida com Pydantic depois.

7. **Ordem do payload é cache.** O Gemini reaproveita só o começo idêntico do pedido, e no 3.6 Flash
   só a partir de 4.096 tokens (cache implícito, sem configuração). Por isso o que muda menos vem
   primeiro e a pergunta vem por último, no Guardião, na Lumi, no juiz e nas etapas de mídia. Campo
   novo que muda a cada chamada não entra na frente. `tokens_cache` em `ia_uso_llm` mostra o efeito.

8. **Pergunta de navegação não chama o modelo.** `respostas_do_guia.py` responde "onde fica a Loja"
   com texto fixo, botão e tutorial: sem cota, sem juiz e sem a voz do Guardião. Só casa a frase
   inteira e curta, com verbo de navegação e nome da tela; o resto vai ao modelo, e errar para esse
   lado é o barato. Vale depois das checagens de idade e de modo restrito, que continuam barrando.
   Os textos resumem `guia_do_app_aluno.md`: mudou a tela, mude os dois. `provider = 'regra'` em
   `ia_decision_logs` conta quantas perguntas não chegaram ao modelo.

## Perfis BrainHex (7)

`Seeker`, `Survivor`, `Daredevil`, `Mastermind`, `Conqueror`, `Socializer`,
`Achiever`. Determinados no quiz de signup (`frontend/src/features/signup/brainhex.ts`),
guardados em `aluno_perfil` (com `afinidade` 0–100). O **perfil dominante** é o de
maior afinidade; o vetor completo de afinidades também é usado.

**O perfil ativo** (`alunos.perfil_ativo`) é o que dá cor, guia e material ao app. O aluno
o escolhe na tela de Perfil, mas só entre os **representativos**: o primeiro e o segundo
da ordem de afinidade, se tiverem afinidade > 0, e qualquer um com afinidade ≥ 20
(`resolveRepresentativeBrainHexProfiles`).
Quem responde "quais perfis este aluno pode escolher" é **uma função só**,
`perfisSelecionaveisDoAluno` (`mobile/src/utils/brainHex.ts`). Ela vale para a troca, para
a gravação (`SessaoContext.selecionarPerfilAtivo`) e para o perfil que pinta a tela
(`perfilVisualDoAluno`). Componente que chama `resolveActiveBrainHexProfile` por conta própria
volta ao dominante quando o perfil escolhido está fora dos representativos.

> **Conta de demonstração escolhe entre os 7** (`mobile/src/constants/contasDemonstracao.ts`, #1045).
> As afinidades dela não mudam, e as conquistas por perfil e a missão do dia continuam nos
> representativos: o banco só usa `perfil_ativo` quando ele é representativo (`20261021_20`).
> A lista compara **`alunos.email`, não o e-mail do login**, porque `SessaoContext` usa
> `data.email ?? sessão`. A conta de demonstração entra pelo Google com `geisbelly19@gmail.com`,
> e a linha dela em `alunos` guarda `demo@trailup.app`. O #1044 pôs só o e-mail do login, e
> logada a troca continuou com 2 perfis (#1055). Ao incluir uma conta, confira o e-mail na linha de `alunos`.

**A regra do vetor é uma só, em três lugares com paridade testada** (roteiro de diversidade de
perfis, 11/11): ordem por afinidade DESC (nulo conta 0) e nome ASC; representativo é afinidade ≥ 20
**ou** afinidade > 0 entre os 2 primeiros; dominante é o 1º, e aluno sem linha em `aluno_perfil` é
`mastermind`. No app, `mobile/src/utils/brainHex.ts`; na API, `app/services/perfil_vetor.py` (#1106,
`pesos_representativos` renormaliza os pesos dos representativos); no banco, `app_vetor_perfil`,
`app_perfis_representativos` e `app_perfil_dominante` (`20261111_01`, `SECURITY INVOKER`). Não
escreva a regra de novo num quarto lugar: chame uma dessas. As exceções que ficaram de fora de
propósito estão no docstring da `_01` (o 2º perfil das coortes usa `> 20`, que é definição do
estudo #13).

O que o roteiro faz com o vetor, fase a fase:
- **Fila de base:** gera a base de todo perfil representativo da turma, não só do 1º e do 2º de
  cada aluno (`_01`). Antes, o 3º representativo, que o aluno pode escolher como ativo, só via o
  material do professor.
- **Fase 1, console (#1114):** `classe_diversidade_perfis` (`20261111_03`) mostra quantos perfis
  pesam na turma e o perfil misto de cada aluno. É leitura, não muda o que o aluno recebe.
- **Fase 2, mistura de material por conteúdo (#1111, #1112):** a trilha pode montar o tópico
  conteúdo a conteúdo, cada um vindo inteiro de um perfil representativo, na proporção do vetor.
  A chave `mistura_material` (`app_config`, pública) **nasce `desligada`**, e com ela desligada (ou
  em app antigo) nada muda. Ligar é decisão da autora, depois do build novo e da aprovação das
  bases pelo professor. O progresso conta o manifesto de qualquer perfil representativo
  (`trailup_progresso_percurso`), e cada exposição fica em `personalizacao_exposicao`. Com a
  mistura ligada, a chave do cache da trilha no aparelho leva os pesos (`chaveDoPerfilDaRota`,
  separados por `|`), e as chaves de rotas antigas da mesma turma são apagadas ao gravar (#1118).
- **Fase 3, camada leve:** cronômetro e tempo do boss saem dos pesos, não do 1º perfil (#1109; antes,
  51/49 e 49/51 caíam em extremos opostos). Cada boss fala com a voz de um perfil de batalha do
  aluno, sorteado na proporção do vetor (`bossFalasPorVetor.ts`, #1110). Na ordem das
  notificações, o peso do perfil sai dos representativos (`notificacoes_peso_perfil`, chave
  `perfil_peso_modo` em `notificacoes_config`, #1115).
- **Fase 4:** obsoleta.
- **Fase 5, vetor observado em sombra (#1116):** `aluno_perfil_observado` guarda o que o uso diz
  sobre um perfil (v1: Survivor por persistência depois do erro, Mastermind por proporção de
  teoria), recalculado pelo `pg_cron` às 06:20 UTC. **Ninguém do produto lê**: a tabela não tem
  policy, só `service_role` enxerga, e ela nunca escreve em `aluno_perfil`. Não combine com o
  questionário nem mostre ao aluno ou ao professor sem decisão da autora.

Cada perfil carrega:
- **Cor-assinatura, ícone, guia/mentor, gradiente** — `microservice/src/constants/brainHex.ts` (fonte oficial); espelhos em mobile/frontend.
- **Assinatura editorial** (tom de voz, ritmo, abertura, progressão narrativa,
  marcadores linguísticos, proibições) — `api/app/services/personalizacao.py`
  (`_BRAINHEX_EDITORIAL_SIGNATURES`). Injetada via `perfil_editorial` nos prompts
  Python (`gerador_conteudo.txt`, `pipeline_midia_etapas.txt`). O microservice
  lê uma **cópia** em `microservice/src/constants/editorialSignatures.json`
  (`buildEditorialSignatureSection` em `geminiService.ts`); a igualdade com o
  dicionário Python é teste (`api/tests/test_assinatura_editorial_paridade.py`),
  então mudar um lado sem o outro quebra o CI. Os marcadores linguísticos entram
  como vocabulário **opcional**: forçá-los gerou metáfora que contradiz o
  conceito no piloto de 11/11.
  > **Barreira de fidelidade** (`microservice/src/services/fidelityGuard.ts`):
  > roda em cada capítulo **depois** do lote aceito, nunca em `validateResult`
  > (lá um achado faria a cascata gerar de novo e gastar cota). Cerca código do
  > material que veio solto e tira item de checklist que cita código que o
  > material não tem; o resto (número, generalização, código fora da fonte,
  > desafio sem resposta) é registrado em `materiais.markdown.metadata.fidelidade`
  > e o texto sai assim mesmo. Não pega afirmação errada em prosa — isso exige um
  > segundo passe de modelo. Ver
  > `docs/superpowers/specs/2026-11-11-assinatura-meio-termo-e-barreira-design.md`.
- **Voz TTS** — `GUARDIAN_VOICE_PROFILES` em
  `microservice/src/constants/guardianVoices.ts` (Gemini TTS ativo). Além do
  preset, cada Guardião possui direção de idade, sexo, origem cultural e
  interpretação; o fallback Python espelha esses campos em
  `_BRAINHEX_GUIDE_PERSONAS`. **Não existe voz de reserva, de propósito** (#1031):
  o áudio sai só do Gemini, na voz do Guardião. Entre 01/11 e 06/11 houve uma na
  OpenAI (#652), e os sete Guardiões viravam duas vozes genéricas, sem as tags de
  tom. Quando o Gemini TTS recusa (402 de crédito, 429 de cota, resposta sem
  áudio), a parte fica como falha, com o motivo, e a próxima tentativa sintetiza
  só o que faltou (`microservice/src/services/ttsRecovery.ts`). 402 não é
  repetido — esperar não devolve crédito. Resposta sem
  áudio agora diz por quê (`extractTtsAudioData`: `finishReason`, bloqueio,
  texto devolvido), e a nova tentativa vai sem as tags de tom.

> Backend (`_build_design_tokens` em `api/app/api/v1/personalizacao.py`) e
> frontend (`frontend/src/lib/personalizacao-theme-guide.ts`,
> `frontend/src/features/signup/brainhex.ts`) partem todos da mesma
> cor-assinatura oficial por perfil em `microservice/src/constants/brainHex.ts`
> (Fase 3 concluída) — mas **não são a mesma variante calculada**: o backend
> deriva o accent dinamicamente contra `surface_elevated` via
> `_ensure_min_contrast`, enquanto os dois arquivos do frontend usam tons
> clareados fixos, calculados à mão para cada superfície. Não assumir que
> mudar um dos três atualiza os outros. Correções de contraste AAA devem
> sempre elevar a luminosidade HSL/HLS da cor-assinatura (nunca misturar com
> branco), para não desaturar o accent do perfil — misturar com branco "apaga"
> a cor mesmo passando no contraste.

## Tabelas Supabase (personalização)

- `conteudo_personalizado` — registro por aluno: `plano` (JSONB), `materiais`
  (JSONB: `audio`/`apresentacao`/`markdown`/`cards`), `ai_patch` (JSONB),
  `formato_prioritario`, `formatos_gerados`, `ciclo_id`. Unique por
  `(aluno, tópico, perfil BrainHex)`.
  > **`materiais.<tipo>.revisao`** é o sinal de "este material mudou" para o
  > cliente. A regeração faz `UPDATE` in place sem trocar `source_hash` — e não
  > pode trocar, porque `source_hash` governa a dedup de geração —, então a URL
  > no Storage (que embute `generation-<source_hash>`) continua a mesma. Sem
  > `revisao`, o cache do mobile nunca rebaixa o arquivo: ele é chaveado pela
  > URL, **não revalida**, e a expiração de 3 dias é renovada a cada acesso.
  >
  > É por MATERIAL, não por personalização: regerar o texto não pode invalidar
  > áudio e apresentação. No mobile ela é carimbada **no payload do bloco**
  > (`normalizeMediaBlocks`), nunca na URL — `resumeIdentity` deriva a posição
  > de retomada da URL, e versioná-la faria o aluno perder o progresso a cada
  > regeração.

- `classe_arco_narrativo` — a história da turma que o professor escreve (#145, `20261102_16`),
  uma linha por classe. Só o professor dono lê e escreve (o aluno não lê; o arco chega a ele
  dentro do material). **Guardar é banco, usar é API**: o console grava direto (aba História
  de Personalizações) e `fetch_personalizacao_context` põe o arco no contexto, no prompt do
  microservice (`class_story_arc` → `buildClassStoryArcSection`) e nos prompts Python
  (`arco_narrativo_turma`). O arco é moldura comum aos 7 perfis; a voz continua a da
  assinatura editorial do perfil.
  - **Entra no `source_hash` só quando existe.** Turma sem arco mantém o hash de antes; editar o
    arco invalida o material da turma (e refaz o enriquecimento uma vez por conteúdo).
  - **O banco marca para regerar:** `fn_enqueue_arco_narrativo_job` enfileira `class_delta_sync`
    da turma inteira, com a mesma coalescência e o mesmo portão de geração manual do editor.
  - Cards não recebem o arco: são reaproveitados entre perfis e gerações, e ficariam com
    histórias diferentes lado a lado.
  > **Conteúdo idêntico se vincula, não gera** (`20261104_08`, spec
  > `2026-11-04-reuso-de-personalizacao-design.md`). Antes da expansão, o worker
  > compara `impressao_conteudo` (`reuso_personalizacao.py`): SHA-256 do que entra
  > na geração, **sem nenhum id, URL ou caminho**, com o hash dos bytes de cada
  > arquivo. `source_hash` não serve para isso porque inclui os ids. Nome,
  > descrição e objetivo do tópico ficam de fora por decisão: só o conteúdo importa.
  > Bateu, `trailup_vincular_personalizacao` cria a linha da turma citando os
  > **mesmos arquivos** da origem, sem modelo, microservice nem TTS.
  >
  > **A linha da turma é o vínculo**: uma linha por turma, de propósito. RLS,
  > gateway, retenção, trava do estudo, progresso e telemetria continuam por linha
  > da turma, e o app instalado funciona sem mudança. Um caminho
  > `brainhex/<perfil>/classe-N/...` **não prova mais** que o material é da turma N.
  >
  > Editar desvincula só a linha editada: o gatilho `trg_conteudo_personalizado_reuso`
  > zera as duas colunas quando `source_hash` muda. O material da outra turma não
  > muda, e o arquivo fica enquanto alguém o citar (`_ainda_usado`). O gatilho também
  > impede a forja: cliente não muda essas colunas, e mudar `materiais` por ele marca
  > `editado`. Sem isso, com o reuso entre professores, uma linha adulterada serviria
  > material a outra turma. Refinar à mão (`regenerar/documento`, `regenerar/slide`)
  > marca `editado` também: não serve de origem.

  > **O aluno só vê material que o professor aprovou** (`20261110_09`). Colunas
  > `aprovacao` (`pendente`|`aprovado`|`recusado`), `aprovacao_por`, `aprovacao_em`,
  > `aprovacao_motivo` e `conteudo_versao`. Todo INSERT nasce `pendente`, e o gatilho
  > `trg_conteudo_personalizado_aprovacao` devolve para `pendente` (e sobe a versão)
  > quando `materiais`, `plano` ou `source_hash` mudam — **ignorando as chaves de
  > controle que começam com `_`** (`_geracao_falhas` do worker). Chave de controle
  > nova em `materiais` precisa desse prefixo, senão cada retentativa derruba a
  > aprovação. Só o professor dono (JWT) muda o estado: a API e o worker escrevem
  > sem JWT e o gatilho mantém o estado antigo em silêncio — **nenhum caminho de
  > geração aprova sozinho**. O console decide pela RPC `personalizacao_decidir`
  > (Supabase direto, com a versão que o professor viu; versão velha = `40001`).
  >
  > A barreira é uma policy **RESTRICTIVE** (`conteudo_personalizado_aprovado_sel`),
  > não uma reescrita das permissivas: ela compõe com `estudo_trava_sel` e com o que
  > outra frente acrescentar. `cards_personalizados` herda pela restritiva
  > `cards_personalizados_aprovado_sel`. A API lê por cima da RLS, então as rotas que
  > entregam material ao aluno repetem o filtro (`_so_aprovados` em
  > `api/v1/personalizacao.py`). O progresso (`trailup_progresso_percurso`) só conta
  > material aprovado, e o aviso "Material novo para você" sai na aprovação, não na
  > geração.

- `cards_personalizados`, `atividades_personalizadas`, `questoes_personalizadas` — artefatos desnormalizados (com `ativo`/`obsoleto_em`).
- `fontes_personalizacao` — fontes do professor (upload/link), `visibilidade` `classe|aluno`.
- `personalizacao_jobs` + `personalizacao_job_targets` — fila assíncrona
  (`enrollment`, `class-delta`, `class-theme`, `student-cleanup`, `full-sync`).
  **`class_delta_sync` é enfileirado pelo BANCO**, não pela API
  (`20260827_03`): `fn_enqueue_class_delta_job` dispara em `topicos`,
  `conteudos`, `atividades`, `questoes` e `cards` — as cinco tabelas que o
  editor de trilha escreve. Salvar **é** o disparo; o console não chama nada
  depois. Isso e o `class_theme_sync` (`fn_enqueue_classe_mapa_tema_job`) são
  a aplicação direta da regra de fronteira: enfileirar não tem modelo de
  linguagem no meio, e a API hibernando fazia todo save do professor falhar
  com 502. Quem **processa** a fila continua na API — isso é geração, é IA.

  **`student_enrollment` também é enfileirado pelo BANCO** (`20261011_02`):
  `fn_enqueue_student_enrollment_job`, AFTER INSERT em `classe_aluno`. Grava o
  mesmo job que a API criava para o console (escopo, alvos com o aluno e o
  perfil dominante, `target_profile_map`), só com `trigger_source`/`reason`
  próprios. Não duplica com job `pending`/`processing` do mesmo aluno e turma,
  e falha ao enfileirar não desfaz a matrícula. O console não chama mais
  `POST /personalizar/jobs/enrollment`. Dívida: o endpoint continua existindo
  (e deduplica contra o job do trigger, porque o escopo é idêntico) — não use
  como precedente.

- **Duplicar turma, tópico e atividade são funções do banco**, cada uma numa
  transação (`20261011_01`, `_03`, `_04`): `duplicar_classe`, `duplicar_topico`,
  `duplicar_atividade`. O console só chama `supabase.rpc(...)`. Antes a cópia era
  dezenas de INSERT no cliente, sem transação, e perdia colunas (anexos em
  `conteudos.metadata`, pontuação e regras das atividades, mídia das questões, cor
  e ordem dos cards). Todas conferem a posse **antes** de ler (`NOT EXISTS` sobre
  `app_classes_do_professor()`, nunca `NOT IN`). **Não copiam** matrícula, progresso,
  telemetria, personalização, nem as ligações `next`/`depende` do tópico. Os arquivos
  no Storage também não são copiados: a cópia aponta para os mesmos caminhos.
  Por isso apagar NUNCA remove arquivo direto: os gatilhos de `20261104_05`
  (`conteudos`, `midias`, `questoes`, `cards`, `conteudo_personalizado`) põem o
  caminho na `retencao_fila_externa`, e o worker só apaga se nenhuma outra linha
  ainda apontar para ele. Ver `docs/lgpd/storage-buckets-e-r2.md`.
  Ao criar uma função de cópia nova, copie o molde de `duplicar_classe` e acrescente
  o teste de estrutura (`api/tests/test_migration_duplicar_*.py`).

  Dois detalhes que não são acidentais. **Coalescência:** o trigger funde o
  evento no job `pending` da classe (travando a linha com `FOR UPDATE`) em vez
  de criar um por linha — sem isso, a reordenação de tópicos (um `UPDATE` por
  linha) viraria N jobs. Job já em `processing` nunca é reaproveitado: o
  worker já leu o `total_targets` dele. **Escopo na fusão:** se qualquer um
  dos lados pediu o tópico inteiro, a fusão é o tópico inteiro — a união crua
  de `conteudo_ids` encolheria o escopo e deixaria conteúdo sem regerar.

  A listagem no console também não passa mais pela API: o professor lê
  `personalizacao_jobs` direto, autorizado por
  `personalizacao_jobs_professor_sel` (via `app_classes_do_professor()`).

  **Gerar em lote é RPC** (`20261115_03`): `personalizacao_gerar_em_lote(classe,
  tópicos, conteúdos, perfis)` cria o mesmo job manual que a API criava
  (`manual_profile_generate_all` sem escopo, `manual_profile_generate` com
  escopo), com a mesma trava, deduplicação e retomada de
  `enqueue_personalizacao_job`. Perfis vazios = os da turma
  (`personalizacao_perfis_da_turma`), e aí o payload vai com
  `brainhex_profile_keys = []` para o worker seguir filtrando pela turma; o
  console manda vazio quando a escolha é exatamente essa. Pedido sem nada da
  turma ou sem perfil é recusado (`22023`), nunca vira job vazio. Dívida:
  `/jobs/manual-generate` e `/jobs/manual-generate-all` continuam existindo e
  deduplicam contra a RPC; não use como precedente.

  **Uma base por vez, entre jobs.** Coalescer no enfileiramento não basta:
  pedido manual, retry e class-delta criam jobs distintos com o mesmo alvo. O
  worker só marca um target `processing` se nenhum outro da mesma base
  (turma × tópico × conteúdo × perfil × aluno × `media_kind`) estiver
  `processing` recente (`tomar_target_para_processar`, com
  `pg_advisory_xact_lock` — de transação, vale pelo pooler). Quem acha a base
  ocupada fica `pending` sem gastar tentativa. Sem isso, em 02/11, a base do
  achiever da turma 68 foi gerada 5 vezes do zero e um job invalidava o outro
  (`stale_generation`). Prova da corrida: `test_e2e_base_um_job_por_vez.py`.

  **KPIs da fila** (#14, `20261102_12`): a RPC `personalizacao_kpis_operacionais`
  (`SECURITY INVOKER`, card "Fila de personalização" no painel da turma) agrega latência,
  falha, reprocessamento e os gatilhos do cap. 10 §11, com o SLO em
  `app_config.personalizacao_kpi_slo`. O tempo por formato vem de
  `processing_started_at`/`_finished_at`/`_runs` em `personalizacao_job_targets`, que
  **só o gatilho `trg_job_target_relogio` escreve** (ignora o que vier no UPDATE). Ele
  mede de `processing` até o estado final: caminho novo de worker que leve um target ao
  fim **sem passar por `processing`** fica sem duração. `processing_runs` não zera na
  retomada manual (`attempts` zera).
- `personalizacao_sugestao` + `personalizacao_sugestao_log` — ordem **aconselhada**
  de consumo do material por `(aluno × tópico × conteúdo)` e o histórico
  append-only de cada decisão (`criada`/`revisada`/`mantida`). Motor
  determinístico em `api/app/services/sugestao_material.py`; o repositório só
  opera se **as duas** tabelas existirem (sem log, a métrica de efetividade
  ficaria furada justamente onde vai olhar). Ver
  `docs/superpowers/specs/2026-08-25-sugestao-de-material-por-aluno-design.md`.
  Cada item da ordem leva `evidencias` (regra do catálogo
  `evidencias_pedagogicas.py`, fontes `DAT-xx`, confiança e os números do
  aluno); o peso por perfil é **hipótese sem evidência** e a emoção não
  reordena. Mudou regra, suba `CATALOGO_VERSAO`: o log grava a versão (#66).

  **A ordem tem camadas, recalculadas a cada decisão** (`20261102_07`). Ver
  `docs/superpowers/specs/2026-11-01-recomendacao-conteudo-x-aluno-design.md`.
  Da mais forte para a mais fraca:
  - **0, necessidade do aluno:** dificuldade no tópico (acerto médio baixo nas atividades
    concluídas) põe os cards no topo (DAT-21);
  - **1, o que o conteúdo pede:** formato `essencial` em `conteudo_demanda_formato`
    (visual → apresentação, escrito → texto, sonoro → áudio, prática → cards). O
    nível `ajuda` só soma pontos;
  - **2, o que o aluno mostrou:** telemetria e desempenho (`score_sinal`) mais o nível
    `ajuda` do conteúdo;
  - **3, desempate:** perfil (só o que passa da fatia uniforme do vetor de afinidades) e
    modo declarado (`score_preferencia`). Os dois são hipótese no catálogo, então só
    decidem quando nada acima separa os formatos (25/11, `CATALOGO_VERSAO` 2026-11-25).

  **O motor é o único que reordena formatos** (25/11). O app monta o percurso numa ordem
  fixa, igual para todos (`personalization.ts`), e só a sugestão a muda
  (`ordenarPorSugestao`). O modo, o formato do plano e o `ui_config` não reordenam mais.
  A chave do passo sem `metadata.itemKey` continua a da ordem antiga do modo, para não
  deslocar progresso salvo. O modo continua decidindo só onde ficam as atividades
  (`buildBlocksForTopico`). Testado em 25/11: o `gemini-decision-1`, com e sem RAG,
  acertou 9 de 12 cenários contra 12 do motor (ignorou "dificuldade → cards").

  A preferência do aluno não passa por cima do conteúdo que depende de um formato.
  Alerta de estudo recorrente vai para o log como observação e não reordena.

  A análise do conteúdo é IA, então é API: o worker faz uma chamada por tópico
  (`demanda_formato.py`, versão própria). Sem modelo, uma regra fixa grava `origem =
  'heuristica'`, e essa regra não conta como atual: o modelo é tentado de novo depois da
  pausa. Quem marca a revisão é o banco. Atividade concluída e análise nova do conteúdo
  ligam `revisao_pendente`, e a API revisa na próxima leitura ou no próximo ciclo, mesmo
  sem material no lote. O aluno lê a própria sugestão direto do Supabase (policy +
  trava do estudo). `motivo_aluno` é a frase que vai para a tela; `motivos`, nunca.
  A identidade dos passos no app é calculada na ordem canônica, antes de a sugestão
  reordenar: reordenar não pode mudar `item_key` nem id.
- **Estudo de efetividade (#13):** `estudo_coorte`, `marco_produto` e
  `topico_aluno_conclusao` (`20261102_02`), e a RPC `metricas_estudo_coortes` (`_03`).
  - **Cohort = turma com data de corte.** O baseline é `[baseline_inicio, corte)` e a
    turma de comparação também tem corte.
  - **O registro é prospectivo**: a RPC recusa baseline no passado, e um gatilho trava o
    corte quando a data dele chega. Não "conserte" isso dando `UPDATE` como dono: escolher
    a janela depois de ver o dado é o viés que a trava impede.
  - **Cada migration aplicada vira marco** (gatilho em `alembic_version`, que nunca derruba
    a migration).
  - **Célula com menos de `n_minimo` alunos volta nula.** As contagens cruas
    (`estudo_indicadores_*`) não têm EXECUTE para cliente nenhum.
  - **A trava da personalização** (`20261102_05`) retém a turma desde o registro. A intervenção
    é liberada no corte, e a comparação no dia seguinte ao `fim`. A liberação é pela data, sem
    job, e a regra está numa função só, `estudo_coorte_retem`. A trava **esconde, não impede a
    geração**:
    - uma policy `RESTRICTIVE` de SELECT esconde do aluno `conteudo_personalizado`,
      `cards_personalizados`, `boss_falas`, `personalizacao_jobs` e `personalizacao_sugestao`
      (esta pela `20261102_07`); o professor dono continua vendo;
    - a API repete a trava onde ela lê como `service_role`, por cima da RLS. O grafo só mede
      (`RETIDA_SPECIALIST_NODES`), `POST /personalizar` responde 409, a sugestão nem é criada e a
      listagem do aluno tira a turma (`EstudoRepository`).

    **Caminho novo que entregue personalização ao aluno pela API precisa perguntar a
    `EstudoRepository`.** A RLS não o cobre. A contaminação na RPC é a exposição medida (tempo
    ativo no escopo `material` dentro da janela retida). Ver
    `docs/superpowers/specs/2026-11-01-cohort-e-baseline-design.md` §6.
  - **Migration que regrava `metricas_estudo_coortes` parte da última versão, não da `_03`.** A
    `20261104_04` partiu da `_03` e apagou a trava do relatório; a `20261105_11` a devolveu.
  - **Análise longitudinal (#19, `20261105_12`):** `metricas_estudo_longitudinal` lê a mesma conta
    (a janela ganhou `p_perfil`, opcional) e classifica cada indicador em `sustentado`,
    `ganho_nao_mantido`, `pico_isolado`, `sem_ganho` ou `amostra_insuficiente`. O limiar é o
    desvio-padrão semanal do baseline: regra descritiva, não teste de significância. Ver
    `docs/superpowers/specs/2026-11-05-analise-longitudinal-design.md`.
- **Rank do evento** (`20261104_01`, #155): `evento_inscricoes` + `ranks.evento_id`. Abrir o evento
  cria um rank por critério de `eventos_classe.arena_criterios` (só `pontuacao`, `missoes` e
  `ranqueada`, os que respeitam a janela) com `inicio`/`fim` do evento, e a `_todas` conta **só os
  inscritos** nele — e conta duelo ali, a única exceção ao `fora_do_xp` fora do `ranqueada`.
  Inscrever e sair são RPCs (`evento_classe_inscrever`/`_sair`); o cliente só lê a tabela. Ninguém
  escreve rank com `evento_id` por fora (`fn_ranks_guarda`), e como ele nasce com `fim`, nem
  `vw_ranks_info_por_classe` nem o "Novo período" o tratam como período da turma. Ao mexer na view,
  o filtro de inscritos é um `EXISTS` de propósito: função ali pede EXECUTE para o cliente.
- **Duelo no evento** (`20261105_15`, #154): `guilda_desafios.evento_id` + `consequencia = 'evento'`
  (CHECK). A consequência já tira o Elo e a aposta no fechamento; quem cria é só `evento_duelo_criar`,
  que exige o evento aberto e **todo convocado inscrito**, e aceitar o convite cobra o mesmo
  (`fn_evento_duelo_cobrar`). No rank do evento, o `ranqueada` conta também os duelos daquele evento.
  **Pareamento** (`20261105_16`): no evento o adversário vem dos `k` inscritos de desempenho mais
  próximo (`evento_sugerir_adversarios`, que devolve só nomes); o desempenho é o Elo de quem já jogou
  e o acerto convertido de quem não. Guilda pela média, com limite de tamanho. Parâmetros em
  `app_config` (`evento_pareamento_*`). O Social continua com escolha livre.
  **Missão de guilda** (`20261105_13`): com `missoes.alvo_por_membro` (padrão das novas), o alvo é
  alvo × membros ativos, para a via em guilda render o mesmo que a individual. A paridade é medida
  no `painel_tecnico` (`20261105_23`, gatilho `paridade_guilda`): XP sem duelo por atividade
  concluída, em guilda × fora, com limiar e mínimo em `app_config` (`paridade_guilda_*`).
- `boss_falas` — nome e falas do boss por `(conteúdo × perfil BrainHex)` (`20261101_11`):
  entrada, derrota, provocação de dano, marcos de metade/um quarto da vida, alerta de tempo,
  contra-ataque e a mensagem de vitória. **Gerar é IA, então é API**: o worker da fila faz uma
  chamada ao modelo por tópico × perfil nos jobs de base por perfil
  (`_gerar_falas_boss_do_job` → `app/services/boss_falas.py`), só para os perfis que têm
  batalha no app (`PERFIS_COM_BATALHA`, em paridade testada com `BATTLE_PROFILES` do mobile),
  pula quando o `source_hash` bate e nunca marca target como `failed`. **Ler é banco**: o mobile lê direto
  (`useFalasDoBoss`, RLS `app_minhas_classes()`) e sorteia no aparelho
  (`mobile/src/utils/bossFalas.ts`); sem linha, valem as falas fixas do `IAContext`. O nome
  gerado entra no inimigo, mas o `enemy.id` **não muda** — ele está na chave do estado salvo
  da batalha, e trocá-lo zeraria o boss do aluno. Versão própria (`BOSS_FALAS_VERSION`): subir
  `_PERSONALIZACAO_PIPELINE_VERSION` por causa de fala regeraria a mídia de todas as turmas.

  **Conteúdo idêntico copia, não chama o modelo** (`_copiar_falas_iguais`, e
  `_copiar_demandas_iguais` em `conteudo_demanda_formato`). `source_hash` inclui `conteudo_id` e
  nunca bate entre turmas; quem compara é a `impressao_conteudo`. A impressão da turma nova é
  **calculada na hora** (`_leitor_de_impressoes`), não lida da coluna: as duas fases rodam antes dos
  targets do poll, quando a turma nova ainda não tem linha. Só serve de origem o que o modelo geraria
  igual hoje: versão atual, hash recalculado batendo e o mesmo texto (a impressão gravada anda atrás
  do conteúdo). Fala desligada pelo professor, análise do professor e regra fixa não servem. Falha no
  reuso segue para o modelo. Efeito aceito, o mesmo do material: a fala pode citar o tópico de origem.
  **Nome próprio por perfil é garantido na gravação**, não no prompt: os perfis de um tópico são
  gerados um depois do outro (cada um recebe `nomes_em_uso`), e `nome_unico` relê os nomes sob
  `pg_advisory_xact_lock` do tópico e acrescenta o epíteto do perfil a nome igual ou que só troca o
  título. O prompt recebe a assinatura editorial inteira (`_assinatura`), amarrada a momentos da
  batalha; ela entra no `source_hash`, então mudar a voz de um perfil regera as falas dele.
- `molduras.imagem_url` + `molduras.abertura` — moldura cadastrada na Administração (`20261105_28`).
  `NULL` nas duas quer dizer "usa o desenho do pacote": as 40 originais continuam no pacote do app, e o
  console as mostra de `frontend/public/molduras/`. Cadastro, edição e remoção são RPC
  (`admin_moldura_gravar`, `admin_moldura_remover`, só `app_e_dono()`), e o console sobe o arquivo direto
  no bucket público `molduras`, sem passar pela API. As duas devolvem `imagem_anterior`, e quem apaga o
  arquivo velho é o console, **depois** de o banco confirmar. `codigo` não muda, porque está em
  `moldura_aluno`, e moldura com dono não sai: a recusa é `23503`, e o caminho é desligar a chave. **Só
  build novo mostra imagem do banco:** não há OTA, e o app antigo descarta código que não conhece e fica
  com o desenho do pacote nas que já existem.
- **Trilha gerada pela IA no console** (edge `generate-content-ai`, modo `trail`). Quatro coisas
  que não são óbvias:
  - **Uma requisição por tópico** (#1093). Fazer o esqueleto e todos os tópicos num pedido só
    passava dos 150 s de relógio do worker no plano Free: 504 no gateway e 546 (`WORKER_LIMIT`)
    sem corpo, e o professor perdia a trilha inteira. Quem encadeia os pedidos é o console.
  - **Gemini em 503 pula para o modelo reserva** (#1095), em vez de girar as chaves: a sobrecarga
    é do modelo, não da cota. Os modelos 3.x gastam parte do orçamento de saída raciocinando, e o
    detalhe do tópico cortava em `MAX_TOKENS` (422 `ai_truncated`, #1097).
  - **`trilha_rascunho`** (`20261110_08`, #1098): uma linha por turma, gravada pelo console a cada
    etapa, para um erro no meio não jogar fora a cota já gasta. É banco, não API. O professor dono
    lê e escreve; o aluno não lê. Os anexos não entram no rascunho, ficam só em memória.
  - **A IA lê os arquivos do professor** (#1113): PDF inteiro como `inlineData`, PPTX e DOCX pelo
    texto e pelas imagens, até 10 MB por pedido. A mídia só fica se apontar para um arquivo do
    professor ou para um link; antes, sem arquivo, o esquema obrigava a IA a inventar "Resumo de…".
  Tópico gerado nasce em rascunho (visibilidade, abaixo) e o material personalizado espera a
  aprovação do professor: nada que a IA gerou chega ao aluno sem uma decisão.
- `chat_guia_registros` — **o que cada pergunta ao Guia era, nunca o que o aluno escreveu**
  (`20261118_01`). Uma linha por pergunta: `intencao`, `assunto`, `conceitos` e `dificuldade`.
  - **Quem classifica é o modelo, na mesma chamada que responde** (campo `registro` de
    `MentorChatLLMResult`, obrigatório no schema): nenhuma chamada nem cota a mais. Navegação sem
    modelo grava `origem = 'regra'`, e a resposta de reserva grava `reserva` sem classificar nada.
  - **O mascarador é a segunda barreira** (`app/services/mascaramento_chat.py`): tira nome e apelido do
    aluno e dos colegas da turma (sem diferenciar acento), e-mail, telefone, CPF, link, @usuário e
    número longo. Conceito que contém nome sai inteiro. Efeito aceito: um conceito igual ao nome de um
    colega ("Luz", "Rosa") também sai.
  - **Volta ao Guia como `memoria_do_guia`**, perto do fim do payload (ordem é cache): conceitos com
    dificuldade, dúvidas recentes do tópico, pedidos de resposta e, com **3 alunos ou mais**, os
    conceitos em que a turma trava. Com menos, "a turma trava em X" apontaria uma pessoa. A leitura
    nunca levanta: falha vira memória vazia (log `chat_guia.`).
  - **Ler é banco:** o aluno lê as próprias linhas e o professor as das turmas dele. O cliente não
    escreve. Para métricas, as views `vw_chat_guia_aluno_topico` (com o acerto nas tentativas **antes e
    depois** da primeira conversa no tópico, que é coincidência no tempo e não efeito do chat),
    `vw_chat_guia_conceitos_turma` e `vw_chat_guia_turma_topico`, todas `security_invoker`. A aba
    **Guia** do painel da turma (`dashboard/AbaGuia.tsx`) lê as três direto do Supabase, e o texto
    dela nunca chama o antes e depois de efeito do Guia.
  - A gravação vai numa transação própria, depois do `ia_decision_logs`: falhar não leva o log nem a
    resposta. Prazo de 395 dias (730 com pesquisa). O texto cru continua em `ia_decision_logs`, com o
    prazo da `20261003_09`.
- `aluno_preferencias_guia` — **do que o aluno gosta e que jeito de conversar funciona com ele**
  (`20261124_04`), uma linha por aluno, para o Guia explicar com exemplos do mundo dele.
  - **Gostos de catálogo fixo** (16 temas, CHECK na tabela), **resumo livre** de até 400 caracteres
    e **postura** (`instigar`, `acolher`, `pragmatico`). O catálogo está em três lugares com paridade
    testada: a migration, `app/services/preferencias_do_guia.py` e `mobile/src/utils/preferenciasDoGuia.ts`.
  - **O modelo escreve na mesma chamada que responde** (`registro.preferencias`, fora de "required":
    só vem quando a mensagem revela algo novo, e então é o estado inteiro). A API filtra pelo
    catálogo e mascara o resumo. O prompt proíbe dado sensível (saúde, religião, política,
    sexualidade, origem, família, contato); **isso é prompt, não filtro**: o mascarador só tira nome,
    contato e documento.
  - **Só o aluno lê** (Perfil > O que o Guia sabe de você). O professor **não tem policy, de
    propósito**: é o que o aluno conta da vida dele ao Guia. Não "conserte" a ausência.
  - O cliente não escreve: apaga e liga ou desliga pelas RPCs `guia_preferencias_apagar` e
    `guia_preferencias_coleta`. Desligar apaga. Com a coleta desligada a API não manda o bloco ao Guia
    e o UPSERT dela não toca a linha (`WHERE coleta_ligada`). Leitura que falha conta como desligada.
  - Gostos e resumo não vão ao `ia_decision_logs` (a rota tira `registro.preferencias` do log cru).
    Prazo de 395 dias parada, pelo `atualizado_em`.
- `consentimento_cuidado` + `aluno_momento_cuidado` — modo de cuidado (`20261120_04`, `_02`;
  spec `2026-11-20-modo-de-cuidado-design.md`): o app tira a pressão do estudo quando o uso sugere
  sobrecarga ou o aluno diz ao Guia que não está bem. Regras que não são óbvias:
  - **Versão própria do consentimento** (`consentimento_cuidado_versao_vigente()`, igual a
    `CONSENTIMENTO_CUIDADO_VERSAO` no app). A pergunta é uma só, `aluno_cuidado_permitido(uuid)`;
    menor precisa também de `finalidades ->> 'cuidado'` do responsável na mesma versão. Revogar
    (aluno ou responsável) apaga os momentos. A prova sobrevive à conta, anonimizada, como os outros
    consentimentos.
  - **O professor não tem policy na tabela base.** Ele lê só por `cuidado_da_turma`, que confere a
    posse e **não devolve `nivel`**. Policy de SELECT para o professor em `aluno_momento_cuidado`
    vazaria o nível: não "conserte" a ausência.
  - **`fn_cronometro_ligado` consulta o cuidado:** com momento de `expira_em` futuro, a tentativa
    nova nasce sem cronômetro, sem tocar em `aluno_cronometro` (a escolha do aluno fica). A
    tentativa já aberta mantém o prazo; só a tela esconde a contagem.
  - **`chat_guia_registros` não guarda o nível.** `registro.bem_estar` sai na mesma chamada do Guia
    e vai só para o modo de cuidado; `normalizar_registro` o descarta.
  - **A barreira do CVV vem antes do modo restrito e do modelo** (`risco_no_chat.py`): é texto
    fixo, informação de segurança, não IA. Vale com o modelo fora do ar e para quem a IA está
    barrada. CVV e técnicas valem para todos, sem consentimento e sem gravar nada.
- `intervencoes` — insights da turma (aba Insights do console, `20260929_01`):
  sugestões/observações que a IA escreve, em lotes (`geracao_id`), por turma
  ou por aluno (estes vêm do `agente_intervencao`, quando um alerta de estudo
  se repete; uma pendente por aluno × alerta a cada 7 dias). **Só a geração passa pela API**
  (`POST /api/v1/insights/turma/{classe_id}/gerar`, em segundo plano, com
  intervalo mínimo de 5 min); listar, aceitar e ignorar é Supabase direto. O
  aluno não lê; o professor só atualiza `status`/`motivo_descarte`/`resolved_at`
  (GRANT por coluna) — nunca o texto que a IA gravou. Sem modelo disponível,
  nada é gravado: não existe insight "de reserva".
- **XP é `eventos_aluno.valor` sem `fora_do_xp`** (`20261103_15`, #154). Duelo contra adversário
  (existe equipe 2) não entra em XP: vale no critério `ranqueada`, no Elo e nas moedas, e recusar
  batalha não custa rank, faixa nem nota. A marca é carimbada por gatilho na escrita e o cliente não a
  escolhe. Desafio cooperativo continua no XP. **Conta nova de XP tem de filtrar `NOT fora_do_xp`**:
  hoje são cinco (`pontuacao` do rank, apuração do evento, `aluno_faixa_xp`, `fn_xp_da_matricula` e
  `professor_notas_da_turma`). Não troque a coluna por função dentro da view do ranking: ela pediria
  EXECUTE para o cliente, e foi assim que o ranking deu `42501` em 29/10.
- `diagnostico_topico` + `diagnostico_topico_gabarito` — diagnóstico curto **antes do tópico** (#137,
  `20261105_22`): 3 a 5 perguntas sobre o que o aluno já sabe, que viram um nível (`inicial`/
  `intermediario`/`avancado`). **A IA só escreve as perguntas** (worker `app/services/diagnostico_topico.py`,
  fila no banco); pedir, corrigir, decidir o nível, dispensar e desistir são do banco, e o app fala direto
  com as RPCs `diagnostico_pedir`/`_responder`/`_dispensar`. O gabarito mora numa tabela sem policy e sem
  GRANT: o cliente nunca o lê, quem corrige é `diagnostico_responder`. **Não gera material nem mexe no
  `source_hash`**; uma vez por aluno e tópico, só antes de começar (`ja_iniciado` não cria nada); opcional e
  sem nota. Cota estourada ou modelo fora: espera 2^n min e, na 3ª falha, `sem_ia` e o aluno segue o tópico
  como sempre. Turma retida pelo estudo recebe `retido` e a policy `RESTRICTIVE` a esconde. O nível chega
  ao grafo em `diagnosticos_topico` (declarado em `TrailUpState`), só dos respondidos; **os nós ainda não o
  usam para decidir nada**, e por isso o texto do app descreve o ponto de partida sem prometer adaptação.
- **Visibilidade do tópico** (`topicos.publicacao`: `rascunho|publicado|agendado`,
  `publicar_em`; `20261110_10`). Tópico novo nasce `rascunho` (trilha da IA e
  duplicar também); o que já existia ficou `publicado`. Quem vê é decidido **na
  leitura**, por `app_topico_liberado` contra `now()`: o agendado aparece no minuto
  marcado sem depender de nada rodar. Esconder só `topicos` não basta — as policies
  das filhas sobem a cadeia por helpers `SECURITY DEFINER` e o material vazaria —,
  então há uma policy **RESTRICTIVE** de SELECT no tópico e em toda tabela que
  carrega material dele (conteúdos, atividades, questões, cards, mídias, o
  personalizado…), compondo com a da aprovação do personalizado sem que uma apague
  a outra. O aluno vê só "em breve" pela RPC `topicos_em_breve`, que devolve **só a
  data**, nunca nome ou id. Percentual e nota da matrícula contam só tópico
  liberado (filtro trocado no texto vivo das duas funções); mudar a visibilidade
  recalcula as matrículas da turma (gatilho por comando), e o `pg_cron`
  `trailup_topicos_agendados` passa o agendado vencido para `publicado` e
  recalcula — sem ele, quem tinha 100% continuaria com 100% depois do tópico abrir.
  RPCs `SECURITY DEFINER` que leem material por id **não** passam por essa RLS:
  cada uma tem portão próprio (`20261110_11`) — `fn_questao_acesso` (responder,
  conferência, correção) e `atividade_iniciar_tentativa` recusam com
  `topico_nao_publicado`; `fn_questao_liberada_para` (arena, guilda, chat) e os
  cards personalizados de `bag_listar` filtram. Arena, guilda e Bag já pediam
  material começado ou visto, então o furo era tópico despublicado depois de
  aberto ou id adivinhado. **RPC DEFINER nova que lê material por id precisa do
  mesmo portão**; a RLS não a cobre.
- `classe_orientacao_ia` — o que o professor pede e o que pede para **evitar** na IA, uma
  linha por turma (`20261115_01`). Lê e escreve só o dono da turma, direto pelo Supabase; o
  aluno não lê. A edge function `generate-content-ai` **não lê a tabela**: o console manda
  `orientacao` no corpo de todo pedido (esqueleto, cada tópico, gerar o que falta, "Pedir
  ajuste", descrição e sugestões de um conteúdo), junto de `existentes` — as perguntas que a IA
  não pode repetir (as do tópico no banco e as da fila de revisão; na trilha, as dos outros
  tópicos da proposta). A regra de "repetida" é uma só, em `repetidas.ts` da função, e o console
  a importa de lá; a função filtra a saída, porque o modelo nem sempre obedece ao prompt. O
  modo `content` não completa mais até 10 com card/atividade genéricos: eram o mesmo texto em
  toda geração.
- `alteracao_professor` + `alteracao_aluno` — o professor mudou um conteúdo ou
  uma atividade que algum aluno já viu ou fez (`20261101_12`). **O banco
  registra** (gatilho nas quatro tabelas do editor e em `questao_gabarito`, só
  quando quem salva é o dono da turma) e **a IA decide**: cosmético × relevante,
  e, por aluno, se precisa revisar (worker `alteracao_professor_loop`). Sem
  modelo, fica `pendente_analise`: nada é inventado, o aluno não vê selo e o
  professor decide no console (`alteracao_decidir`). Gabarito corrigido é
  recorrigido pelo banco e a nota só sobe. Revisão pedida guarda a nota de antes
  (`nota_anterior`) e `trailup_recalcular_nota_classe_aluno` usa a maior. Ela
  **nunca** mexe em `atividade_aluno.status`: o progresso continua concluído. O
  aviso sai por `notificacoes_ia`. `alteracao_professor` guarda o gabarito antes
  e depois e o aluno não a lê; ele lê só `alteracao_aluno`.
- **A nota média da matrícula é do banco** (`classe_aluno."notaMedia"`, `20261101_10`).
  Antes ninguém a gravava, e console, CSV de notas e modelo de evasão liam uma
  coluna vazia. A conta é `trailup_recalcular_nota_classe_aluno`:
  10 × pontos obtidos ÷ pontos possíveis. Prazo vencido sem entrega conta 0 até o
  professor dar nota, e **sem nada avaliado o resultado é NULL, não 0**. Quem
  dispara a conta:
  - o gancho em `trailup_recalcular_classe_aluno`;
  - `trailup_recalcular_notas_com_prazo`, de hora em hora pelo `pg_cron`
    (`trailup_notas_com_prazo`), para o prazo que vence sem ninguém gravar nada.

  O cliente não grava a nota. Quando `anon` ou `authenticated` escreve
  `"notaMedia"` sem a marca `trailup.nota_pelo_banco`, o gatilho
  `trg_classe_aluno_nota_pelo_banco` **ignora** o valor em silêncio: o UPDATE
  mantém o antigo e o INSERT grava NULL. Não há erro. NULL é "sem nota" em
  toda parte (faixa `sem_dado` nas views, fora da média da turma). Não volte a
  tratar "0 sem progresso" como sem nota.
- **Faixas de XP** (#143, `20261102_10`): `xp_faixa` guarda o piso e o título de cada faixa, e o
  nível é a posição pelo piso. O app lê `aluno_faixa_xp(p_classe_id)` e mostra o título e a barra no
  Perfil. Os limites e os títulos não existem no código do app: mudar faixa é mudar a tabela. O XP é
  o **da matrícula**, a mesma conta do critério `pontuacao` do rank e do CSV do professor, sem janela
  de período, e o negativo conta como 0. Os títulos são etapas da subida, não pessoas, para não ter
  gênero.
- **Peso do XP na nota final** (#143, `20261102_13`). É uma coluna **nova**,
  `classe_aluno.nota_final`. `"notaMedia"` não muda de sentido: continua sendo só
  o desempenho nas atividades, e é ela que o risco, a distribuição e o modelo de
  evasão leem. Pôr XP ali contaria o engajamento duas vezes no modelo.
  - **A conta**, decidida em 02/11: `nota_xp = 10 × min(XP, meta) ÷ meta` e
    `nota_final = max(notaMedia, (1 − peso) × notaMedia + peso × nota_xp)`.
    - É contra a **meta da turma**, não contra o maior XP: a nota de um aluno depende só dele.
    - O XP **só soma**: quem tem pouco XP fica com a nota das atividades.
    - `notaMedia` NULL dá `nota_final` NULL, porque XP sozinho não vira nota.
  - **A configuração** é por turma, em `classe.xp_peso_nota_pct` (0 a 50, **padrão 0**)
    e `classe.xp_meta_nota` (padrão 1000). O professor edita os dois no console, em
    Turmas → Editar. Com peso 0, `nota_final` é igual a `notaMedia`. O estudo de base
    usava 2,9%, e o número do piloto é do professor.
  - **Só o banco grava**, por três gatilhos:
    - `trg_classe_aluno_z_nota_final` refaz a nota final a cada gravação de nota e ignora o
      valor do cliente. O `z` é de propósito: o BEFORE roda em ordem alfabética, e este tem
      de ler a nota já filtrada pela guarda `trg_classe_aluno_nota_pelo_banco`;
    - `trg_eventos_aluno_nota_final` recalcula quando o XP muda, só em turma com peso;
    - `trg_classe_nota_final` recalcula a turma inteira quando o peso ou a meta mudam.
  - O CSV (`professor_notas_da_turma`) traz as duas notas.
- **Tentativas de atividade pelo relógio do banco** (#136, `20261101_13`):
  - `atividade_iniciar_tentativa` abre a tentativa e devolve a que já está aberta, então reabrir o app não zera o relógio;
  - `atividade_responder_tentativa` fecha a tentativa. Ela recusa prazo vencido e tentativas esgotadas (`atividades.tentativas_max`), decide `no_tempo` e grava `atividade_aluno`;
  - **toda atividade tem limite** (`20261102_08`): `tentativas_max` é `NOT NULL`, padrão 3, e um gatilho troca o NULL do console antigo pelo padrão;
  - vale a **última** tentativa. A nova tentativa reabre **só as questões erradas** (o app pergunta `atividade_situacao_tentativas`), e cada uma acertada vale o que `penalty_retry_pct` do professor deixa;
  - a segunda chance da loja **espera a tentativa grátis acabar**: `fn_loja_checa_limite` devolve `tem_tentativa_livre` antes de a compra ser consumida;
  - o cronômetro é ligado pelo perfil (`fn_cronometro_ligado`, mesma lista de `TIMER_PROFILES` do mobile), e o aluno ou a IA podem desligá-lo (`aluno_cronometro.origem`, RPC `aluno_definir_cronometro`);
  - **o tempo não mexe na nota, só no XP**: os eventos `atividade_no_tempo_70/80/90` pagam 10 pontos cada, são cumulativos, saem uma vez por atividade e só a RPC os grava (`trg_eventos_aluno_bonus_tempo`);
  - duração e tolerância ficam em `app_config` (`cronometro_atividade_padrao_seg`, `cronometro_tolerancia_seg`).

  **Limite conhecido:** a pontuação ainda é a que o app calcula, porque o gabarito
  continua no aparelho. A RPC só limita os valores. A escrita direta do app em
  `atividade_aluno` é fechada pela fase 5 (`20261102_04`, item abaixo).
- **Questão corrigida no banco** (`20261108_01`, fases 1 e 2 de
  `docs/analises/2026-11-08-gabarito-fora-do-app-do-aluno.md`). `questao_responder` corrige,
  pontua com o multiplicador do app e só devolve o gabarito quando o app o mostraria. Ao devolver
  depois de um erro, grava a revelação. `questao_revelar_gabarito` é o "ver gabarito". A
  dissertativa manda `questaoId` à edge function, que lê a resposta esperada e grava a nota pela
  chave de serviço. `fn_questao_confere` não tem mais EXECUTE para o cliente, porque era oráculo.
  - **O app novo responde só pelas RPCs** (`mobile/src/services/questaoNoBanco.ts`) e não lê
    `questao_resposta_correta`; a questão personalizada local (id negativo) continua no aparelho.
  - **O app instalado ainda lê o gabarito e grava a resposta direto.** Fechar a coluna é a fase
    3, só depois de `app_versao_minima`. Antes disso, o app 1.0.x marca toda objetiva como errada.
  - **A conta do multiplicador mora em `fn_questao_registrar_resposta`.** Mudou a regra no app,
    mude lá também.
  - **O console já lê o gabarito de `questao_gabarito`** (#1081), o espelho que o banco mantém
    por `trg_questoes_espelha_gabarito`. É pré-requisito da fase 3: o corte tira de
    `authenticated` o SELECT em `questoes.resposta_correta`, e o professor também é
    `authenticated`. A migration do corte está na #1082, marcada para **não aplicar antes de
    `app_versao_minima = 1.0.8`** (em 12/11 a chave estava vazia em produção).
  - **Exceção: o gabarito das objetivas vai ao aparelho** (`20261124_07`, decisão da autora em
    24/11, que aceitou o risco de extração). Na web, `questao_responder` levava de 5 a 7 s por
    questão. `questao_gabaritos_offline(p_classe_id)` devolve, por múltipla escolha e V/F de tópico
    liberado da turma do aluno, as respostas que `fn_questao_confere` aceita (`aceitas`); dissertativa,
    lacuna, código, numérica e expressão ficam de fora. O app guarda isso cifrado (AES-GCM, chave por
    aluno no mesmo armazenamento: protege da leitura casual, não de quem tem o aparelho) e corrige na
    hora, inclusive sem rede (`mobile/src/services/gabaritoNoAparelho*.ts`). **A nota continua do
    banco:** a resposta vai a `questao_responder` por trás, sem rede entra numa fila no aparelho, e se o
    banco discordar vale o banco. A resposta que o app manda sai de `respostaDaAlternativa`, com as
    mesmas candidatas da migration (teste de paridade): mudou um lado, mude o outro.
- **Respostas em código, numérica e expressão** (spec B, `20261110_02`, #1083–#1085, #1094,
  #1096). Os tipos novos nascem **sem passar por `questoes.resposta_correta`**: o console grava a
  esperada direto em `questao_gabarito` (a única policy é a do professor), o CHECK
  `questoes_gabarito_fora_dos_tipos_novos` barra o caminho antigo e o espelho pula esses tipos.
  Por isso eles não esperam a fase 3. `questoes.config_resposta` é só o que o aluno precisa para
  responder; `questao_gabarito.criterios` (tolerância, domínio, critérios do código) o aluno não lê.
  - **Numérica e expressão são conferidas sem IA**, na edge `questao-conferir-resposta`, com
    `mathjs` **15.2.0** fixo na edge e no teste do frontend: versões diferentes podem dar
    respostas diferentes. `questao_responder` recusa os três tipos (`questao_corrigida_no_servidor`)
    antes de comparar texto, ou `10,0 m/s` daria errado contra `10 m/s`.
  - **Código é corrigido pela IA**, na mesma `validate-essay-answer-ai`, com prompt próprio, e a
    resposta nunca devolve o código de referência. `fn_questao_corrigida_por_ia` (dissertativa ou
    código) decide onde a esperada pode sair.
  - O tipo vale de `questoes.tipo` com a grafia exata (`codigo`, `numerica`, `expressao`), sem
    apelidos. Fora da lista, o console grava dissertação.
- **Texto rico** (spec A, `20261108_03`, #1072, #1074, #1075): `formato_texto` (`texto` | `rico`,
  padrão `texto`) em `questoes`, `atividades` e `cards`. Só o que é `rico` vira markdown com
  fórmula (MathJax 4 em SVG, química pelo mhchem) e código; o resto desenha o mesmo `Text` de antes.
  Em questão `rico`, a múltipla é conferida **pela posição** (`fn_questao_posicao_rica`), porque a
  normalização de texto faria `\(a+b\)` empatar com `\(a-b\)`.
- **E-mail sai do banco por um Google Apps Script** (`20261101_14`, no lugar da
  Brevo). Isso vale para o contato do app, o contato do site e o aviso de conta
  inativa:
  - todos passam por `fn_email_apps_script`, que lê URL e segredo do Vault e faz o `net.http_post`;
  - o código do script fica em `scripts/apps-script-email/`;
  - **um 2xx não prova envio.** O pg_net segue o 302 do Apps Script, e tanto o sucesso quanto o erro do script chegam como 200. Quem decide é `fn_email_apps_script_aceito`, que exige `"ok": true` no corpo. Uma regra que confie só no código HTTP começaria a contar o prazo de exclusão de quem nunca foi avisado.
- **`atividade_aluno`: só o servidor conclui e grava nota** (`20261102_04`, #136, fase 5).
  O app marca visita e "em andamento" e mais nada. Conclusão, nota, acerto, progresso e
  tempo saem de RPC ou gatilho `SECURITY DEFINER` (`atividade_responder_tentativa`,
  `avaliar_entrega`, o recálculo por resposta). Mais duas regras:
  - `questao_aluno` recusa a resposta do cliente depois do prazo efetivo (`prazo_expirado`),
    exceto na revisão pedida pelo professor;
  - `atividade_concluida`/`_acertada`/`_revisada` vindos do cliente exigem a atividade concluída.

  As três guardas decidem por `current_user`, não pelas claims. Por isso **função nova que
  escreva nessas tabelas precisa ser `SECURITY DEFINER`**, ou será tratada como o aluno. No
  UPDATE, a coluna nova de `atividade_aluno` nasce protegida; no INSERT, entra na lista da
  migration (o e2e reclama).
- `ia_uso_llm` — uso de modelo por chamada (`20261105_02`): prompt, provedor, modelo, tokens,
  tokens de cache e `fim` (motivo de parada). Sem aluno e sem texto, sem policy por decisão (só a API).
  Traz também `latencia_ms`, e `fim` vale `erro:<tipo>` ou `prazo_total` quando a chamada falha: cobre
  tudo o que a API chama. **Não grave o microservice aqui:** ele já mede em `usoDoModelo.ts` e o uso
  chega ao alvo da fila por `uso_do_modelo.py`, então contaria em dobro. Gravar nunca derruba nem atrasa
  a resposta (`app/services/uso_llm.py`).
- `consentimento_professor` + `aluno_nascimento_correcao` (`20261105_27`). Antes, o "li e aceito" do
  professor era só uma trava do formulário: nada era gravado. Agora segue o padrão dos outros
  `consentimento_*` (só cresce, carimbo do servidor, revogar é linha `rejected`, conta apagada deixa só a
  prova mínima), e `AceiteDosTermos` pede o aceite no console a quem não tem prova da versão vigente; se
  a leitura falhar, não pede. A aba Termos da Administração nunca reescreve prova: lê com `admin_termos`,
  registra papel por `professor_registrar_termo_papel` (o dono passa da checagem de turma) e revoga por
  `admin_termo_revogar`. **Termo do aluno (`consentimento_telemetria`) não se revoga por lá, de
  propósito:** quem liga e desliga a coleta é o aparelho, e nada no banco lê essa tabela para decidir.
  Mas o **app lê de volta**: o portão do termo (`TelemetryConsentGate`) busca a última decisão da conta
  para a versão vigente e a adota quando o aparelho não tem uma (reinstalação, outro aparelho, outro
  navegador) ou quando a da conta é mais nova. Antes ele só lia o `AsyncStorage`, e quem já tinha
  aceitado via o termo de novo — uma conta aceitou a v6 treze vezes. A câmera volta desligada: a
  permissão do sistema é de cada aparelho. Uma linha `rejected` gravada por fora, portanto, **passaria**
  a desligar a coleta no próximo início do app: decida isso antes de abrir revogação por aqui.
  `admin_aluno_nascimento_corrigir` pode tirar um menor do modo restrito, então exige motivo e guarda a
  data anterior.
- `pesquisa_avaliador` — quem a equipe aprovou na pesquisa com professores (`20261123_01`).
  **Criar conta é banco + edge function, não API:** a planilha de inscrições (Apps Script,
  `scripts/apps-script-formulario-professores/Planilha.gs`) chama a edge function
  `pesquisa-acesso`, que cria professor (já liberado, num INSERT: o UPDATE de `liberado` esbarra em
  `professor_block_self_approve`), aluno de teste e uma **turma por avaliador**, cópia da
  `app_config.pesquisa_classe_modelo_id`. A turma não é compartilhada de propósito: a posse é só
  `classe.professor_id`, e numa turma comum um avaliador encontraria a entrega já corrigida pelo
  outro. A senha só sai depois de o avaliador confirmar o e-mail e nunca é gravada. O link da
  avaliação não vai no bundle: `pesquisa_meu_acesso()` o entrega só ao avaliador e ao dono, e é
  ela que mostra a aba "Avaliar o TrailUp".

  **O Guia do aluno de teste e a Lumi do professor avaliador conhecem a avaliação**
  (`app/services/avaliacao_trailup.py`): o roteiro, o que ele marcou e as anotações dele, só nessas
  duas contas (as outras não ganham a chave `avaliacao_trailup`). O roteiro é cópia
  (`api/app/agent/prompts/pesquisa_roteiro.json`) de `roteiroDaPesquisa.ts`, com teste de paridade
  no frontend. Os dois ajudam a fazer a avaliação e **nunca sugerem nota nem opinião**: o juiz do Guia
  reprova a resposta que faz isso.

  **O Guia e a Lumi conhecem o site** (`app/services/site_trailup.py`): páginas públicas, Diário,
  vídeos, cartilha e um resumo da monografia, e mandam o endereço da página. Toda pergunta leva só o
  mapa (título e endereço, no começo do payload); os trechos entram quando a pergunta casa com uma
  seção, por palavra e sem modelo, e vão também ao juiz. As páginas são cópia gerada
  (`api/app/agent/prompts/site_trailup.json`) por `siteDosGuias.paridade.test.tsx`, que renderiza o
  site e falha quando a cópia fica velha: mudou texto do site, rode
  `ATUALIZAR_SITE_DOS_GUIAS=1 npx vitest run src/features/site/`. O resumo da monografia
  (`monografia_trailup.md`) é escrito à mão e segue os limites do que o trabalho afirma.

  **A Visão geral da turma de demonstração mostra números de EXEMPLO** (`PainelDeExemplo`,
  `exemploDaPesquisa.ts`): a rodada avalia o formato das métricas, não o dado, e não se cria aluno
  fictício para preenchê-la. Vale só com essa turma sozinha em tela e só para o avaliador; os
  valores são fixos, nunca gravados, e cada bloco leva o selo "Exemplo: valores ilustrativos". Não
  "conserte" isso ligando a turma às views reais. O aluno de exemplo abre um detalhe também de
  exemplo (`aluno/exemploDoAluno.ts`, gerado da mesma linha que dá a nota e a conclusão dele): os
  hooks do detalhe reconhecem o id `exemplo-NN` e devolvem dali, sem consultar o banco. As outras abas da
  turma seguem o mesmo acordo (`comum/exemploDasAbas.ts`, com a turma em `comum/classeDeExemplo.ts`,
  fornecida pelo `Console`): Rankings, Rank de batalhas, Guildas e Notas juntam itens de exemplo aos
  reais, sobre os mesmos 32 alunos; Conquistas e Missões somam os alunos de exemplo só na contagem do
  cartão. Em Conquistas, quem ganhou sai do critério, lido do mesmo detalhe do aluno de exemplo
  (`metricasDosAlunosDeExemplo`), para o número bater com a Visão geral. Na aba Turmas, o card soma os alunos de exemplo (Alunos e
  Conclusão) e as Matrículas os listam depois dos reais, sem remover nem termo (`turmas/exemploNaTurma.ts`).
  O aluno de teste nasce cadastrado e matriculado (`20261124_05`, gatilho em `pesquisa_avaliador`):
  ele já foi só `auth.users`, e a turma ficava com 0 até o avaliador entrar no app. A linha em `alunos`
  é a mesma que o app cria no login (`Aluno.ensureCurrent`), sem perfil, e o cadastro pelo site grava
  por cima. O avaliador continua entrando no app com ele (T7 e T8): é lá que informa a data de
  nascimento e aceita o termo. Não grave nascimento nem perfil pela migration. Ranking de exemplo tem id negativo e não tem editar nem excluir; nota dada a uma entrega de
  exemplo e guilda de exemplo renomeada ficam só no estado da tela, nunca no banco. A cópia publica os tópicos como a turma-modelo
  (`20261123_02`), porque `duplicar_classe` faz tudo nascer `rascunho`.
- `telemetria_sessoes`, `telemetria_lotes` — telemetria bruta + payload JSONB.
- **Notificações — motor inteiro no banco.** Quatro tabelas com papéis **não
  intercambiáveis**: `notificacoes_ia` (o que a IA *sugeriu*; a API só insere
  aqui), `notificacoes_pendentes` (a *fila*, com `gatilho`
  `horario|login|tempo_uso` e `expira_em`), `notificacoes_agendamentos` (a
  *rotina* recorrente) e `notificacoes` (a *caixa de entrada*, só o entregue).
  O trigger `trg_notificacoes_ia_promover` liga sugestão → fila; as RPCs
  `notificacoes_registrar_login` / `_heartbeat` / `_minhas_rotinas` /
  `_salvar_rotina` são o que o mobile chama. Push sai do próprio Postgres por
  `pg_net` → Expo, e `pg_cron` varre a cada 5min. A **rotina diária é
  notificação local** agendada no aparelho: dispara com o app fechado sem
  servidor. Ver `docs/superpowers/specs/2026-08-26-notificacoes-via-banco-design.md`.
  **Gatilho `tempo_uso` (pausa saudável) é da trilha** (`20261115_03`): mede
  `aluno_atividade_diaria.tempo_trilha_seg`, não `tempo_uso_seg`, e só sai na
  batida com `p_na_trilha` verdadeiro. Adiado, continua `tempo_uso` (nunca vira
  `horario`, que a varredura entregaria em qualquer tela), e o foco não o
  converte em `fim_foco`. `tempo_uso_seg` segue sendo o tempo do app inteiro.
  **Ticket `ok` da Expo não é entrega** (`20261108_02`): o aviso de app
  desinstalado (`DeviceNotRegistered`) vem no *recibo*, uns 15 min depois. O
  mesmo cron de conciliação pede os recibos (`notificacoes_push_tickets`) e só
  esse erro desativa o token; `InvalidCredentials` é credencial do projeto
  (FCM/APNs) e não desativa aparelho. Até a `_02`, só o ticket era lido e o
  token de quem desinstalou ficava ativo para sempre.
  Token Android anterior a 27/08 é do **Expo Go** (nenhum build teve Firebase
  até a #1067): o Expo Go mostra o push sem o TrailUp instalado e o recibo
  volta `ok`. A `_02` os desativa (`desativado_motivo = 'expo_go'`).
  **Horário e texto da revisão diária são do banco** (`20261102_01`): o job
  `notificacoes_recalcular_rotinas` (pg_cron, diário) põe a rotina 30 min antes
  do horário habitual (`notificacoes_horario_preferido`, dias distintos em
  `aluno_sessoes_app`) e troca o texto pelo modelo do perfil com o tópico em
  andamento. `hora_origem = 'aluno'` nunca é sobrescrita. A sugestão da IA
  traz `horario_sugerido`, e o gatilho de promoção decide o horário, sempre
  fora do silêncio no fuso do aluno.
  **Para quem e quando é do banco também** (#149, `20261102_18`): a matriz de
  Monterrat (`notificacoes_config.perfil_pesos_<tipo>`) barra tipo pelo perfil
  dominante, o silêncio do aluno barra pelo tipo, e `notificacoes_rank_varrer`
  (pg_cron) gera `rank`/`amigo_rank`, nomeando amigo só dentro do corte visível do
  rank. Em modo foco (explícito, `aluno_modo_foco`, ou atenção recente que a API
  grava em `aluno_estado_atencao`), nada é entregue: a pendente vira
  `gatilho = 'fim_foco'` e, na saída, colapsa por tipo, sob o teto diário.
  **Texto da IA só sai se a guarda de hoje o aprovou** (`20261102_24`). A guarda
  de `agente_notificacao` (#827) roda na geração, mas a sugestão espera na fila;
  o texto de 01/11, com "hipótese" e `[MOCK]`, saiu em 02/11. A API grava
  `contexto.texto_guarda` (`TEXTO_GUARDA_VERSAO`, também no aviso da intervenção),
  e `notificacoes_entregar` suprime a sugestão `origem = 'ciclo'` abaixo de
  `texto_guarda_versao_minima`. Endureceu a guarda? Suba as duas.
  **A guarda tem duas camadas desde a versão 4** (`20261125_01`): a de palavras
  (`problemas_do_texto`, de graça) e, só para o que ela aprova, duas perguntas de
  sim ou não ao `gemini-decision-1` (`problemas_por_decisao`: emoção e vigilância
  ditas com outras palavras). O Decision **falha aberto**: fora do ar, vale a de
  palavras, e o texto sai com a versão 4 mesmo assim. Desliga com
  `NOTIFICACAO_DECISION_ATIVA=false`. O aviso da intervenção passa pelas duas.
  **`novo_material` e `sequencia` também saem do banco** (`20261102_21`), por gatilhos que
  entram por `notificacoes_enfileirar_evento`. O de `novo_material` fica em
  `conteudo_personalizado` e avisa quando o tópico termina de gerar para o perfil
  dominante do aluno. O aviso sai **uma vez por aluno × tópico**
  (`notificacoes_material_pronto`), então regerar não é novidade. Turma retida pelo estudo
  e matrícula com menos de 24 h ficam sem aviso, e a turma recebe um aviso por dia. O de
  `sequencia` fica em `aluno_atividade_diaria` e avisa só nos marcos (`sequencia_marcos`),
  no instante em que o dia passa de `sequencia_minimo_min`. Os dois gatilhos nunca derrubam
  a geração nem o heartbeat.
- **Notificações do professor — também no banco** (`20261102_17`). `professor_notificacoes` é a caixa
  do console (sino no cabeçalho), **separada** das quatro tabelas do aluno acima: uma linha por assunto
  (`dedupe_key` única por professor), com `contagem` e `lida_em`, que volta a nulo quando o assunto se
  repete. Quem grava são gatilhos `SECURITY DEFINER` (recomendação da IA em `intervencoes`, dissertação
  em `questao_aluno`, job de geração `failed`/`partial`, evento `encerrado`), e **nunca derrubam a
  transação de quem os causa** (`EXCEPTION WHEN OTHERS` → `WARNING`). O cliente só lê e muda `lida_em`
  (GRANT por coluna, sem policy de INSERT). Risco de reprovação **não** notifica: é calculado na hora,
  não há evento de banco para ligar um gatilho.
- **Painel técnico (#21, `20261102_22`) — só o dono, e a API fica de fora.** `painel_tecnico(horas)` agrega
  fila, erro e latência por formato e os quatro gatilhos do §11 (`ok`/`alerta`/`sem_dado`), com o **mesmo
  SLO da #14** (`app_config.personalizacao_kpi_slo`). Confere `app_e_dono()` antes de qualquer leitura e só
  agrega (nenhum `aluno_id`, nenhum texto de erro). Duas regras de honestidade: **o que o banco não mediu é
  `sem_dado`, nunca `ok`** (o que a tela não entende também), e o gatilho de custo mede **tokens por
  alvo** (`uso_modelo`, `20261103_14`), com o proxy de execuções só enquanto houver menos de 5 alvos medidos. A divergência de progresso é o
  resultado das invariantes (`metricas_invariante_resultado`). Quando cada worker mexeu por último continua
  aqui; quem diz se a API está no ar é o monitor (abaixo). O aviso ao dono sai pelo sino (`20261102_23`): o `pg_cron`
  chama `painel_tecnico` (**a mesma conta da aba**, com o e-mail do dono posto nas claims só dentro da
  transação, por uma função sem EXECUTE para cliente) e grava **um aviso por gatilho em `alerta` por dia**
  em `professor_notificacoes`; `sem_dado` não avisa.
- **Saúde dos clientes (`20261105_14`) — erro, Web Vitals e chamadas gravados de dentro do cliente.** Vai direto ao
  Supabase pela RPC `cliente_saude_registrar`, sem API, e o dono lê em `painel_clientes` (aba Clientes do painel
  técnico). Grava uma linha por sessão (`cliente_sessao`, contadores que só sobem) e erro agregado por assinatura
  (`cliente_erro`). `frontend/src/lib/saude/coletor.ts` e `mobile/src/services/saude/coletor.ts` são o **mesmo arquivo**:
  mudou um, copie para o outro, ou o teste reprova. O `fetch` medido só conta: nunca muda a resposta, e a própria RPC fica
  de fora, senão toda sessão teria chamada para sempre. Aluno sem coleta de desempenho aceita não envia nada. Crash nativo
  não passa por aqui. Ver `docs/architecture/monitoramento.md`.
- **Monitor de disponibilidade (`20261105_09`, `_10`) — o banco sonda de fora e avisa por e-mail.** O `pg_cron`
  roda `fn_monitor_tick()` a cada minuto: colhe a resposta das sondas do minuto anterior (`net.http_get` só sai
  depois do commit), aplica na máquina de estados de `monitor_alvo`, varre instabilidade, lentidão e sinais
  (app sem alcançar a API por `fallback_motivo`, erro do modelo, espaço, conexões, `cron.job_run_details`),
  dispara as novas e envia os e-mails de `monitor_alerta` pelo Apps Script. Limiares e metas ficam em
  `app_config.monitor_config`; destino é `monitor_email_destino`, senão `dono_email`. A meta vale 24 horas por dia, em
  28 dias, e tudo é sondado a cada minuto (`20261105_19`): é um app, não tem horário de funcionamento. Os nomes
  `aula` e `em_aula` ficaram por dentro; `aula` cobre todo dia e não deve ser restringida de novo. Três detalhes. **Sonda sem
  resposta não é falha**: fica `ok = NULL`, porque quem não respondeu foi o medidor. **`latencia_ms` é proxy**: o
  `pg_net` não grava a duração. **O monitor cai com o Supabase**: só a batida (`monitor_batida_url` no Vault, para o
  Healthchecks.io) e um serviço externo cobrem isso. A aba Painel técnico lê `painel_disponibilidade` e
  `painel_acessos_alunos` direto do Supabase; **não** ponha na API, que cai junto com ela. A lista por
  aluno abre com código curto e mostrar nomes fica em `monitor_consulta`; nela não entra emoção, BrainHex nem nota.
  Deploy curto sai da meta (`20261105_26`): sonda boa com versão nova marca a sequência de falhas de até 5 min como
  `ok = NULL`, `motivo = 'deploy'`, e o painel mostra `minutos_deploy`. Na API a versão é o carimbo da imagem
  (`details.imagem`, gravado no `Dockerfile`): deploy muda, restart não, então crash continua contando.
  Métricas e metas: `docs/analises/2026-11-05-metricas-e-metas-de-desempenho.md`. Operação: `docs/architecture/monitoramento.md`.

- **Missões sugeridas pela IA (#151, `20261102_20`) — a IA propõe, o banco decide o que entra, o
  professor aprova.** Reaproveita `missoes` (`origem = 'ia'`, `aprovacao = 'pendente'`); o `CHECK`
  `missoes_ia_exige_aprovacao` impede uma missão `ia` com `nao_requer`, então nada chega ao aluno sem
  decisão (a policy `missoes_aluno_sel` só entrega `ativa` + `nao_requer`/`aprovada`). O pedido é do
  professor, **nunca automático**: `missao_ia_pedir` grava em `missoes_ia_pedidos` e o worker da API
  (`app/services/missoes_ia.py`, fila no banco como `alteracao_professor`) atende quando puder. Padrão,
  faixa e teto estão em **`app_config`** (`missao_ia_padrao`/`_min`/`_max`/`_pedidos_por_dia`, privadas),
  não em constante. A API não escreve em tabela: passa o que o modelo devolveu a `fn_missao_ia_registrar`,
  que descarta métrica fora do catálogo (`fn_missao_ia_catalogo`, **o único lugar** com a chave de
  parâmetro de cada métrica; a chave errada não dá erro e a missão fecha na hora para todos), alvo
  não inteiro ou acima do teto, link/e-mail e título repetido (inclusive recusado). `missoes_ia_log` é só
  de acréscimo: proposta, aprovação e recusa com o motivo; a taxa de aprovação sai dele e **não realimenta
  o prompt**. Fora de escopo: editar antes de aprovar (`trg_missoes_guarda` congela o texto da missão que
  não é do professor, em silêncio), missão de entrega e prazo.
- **Desafios gerados sozinhos (`20261120_03`) — o banco decide quem entra, a API só repassa.** Conteúdo
  de tópico liberado, parado há `desafios_auto_carencia_min` (60), com material e sem desafio nenhum (em
  qualquer estado: recusar não regera), de professor com `geracao_automatica` e turma com aluno, ganha 2
  de lógica e 2 cruzadinhas. As regras, a carência e o teto do dia (`desafios_auto_por_dia`, contado desde
  a meia-noite de `America/Los_Angeles`, a virada da cota do Gemini) moram em
  `fn_desafios_auto_reivindicar`; `desafios_auto_loop` (`app/services/desafios_auto.py`) só pede o
  material a `fn_desafios_auto_contexto`, chama a edge e devolve a resposta inteira a
  `fn_missao_desafio_registrar_auto`. `desafios_auto_tentativas` **não tem policy de propósito**: só as
  funções `SECURITY DEFINER` a leem. O desafio automático nasce **`pendente`** e o professor decide o
  grupo inteiro por `missao_desafio_decidir` (recusar sem motivo grava "Recusado pelo professor", porque o
  CHECK exige motivo). A trava consultiva do conteúdo é a mesma de `missao_desafio_criar`: o botão e o
  laço não gravam dois grupos. `missao_ia_pedir` e `fn_missao_ia_contexto` ignoram desafios
  (`desafio IS NULL`), senão 8 linhas pendentes travariam o teto da #151. `conteudos.atualizado_em` é do
  banco (gatilho; o cliente não escolhe) e ignora `ordem`: reordenar não reinicia a carência. A edge
  `generate-content-ai` aceita a chave de serviço **só no modo `desafios`**, pela conferência de
  `storage-upload-url/pedido.ts`, que aceita a JWT legada e a `sb_secret_`. Em produção a função roda com
  `verify_jwt = false` (deploy com `--no-verify-jwt`; a CLI não lê o `config.toml` da pasta dela), então
  quem autoriza é só a função: `requireAuthenticatedUser` para o professor e a conferência para o
  servidor. Erros: limite por minuto espera 15 min, cota do dia pausa o laço até a
  virada, e edge recusando o servidor ou inalcançável espera 60 min (inclusive o 402 da plataforma com o
  projeto restrito por cota, `402 projeto_restrito`: a função nunca devolve 402), assim como a **pane do Gemini**
  (502 `gemini_error` com o Gemini em 401/403/404/500/503, 400 `API_KEY_INVALID`,
  `gemini_network_error`, 500 sem `code`); nenhum desses conta falha, porque vale para todo conteúdo e
  três passadas assim tirariam a fila inteira da lista para sempre. O resto conta falha, espera 2^n h e
  para na 3ª, inclusive a resposta que não volta depois de o pedido chegar (`ReadTimeout`): a edge pode
  ter gastado o Gemini. Seis passadas paradas sem culpa do conteúdo, sem resposta boa no meio, viram
  `ERROR` no log. O aviso que chega a alguém é do monitor (`20261121_05`): conteúdos em `esperando` por
  erro que não é `429` e nenhum desafio gerado na janela abrem a degradação `desafios_auto`, com e-mail
  e sino. Só desafio gerado (ou `sem_desafio`) a fecha; `falhou` não prova que a edge voltou.
  
- **`boss_falas` — a IA escreve, o professor pode tirar do ar** (`20261102_19`). Nome e falas do boss
  são gerados em lote por conteúdo × perfil e o app os mostra ao aluno (inclusive menor) direto. O
  professor lê no editor de conteúdo e liga/desliga (`ativa`; **só** essa coluna tem GRANT de UPDATE: o
  texto é validado pela API e não se edita pelo console). Quem esconde a fala desligada do aluno é a
  **policy de leitura dele**, não o app, então build antigo também obedece. A API religa ao reescrever a
  linha: texto novo é texto que ninguém leu.
- **Administração do dono é função do banco, não HTML da API** (`20261105_18`).
  A aba Administração do console chama `admin_acessos`, `admin_professor_liberar`,
  `admin_professor_aluno`, `admin_molduras`, `admin_moldura_salvar`,
  `admin_moldura_acao_salvar`, `admin_economia` e `admin_turma_matricular`
  (`20261105_25`), todas com `app_e_dono()` antes de ler ou gravar. Matricular
  pelo dono é só o INSERT em `classe_aluno`, com os mesmos gatilhos; tirar da turma
  apaga progresso e continua só no modal do professor. As páginas `/admin` da API foram removidas. Só o reprocessamento de mídia precisa ficar na API,
  porque usa o pipeline de geração.
- **Eventos de turma abrem e encerram no horário pelo banco (#141).**
  `pg_cron` roda `fn_eventos_classe_varrer()` a cada minuto (job
  `trailup_eventos_classe_varredura`, migração `20261025_04`): encerra e apura
  todo evento `aberto` com `fim` vencido e abre o `rascunho` marcado com
  `abrir_no_inicio` quando o `inicio` chega. Os miolos sem sessão
  (`fn_evento_classe_abrir_agora` / `_encerrar_agora`) travam a linha e decidem
  pelo estado — clique e cron ao mesmo tempo não creditam duas vezes; as RPCs
  do console só conferem a posse e delegam. Nada com relógio na API.
- `notificacoes_config` (parâmetros do motor, uma linha por chave),
  `expo_tokens` (push token por aparelho — tabela que **já existia**; a
  `notificacoes_dispositivos` que eu havia criado foi descartada em
  `20260826_07` por duplicá-la), `aluno_sessoes_app` (histórico de login) e
  `aluno_atividade_diaria` (tempo de uso por dia).
- `pesquisa_arquivo` — **arquivo da pesquisa no R2** (`20261104_02`, #17). O R2 em `pesquisa/` é a
  base da pesquisa: cada sessão, lote e evento de quem consentiu pesquisa
  (`aluno_finalidade_permitida(aluno, 'pesquisa')`) é copiado para lá pela Edge Function
  `pesquisa-arquivar`, que o pg_cron dispara a cada 10 min. Arquivar não tem modelo, então não passa
  pela API. Duas regras que não se negociam:
  - **prazo nunca apaga o arquivo.** A retenção só tira do Postgres a telemetria de quem consentiu
    depois que a cópia existe (`pesquisa_arquivo_pode_sair`, no `filtro` das políticas), e nada de
    `pesquisa/` entra na fila de exclusão por prazo nem no ciclo de vida do R2;
  - **pedido do aluno apaga — e a pesquisa fica com a cópia anônima** (`20261104_03`). O
    `BEFORE DELETE` em `alunos` transforma cada objeto de quem consentia num pedido em
    `pesquisa_anonimizacao` (sal aleatório por exclusão + perfil dominante); o identificável só vai
    para a `retencao_fila_externa` **depois** que a Edge Function grava a cópia em
    `pesquisa/anonimo/`, ou quando o pedido passa de 7 dias. Não tente segurar a exclusão pela
    fila externa: item "ainda referenciado" é marcado como processado e nunca mais volta.
    Revogar o consentimento de pesquisa apaga o identificável **sem** cópia anônima.

  `telemetria/` (o payload que a API tira do Postgres) **não** é o arquivo: é armazenamento primário
  e segue o prazo. Sem FK para turma de propósito — apagar a turma apaga a telemetria em cascata, e o
  arquivo tem de sobreviver a isso.

  **Agregado de pesquisa só conta quem consentiu** (`20261104_04`): `estudo_indicadores_janela`
  (logo `metricas_estudo_coortes`) e `metricas_perfil_formato` filtram a população por
  `vw_alunos_pesquisa_elegiveis`. Os painéis de engajamento do professor
  (`metricas_engajamento_turma`, `_coortes_turma`) **não** filtram, de propósito: são a turma dele, e
  o número tem de bater com a lista. Agregado de pesquisa novo usa a view; a ingestão não muda.
- `personalizacao_item_progresso` — progresso por item (merge: percentual/acertos = máx, tempo = soma).
- `aluno_perfil`, `perfil` — perfis BrainHex e afinidades.

## Guardrails dos chats (mentor do aluno e Lumi do professor)

Os dois recebem `historico` do cliente a cada pergunta, e a conversa não é gravada (do mentor fica só a classificação mascarada de cada pergunta, em `chat_guia_registros`). Esse texto entra
limpo e limitado (`app/schemas/entrada_chat.py`). O mentor **corta** em vez de recusar, porque o app
instalado não limita o campo; a Lumi recusa com 422, porque o console já limita.

**Fala da IA só conta assinada** (`app/services/assinatura_chat.py`): a resposta sai com um HMAC preso
ao usuário e ao chat, com chave derivada do `supabase_jwt_secret`. Fala da IA sem assinatura válida
fica de fora nos dois chats. App que ainda não assina continua sendo respondido, só sem as falas
anteriores do Guardião; `personalizacao.chat.falas_sem_assinatura` no log mostra quantos são.

> **O cliente devolve o texto intacto.** O mobile ajusta o tom do `reply` para mostrar
> (`normalizeMentorReplyTone`), então guarda o original em `falaAssinada`
> (`mobile/src/components/ia/historicoDoGuia.ts`). Devolver o texto da tela invalida a assinatura em
> silêncio: a fala só some do contexto.

**O guia ajuda, mas não entrega a resposta** (#1059). O modelo do chat recebe o conteúdo, os
enunciados e as alternativas das questões (sem marcar a certa) e a frente dos cards
(`app/services/contexto_chat_materia.py`). O gabarito e o verso dos cards vão em
`contexto["gabarito_protegido"]`, que **só as guardas leem**. A ordem é
`[checar_vazamento_de_gabarito, checar_vazamento_por_decisao, checar_grounding_chat]`: a primeira é
texto puro (resposta de 12 caracteres ou mais, inteira, ou um trecho de 8 palavras) e não gasta cota; a
segunda é o `gemini-decision-1` (24/11), que não escreve, só dá a probabilidade de a fala entregar a
resposta por outras palavras, notação, eliminação ou conta feita (`POST v1beta/decisions`, pergunta
`noul`, ~300 tokens de entrada); a terceira é o juiz, que recebe o gabarito antes da resposta. Ao
contrário do juiz, o Decision **falha aberto**: fora do ar, a fala segue para o juiz, que confere do
mesmo jeito. Os casos estão em `tests/avaliacao` (`vazamento_exato`); os furos da comparação exata ficam
em `erros_conhecidos.json`, e `scripts/medir_vazamento_decisao.py` mede o Decision neles (gasta cota). As duas leem o `reply` **e as seções**, que também chegam ao
aluno. A violação do vazamento não é definitiva: o modelo tenta de novo, e a correção que ele
recebe pede uma dica sem citar a resposta (citá-la a devolveria ao modelo que acabou de vazá-la).

**O Guia sai do tópico só por uma ponte, e não concorda por concordar** (24/11). Ele pode ligar o
conceito a outra matéria ou ao dia a dia em 3 ou 4 frases, dizendo a ligação e voltando ao tópico; não
abre outra ponte se o histórico já saiu do tópico. As analogias seguem uma hierarquia: primeiro a
`turma` (tema do mapa e arco narrativo, `app/services/turma_do_chat.py`, no começo do payload), depois
a trilha do TrailUp e só então o aluno. A postura muda com o aluno (instigar com contraponto, acolher,
ir direto), mas **o contraponto nunca mente** e, em questão e card, continua sendo só pergunta: não
julga palpite. A censura é do juiz, que agora recebe a `mensagem` e a `turma`: reprova aula de outro
assunto, fato inventado, concordar com erro do aluno e conteúdo impróprio, **exceto quando o próprio
material do tópico trata do assunto** e a resposta fica no tom dele (biologia, história, literatura).
Não volte a proibir qualquer assunto fora do material: era o que impedia a ponte.

> Não ponha o gabarito no contexto do modelo "para ele saber o que não dizer". Modelo que vê a
> resposta acaba dizendo, e o juiz sem gabarito não reconhece o vazamento. O mesmo princípio vale
> na dissertativa: `validate-essay-answer-ai/protecaoDaResposta.ts` (#1060) troca comentário e
> ponto que repetiriam a resposta esperada, mantém a nota e não conta o texto do próprio aluno.

**Latência:** repetir só vale quando o modelo respondeu mal (schema, guardrail, resposta cortada).
O RAG fora do ar não é fallback: o chat do Guia pede `sem_rag_se_falhar` e responde pelo Gemini
(de 06/11 a 20/11, todo RAG voltou 429 e toda pergunta recebeu a reserva), e um 429 pausa o RAG no
processo (`openai_rag.rag_em_pausa`). Os nós do grafo já tentam sem RAG por conta própria e não usam
a flag. `ProvedorIndisponivelError` e recusa vão direto ao fallback, e o juiz de grounding fora do ar também:
resposta que ninguém conferiu não chega ao aluno (`GuardrailViolation.definitiva`). `chat_prazo_total_seconds` limita a
resposta inteira, juiz e rodízio de chaves inclusive: um 503 percorre 4 chaves × 6 modelos, e sem o
teto o console desistia aos 75 s.

> **Resposta cortada parseia.** O `JsonOutputParser` do LangChain conserta JSON truncado, então
> `{"resposta": "A turma foi bem e o proximo pa` vira um dict válido, sem erro. Por isso
> `ainvoke_structured` confere o motivo de parada **também no sucesso**. A origem do motivo muda por
> caminho: callback (`response_metadata`), exceção do SDK da OpenAI no `json_schema`, `llm_output` na
> entrada recusada pelo Gemini e `incomplete_details` no RAG. Ao mexer, teste com o cliente de verdade
> e só a rede falsa (`test_guardrails_de_entrada.py`): chamar o callback direto esconde tudo isso.
>
> `RespostaBloqueadaError` não tem retry em `gerar_validado` (a mesma entrada seria recusada de novo);
> `RespostaCortadaError` tem, pedindo resposta mais curta. A Lumi passa por `gerar_validado` sem juiz de
> modelo, para não gastar cota: `checar_refs_existem` barra aluno inventado de graça. Sem resposta
> válida ela responde 503; não existe resposta de reserva com número de turma.

## Telemetria → análise → realimentação

Mobile coleta lotes (`mobile/src/services/telemetriaApi.ts`: dwell/active/idle,
toque, scroll, sinais, câmera opcional) → `POST /api/v1/telemetria/lotes` →
persiste em `telemetria_lotes` + `personalizacao_item_progresso` → pipeline de
análise (`api/app/services/linear_analysis_pipeline.py`: emoção → leitura →
interação → desempenho → atenção → decisão) → `usePersonalizationRefresh` no
mobile dispara novo ciclo quando uma ação casa com `refresh_policy.trigger_actions`.

> **O fim da sessão de telemetria é local e imediato** (`mobile/src/context/metricas/cicloSessao.ts`).
> Sair da tela fecha a sessão na hora e tira o retrato do lote final; só o
> envio desse retrato espera a fila de envio (que é serializada). Não volte a
> fazer o encerramento esperar a rede: com a API inalcançável cada lote levava
> ~64 s, o fim ficou 24 min na fila, e nesse meio-tempo uma guarda anulava todo
> outro encerramento, a sessão do tópico seguinte nascia por cima da velha e o
> `screen_blur` saiu com o id de OUTRA sessão (23/09). Pedidos `interval` ainda
> não iniciados são fundidos — dois fariam o trabalho de um.

> **`telemetria_lotes.via` diz por onde o lote chegou** (`api` ou `direta`, `20261029_01`):
> o gatilho `trg_telemetria_lote_via` a preenche pelo papel de quem escreve (claims
> `authenticated` = mobile direto no Supabase; sem claims = API). `fallback_motivo`
> (`sem_url`, `rede`, `timeout`, `http_4xx`, `http_5xx`, `sem_sessao`, `desconhecido`)
> é o app quem manda e **nunca é obrigatória**: build antigo grava direto sem ela,
> e recusar o lote perderia telemetria — a falta só aparece na invariante I18.
> Linhas anteriores à migration ficam com as duas colunas nulas, de propósito.
>
> `via` diz por onde o lote chegou, **não quem o mandou**: qualquer API ligada ao
> banco de produção grava `api`, inclusive uma subida na máquina de alguém. Quem
> mandou está em `payload->'cliente'` (`app_version`, `build_profile` do
> `eas.json`, `ambiente`, `dev`, `plataforma`, `api_host`), carimbado no envio
> pelos dois caminhos (`mobile/src/services/telemetriaCliente.core.ts`). Lote de
> build anterior vem sem ele, e `cliente` inválido vira ausente: nunca custa o lote.

Fase 4 (`23b38ef`): endpoint `GET /personalizar/grupo/{classe_id}`
(`app/services/group_analysis.py`) computa e persiste a distribuição de perfis
BrainHex + desempenho médio da turma em `classe_perfil_summary`, consumido pelo
console do professor na aba "Turma" de `PersonalizacoesSection.tsx`. Detecção
de ritmo de leitura (WPM) roda no `linear_analysis_pipeline.py`
(`_summarize_reading_pace`) usando `active_sec` por material como denominador
— **não** `dwell_sec`, que inclui tempo parado com o material aberto e sub-
estimaria o WPM de quem só fez uma pausa no meio da leitura.

> **`dwell_sec`, `active_sec` e `idle_sec` são o tempo DAQUELE lote**, não um
> acumulado da sessão: `runStudyBatchFlush` troca o acumulador por
> `buildEmptyBatch(nowMs)` a cada flush. Para totalizar, **some as linhas** — é
> o que `trailup_tempo_telemetria_min` faz (`20260830_01`). A imunidade a lote
> duplicado **não** vem da forma da conta; vem da chave única
> `(lote_id, scope, entry_key)`, preenchida pelo trigger
> `telemetria_resolver_entidade`.
>
> Este parágrafo já disse o contrário, e a inversão custou caro: entre 20% e 80%
> do tempo de estudo sumia. Até `6c1482e` o acumulador só era zerado quando o
> envio dava certo, então cada falha o fazia crescer e os lotes seguintes
> reenviavam o total — de onde saiu a leitura de que era cumulativo. As
> migrations `20260826_19` e `20260827_02`, escritas horas depois da correção
> sobre dados coletados antes dela, gravaram essa premissa na função de
> agregação. Ao mexer aqui, **confira o que o coletor faz hoje**, não o que a
> série histórica sugere.
>
> `topic`, `content` e `material` aparecem com o mesmo valor dentro de um lote
> porque o aninhamento é inclusivo: cada escopo conta o mesmo intervalo. Somar
> escopos diferentes multiplica o tempo — filtre por `scope` sempre.
>
> **Tópico ≥ conteúdo + atividade é regra do coletor** (`accumulateContextTime`), a menos do
> arredondamento por entrada do lote. O escopo `topic` corre com o aluno em qualquer ponto do
> tópico, inclusive fora de um item; `content`, `activity` e `material` só com o item aberto.
> Atividade vinculada a um conteúdo credita só a atividade: o `conteudoId` no contexto é
> referência, como em `planSessionRegistrations`. A exceção é a atividade personalizada
> (`registraNoConteudo`): o id é local e negativo, não há `atividade_aluno`, e o tempo fica no
> conteúdo. Lotes de até o app 1.0.7 têm o trecho duplicado e não foram recalculados.
>
> **Tela desligada não conta, e são duas barreiras:** o `AppState` para os relógios, e um salto
> grande entre marcações é descartado para o caso de o JS dormir antes de o evento chegar:
> 10 s na telemetria (`intervaloCreditavelMs`, `SALTO_MAXIMO_DA_LINHA_DO_TEMPO_MS`), 90 s no
> cronômetro (`INTERVALO_MAXIMO_MS`), e `criarTempoCorrido` nas telas. `tempo_gasto_seg` da
> questão e `screen_dwell_sec` do lote também só contam tempo visível: os dois já foram
> `agora - início`. Exceção de propósito: o prazo da tentativa de atividade é do servidor (#136)
> e corre com a tela desligada.
>
> **Áudio e vídeo tocando contam como interação** (`marcarLinhaDoTempo`, `haReproducaoEmCurso`):
> quem só escuta não toca na tela, e sem isso 10 min de áudio viravam 15 s de tempo ativo e o resto
> ocioso. Vale só com o app na frente (a tela desligada continua não contando), e não alcança o
> YouTube embutido, que não passa pelo `controleDeAudio`. Quem lê sem tocar segue parando em 15 s.
>
> Na tela do perfil, a fileira "(recente)" é `timeMetricsRecentes`: a soma dos lotes desde que o
> app abriu (`somarTimeMetrics`). Ela já foi só o último lote, então nunca passava de 60 s.
>
> Corolário: `tempo_gasto_min` em `topico_aluno`, `conteudo_aluno` e
> `atividade_aluno` é **tempo ativo** (`trailup_tempo_telemetria_min`, soma de
> `active_sec` / 60 por escopo). A **conta** é uma só, mas três lugares a
> gravam, todos na `20261030_01`: o gatilho da telemetria
> (`trailup_sync_tempo_da_telemetria`, `trg_tme_sync_tempo_*`), que depois
> recalcula a matrícula onde o tempo do tópico mudou, e as duas RPCs do
> cronômetro (`trailup_registrar_sessao_estudo` e
> `trailup_registrar_intervalo_estudo`), quando criam ou tocam a linha. Mudar a
> conta é mudar os três. Nenhum cliente escreve essa coluna. `estudo_sessoes` (e `estudo_intervalos`) é presença e sessões, não
> tempo de estudo; `tempo_direto_min` é livro-caixa e não entra na conta. A
> `20260921_01` tinha decidido o contrário (tempo = sessões do cronômetro); a
> D-1 da spec de métricas reverteu. Medido no aluno de QA: tempo ativo 7,68 min,
> material aberto (`dwell_sec`) 35,63, sessões do cronômetro 68,40, e o que a
> coluna mostrava, 45,04 (17,90 de `tempo_direto_min`).

> O histórico em `aluno_mental_state_history` **é lido de volta** (isto já foi
> descrito aqui como lacuna aberta; não é mais). `memoria_aluno.ler_memoria`
> chama `MentalStateHistoryRepository.listar_por_aluno` e
> `state_builder.build_initial_state` põe o resultado no estado inicial do
> grafo. **Só chega aos nós porque `memoria_aluno` está declarada em
> `TrailUpState`**: chave fora do schema é descartada em silêncio na entrada
> do LangGraph, e até a #64 foi o que aconteceu — todo nó lia `None`. Quem usa:
> `agente_ui` (tema de suporte), `agente_intervencao` (grava em `intervencoes`
> com escopo aluno e, se for o caso, sugere notificação em `notificacoes_ia`) e
> `agente_cronometro` (#136: desliga o cronômetro das atividades por 3 das
> últimas 5 tentativas cronometradas fora do tempo, lidas em
> `desempenho_recente.tentativas`, e não lê o histórico; só desliga, e a escolha
> do aluno vence — o UPSERT confere `origem <> 'aluno'` na própria escrita).
> Fora do grafo, `professor_risco_reprovacao_turma` lê a mesma tabela
> (`20261102_10`).
>
> **O que a tabela guarda é estado de estudo, não emoção** (DAT-45, desde
> 02/11): `analysis_runner` grava um registro por ciclo, `abandono`,
> `dificuldade` ou `sem_alerta` (`app/services/estado_de_estudo.py`). Antes ela
> receberia o `mentalState` do `ai_patch` (`anxious` saído de nota baixa), mas
> nenhum caminho de produção o gravava, e a tabela estava vazia. Não volte a
> gravar emoção inferida aqui: a intervenção diria ao professor algo que ninguém
> mediu. O nome da tabela ficou por compatibilidade.
>
> Quatro detalhes que não são óbvios:
>
> - **`sem_alerta` também é gravado.** Sem ele, a janela pularia os ciclos sem
>   problema e juntaria alertas de semanas diferentes.
> - **A leitura é uma janela, não o histórico.** `listar_por_aluno` vem com
>   `limit=_JANELA_RECORRENCIA` (5). Recorrência é 3 dos **últimos 5** registros
>   com o mesmo alerta (`dificuldade` ou `abandono`) — não "3 vezes desde
>   sempre". Aumentar a janela muda o significado do sinal, não só a
>   sensibilidade.
> - **`_detectar_recorrencia` é pura e assume ordenação do mais recente para o
>   mais antigo**, que é o que o repositório devolve. Trocar o `ORDER BY` lá
>   inverte o sentido da janela sem erro nenhum — os 5 mais **antigos**
>   passariam a decidir.
> - **`ler_memoria` nunca levanta:** falha de leitura vira memória vazia
>   (mesmo princípio de fallback dos guardrails de pipeline). O efeito colateral
>   é que tabela indisponível é indistinguível de "aluno sem recorrência" — o
>   grafo decide como se estivesse tudo bem. Ao investigar recorrência que não
>   dispara, confira o log de `Falha ao ler memoria do aluno` antes de suspeitar
>   do limiar.

> **O executor do grafo não grava o perfil do aluno** (02/11). O `agente_perfil`
> continua inferindo e o `perfil_update` fica no estado (a trilha e o resumo em
> `iaDescricao` o leem), mas `aluno_perfil` e o modo do aluno
> (`alunos.modooperacao_id`/`modo_resposta`) só mudam pelo quiz e pelo próprio
> aluno. A regra de reserva só soma: um Seeker com acerto baixo vira Survivor em
> 3 ciclos e não volta. E `aluno_perfil` decide a missão do dia, as coortes por
> perfil do estudo (#13) e os alvos da personalização. O modo `imediato` trocaria
> a ordem da trilha. Até o #805 o executor nunca rodava em produção; quando passou
> a rodar, a gravação de perfil (`modoresposta` sem aspas) derrubou todo ciclo.
>
> **Cada escrita do executor vai num SAVEPOINT** (`_aplicar`): a que falha volta
> sozinha, fica no log (`executor.escrita_falhou`, só a primeira linha do erro,
> sem os parâmetros) e em `acoes_aplicadas` como `falhou:<ação>`, e o ciclo segue.
> A exceção é `MateriaisRepository.salvar`, que dá `commit()` no fim e por isso
> roda fora de savepoint. Escrita nova no executor entra por `_aplicar`.

## Convenções

- **Encoding: UTF-8 sem BOM, sempre.** Já houve mojibake (UTF-8 salvo como
  Windows-1252) commitado em `frontend`/`brainhex-navigator`. Nunca gravar texto
  PT-BR em outra codificação. `index.html` deve ter `lang="pt-BR"` + `notranslate`
  (tradução automática do navegador quebra o React — `removeChild`). Vale também para o app do
  aluno na web: `mobile/app.json` declara `web.lang` e `fixarIdiomaDaPagina` põe `translate="no"`.
  Com `lang="en"` (24/11) o Chrome traduziu a barra lateral ("Não", "Classificação") e congelou os
  textos da Trilha no primeiro valor: "0 % concluído" com a barra já em 20%.
- **Telemetria é transversal:** qualquer correção em personalização deve manter o
  fluxo de coleta e a realimentação por ciclo intactos.
- **Não quebrar o existente:** os 7 perfis, o grafo LangGraph, os endpoints e os
  schemas JSONB são pontos de extensão — corrigir/estender, não reescrever.
- **Um ícone, um significado.** O mesmo ícone (ou arte) não pode representar duas
  coisas diferentes no app: o aluno aprende "medalha = conquista" e passa a ler
  errado tudo que reaproveita a medalha. Já aconteceu: o botão de missões da
  Trilha saiu com a medalha das conquistas no Conqueror e no Achiever, o rosto do
  guia (que marca "Você parou aqui") no Socializer e a bússola do mapa no Seeker.
  Antes de escolher ícone para uma coisa nova, procure o nome dele em
  `mobile/src` e `frontend/src`; se já tiver dono com outro sentido, escolha
  outro. Repetir é certo só quando o sentido é o mesmo — ícones de **estado**
  (check = concluído, cadeado = bloqueado, atualizar, fechar). Os ícones das
  missões estão em `mobile/src/components/missoes/variantesDoRastreador.ts`, e o
  teste ao lado falha se algum deles aparecer em outro arquivo do app. Vale também
  para nome na interface: "Campanha" já é o avanço na turma (métricas do perfil) e
  "Desafio" já é a métrica de atividades e o título da Ember — por isso as folhas
  de missões do Conqueror e do Daredevil não usam essas palavras.
- **RLS é a autorização, não defesa extra.** `anon` e `authenticated` têm GRANT
  de SELECT/INSERT/UPDATE/DELETE nas 84 tabelas — RLS é a única barreira. A
  posse está implementada (`20260826_08` a `20260826_10`):
  - **anônimo lê só as chaves públicas de `app_config`, e nada mais.** Este
    texto já disse "anônimo não lê nada — nem tabela nem view", e é o mesmo erro
    que o parágrafo das views descreve: afirmação categórica errada faz alguém
    tratar a exceção como defeito e "consertá-la". Também já disse "três" e
    depois "cinco" linhas: o número cresce a cada chave pública nova, então
    meça em vez de confiar nele.

    A exceção é `app_config`, pela policy `app_config_sel`
    (`USING (publico)`, só `SELECT`, para `anon` e `authenticated`). Em
    2026-11-21 eram **16 públicas de 93**, todas parâmetro de UI ou de app:
    as de antes do login (`prazo_atraso_fator`, `presenca_aula_pontos`,
    `rank_limite_visivel`, `app_versao_minima`, `app_atualizacao_url`), as do
    cronômetro que o console mostra (`cronometro_atividade_padrao_seg`,
    `cronometro_tolerancia_seg`, `20261101_15`, #136), as cinco `cuidado_*`,
    `mistura_material` e `mistura_material_bonus_ativo`,
    `conquistas_por_turma_max` e `personalizacao_kpi_slo`. Para conferir:
    `SELECT chave FROM app_config WHERE publico`.

    **O que está `publico = false` é que importa:** `contato_envios_por_hora`,
    `credito_extra_maximo` e `conquista_recompensa_maxima` são tetos
    anti-abuso, e saber o teto ajuda a burlá-lo. Ao acrescentar chave em
    `app_config`, o default é `false` — marcar `publico` é decisão, não
    conveniência.

    Varredura que sustenta isso, de 2026-10-08 (dá para repetir): para cada um
    dos **121** objetos de `public` (tabela, view e matview), contar as linhas
    como `postgres` e como `anon`, dentro de `BEGIN/ROLLBACK`. Dos 49 com dado,
    o único em que `anon` vê linha é `app_config` (3 de 6, antes das duas chaves do cronômetro); 38 devolvem zero
    por RLS e 38 nem chegam lá (`42501`, sem GRANT). Os 72 vazios não provam
    nada — a varredura só conclui onde existe dado, e a base de personalização
    está vazia hoje.

  - **Restaurar dump não leva os GRANTs certos.** No projeto novo
    (`liatqwotsiphjmnjenwu`, 21/11), o restore do `supabase db dump` deixou
    cada tabela e função com os privilégios padrão do Supabase: `anon` com
    EXECUTE nas 580 funções (inclusive `admin_*`) e acesso total a tabelas que
    em produção eram só leitura ou por coluna (`questoes`, `intervencoes`).
    Contar objetos não mostra isso — as contagens batiam. Ao montar banco a
    partir de dump, compare as ACLs com `aclexplode` contra o original (tabela,
    coluna, sequência, função) e aplique a diferença; GRANT por coluna só
    aparece depois de revogar o da tabela.

  - **aluno** vê o próprio dado, os colegas da sua turma (o ranking depende
    disso) e o conteúdo das classes em que está matriculado; escreve só o que é
    dele;
  - **professor** vê e escreve o conteúdo das classes que ele criou
    (`classe.professor_id = auth.uid()`), e lê o dado e a telemetria dos alunos
    dessas classes.

  Os predicados usam helpers `SECURITY DEFINER` (`app_classes_do_professor()`,
  `app_alunos_do_professor()`, `app_colegas_de_turma()`…) **de propósito**: uma
  policy em `classe_aluno` que consultasse `classe_aluno` entraria em recursão
  de RLS. Ao criar policy nova, use os helpers em vez de repetir o `EXISTS`.
- **Tabela nova nasce com RLS ligada e, sem policy, invisível para o cliente.**
  Existe um event trigger `ensure_rls` → `rls_auto_enable` no banco que liga RLS
  em **todo** `CREATE TABLE` do schema `public`. Ele não está no Alembic — é
  schema não versionado (ver `docs/architecture/schema-nao-versionado.md`), e
  confirmado ao vivo: uma tabela criada agora já vem `relrowsecurity = true`.

  Consequência: RLS ligada **sem nenhuma policy** não é "aberta com cuidado", é
  **fechada para todos** menos o `service_role`. E fecha em silêncio — o
  `supabase-js` devolve lista vazia ou `null`, não exceção, então o cliente
  desenha o estado padrão e ninguém percebe. Já aconteceu três vezes:
  `personalizacao_job_targets` (`20260922_01`), `classe_mapa_tema`
  (`20261003_03`, onde quem perdia era o aluno) e 22 outras tabelas que só
  escapam porque o acesso delas é por RPC `SECURITY DEFINER`, nunca direto.

  Então: **criar tabela e criar a policy são o mesmo commit.** Se a tabela for
  mesmo só de RPC/`service_role`, diga isso no docstring da migração — a
  ausência de policy passa a ser decisão registrada em vez de esquecimento. E
  confira com o papel de verdade, não por leitura de código, porque é o único
  jeito de ver a RLS agir:

  ```sql
  BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<uuid do aluno>","role":"authenticated"}';
  SELECT count(*) FROM public.<tabela>;   -- 0 aqui é o bug
  ROLLBACK;
  ```

  O mesmo vale para **Realtime**: assinar `postgres_changes` numa tabela exige
  policy de SELECT **e** a tabela na publicação `supabase_realtime` (ver
  `20261003_04`). Faltando qualquer um dos dois, o canal assina, o
  `.subscribe()` não reclama e evento nenhum chega — nunca.
- **`questoes` tem SELECT por coluna, sem `resposta_correta`** (corte do gabarito,
  `20261110_03`). Vale para o professor também, que é `authenticated`: o console lê o
  gabarito de `questao_gabarito` (`frontend/src/lib/gabaritoDoProfessor.ts`), e a escrita
  continua em `questoes`. `select("*")` em `questoes` falha inteiro com `42501`. **Coluna
  nova em `questoes` nasce ilegível para o cliente:** a migration que a cria dá
  `GRANT SELECT (coluna) ON public.questoes TO authenticated`. `questao_aluno` não aceita
  escrita do cliente: só as RPCs `SECURITY DEFINER` gravam.
- **View sem `security_invoker` ignora RLS.** Ela roda com os privilégios do
  dono (`postgres`), então as policies das tabelas base **não se aplicam** —
  era um segundo bypass, paralelo ao das policies, e por ele dava para ler
  ranking, métricas e telemetria sem login. Todas foram para
  `security_invoker = on` em `20260826_10`. As exceções deliberadas são **duas**,
  e formam um par — este texto já disse "a única exceção", o que leva a tratar a
  segunda como defeito e a "consertá-la":

  - `vw_rank_posicoes_por_classe_todas` é a agregação **crua**: posição, nome e
    pontuação de todas as classes, sem filtro nenhum. Ela mantém o bypass porque
    somar `eventos_aluno` de vários alunos é justamente o que um aluno não pode
    fazer linha a linha. **O que a torna segura não é o invoker — é o GRANT:**
    só `service_role` a enxerga, e nem `anon` nem `authenticated` têm qualquer
    privilégio nela (verificado em produção). Ligar `security_invoker` aqui
    quebra a agregação sem ganho de segurança.
  - `vw_rank_posicoes_por_classe` é a que os clientes leem (`authenticated`;
    `anon` não). Ela faz `SELECT` da `_todas` e aplica o filtro de saída:
    `app_minhas_classes()`, o limite de posições visíveis, o próprio
    `auth.uid()` e as classes do professor.

  Corolário que vale para qualquer view nova com bypass: a pergunta não é se ela
  tem `security_invoker`, é **quem tem GRANT nela**. Uma view sem invoker e sem
  GRANT para `anon`/`authenticated` é inalcançável pelo cliente; com GRANT, ela
  é um bypass de RLS completo. **Toda view nova nasce com
  `security_invoker = on`** — e se precisar do bypass, nasce sem GRANT para os
  papéis de cliente.
- **Servidor também lê o gateway por link assinado.** Com
  `GATEWAY_EXIGE_LINK_ASSINADO=true`, montar `?path=` e dar `GET` leva 401, e o
  chamador costuma cair no Storage sem erro nenhum. API e microservice pedem o
  link por `POST` com a chave de serviço (#974). E `supabase functions deploy`
  publica a pasta de onde roda, não a `main`: em 05/11 um deploy de branch antiga
  reabriu o gateway.
- **`storage.objects` não diz mais se um material existe.** Depois da
  migração para o Cloudflare R2
  (`docs/superpowers/specs/2026-08-29-r2-gateway-design.md`), **o material
  gerado** (mídia da personalização, telemetria bruta, arquivo da pesquisa) **vai
  só para o R2**; o Storage do Supabase guarda o que já estava lá, lido por
  fallback do gateway (`storage-redirect`). **Exceção ativa:** o console ainda sobe
  o arquivo do professor no bucket `conteudos` (`TopicEditDrawer.tsx`,
  `GenerateTrailDialog.tsx`), e fotos de perfil e molduras também ficam no Storage. Então: nada de
  `supabase.storage.from(...).download(...)` no cliente, nada de
  `SELECT ... FROM storage.objects` para validar existência no banco, e nada
  de montar URL pública direta — ela dá 404 para todo material novo. Quem
  sabe se o upload deu certo é quem sobe o arquivo, no momento em que sobe.

  **As credenciais do R2 ficam só nos secrets das Edge Functions** (decisão
  de 02/11, #76). Quem gera arquivo (BrainHexPDF, API) pede a
  `storage-upload-url` uma URL assinada de `PUT`, com a chave de serviço, e
  sobe o arquivo direto no R2. A função só assina `brainhex/` e `fontes/` e
  nunca recebe o arquivo, porque tudo que sai de uma Edge Function conta como
  egress. Repassar o byte por ela, ou copiar do Storage para o R2 depois,
  pagaria a mesma conta que a migração existe para eliminar. O microservice
  faz o mesmo desde 03/11 (`microservice/src/services/r2Upload.ts`) e lê o
  markdown da retomada pelo gateway; antes ele assinava com `R2_*` próprias.
  A API também não tem mais `R2_*` (03/11): o payload bruto da telemetria
  (`telemetria/`, só `PUT`) e a retenção externa (`DELETE`) pedem a URL à mesma
  função, por `app/services/r2_storage.py`. `DELETE` também alcança
  `<uuid do professor>/...`, a fonte do professor que o script de cópia pôs no
  R2; `PUT` ali continua recusado. Quem pede `DELETE` confere o `metodo` da
  resposta: a versão da função anterior a isso ignorava o campo e devolvia URL
  de `PUT`, e um `PUT` vazio no lugar do `DELETE` zeraria o objeto.

  Essa premissa errada já quebrou o console duas vezes no mesmo dia: o deck
  baixado do Storage (corrigido em `htmlDeckSource.ts`) e uma checagem em SQL
  que marcou 100% das gerações novas como `failed` (revertida em
  `20260922_03`).
- **Nada de `SET` de sessão pela porta 6543 do pooler.** A `DATABASE_URL` passa
  pelo Supavisor em modo transação: o backend é compartilhado entre clientes e o
  estado de sessão **não é limpo**. Um `SET default_transaction_read_only = on`
  (ou o mesmo em `server_settings` do asyncpg) num script de medição "só
  leitura" deixou o backend somente leitura para todo mundo. A `20261102_07`
  falhou com `ReadOnlySqlTransaction` e a API ficou em 502 (02/11). Para ler
  produção com segurança, use `BEGIN READ ONLY` (`transaction(readonly=True)`),
  que morre com a transação, ou a porta 5432 (modo sessão). As migrações
  declaram `SET TRANSACTION READ WRITE` (`declara_leitura_e_escrita`), mas o
  resto da API não: com o backend envenenado, toda escrita dela falha.

  Pelo mesmo motivo, **nada de lock de sessão pela 6543**
  (`pg_advisory_lock`/`pg_advisory_unlock`). Cada transação pode cair num
  backend diferente: o `unlock` roda noutro, devolve `false` sem erro, e a trava
  fica presa no primeiro até o pooler reciclá-lo. Foi assim que a trava das
  migrações derrubou duas subidas da API em 02/11 (`statement timeout` em
  `pg_advisory_lock`, das 04:38 às ~04:43, sem migração nenhuma rodando). Use
  `pg_advisory_xact_lock` dentro da transação que precisa da trava, como faz
  `trava_de_migracao`.
- **A API reaproveita a conexão com o pooler; não volte ao `NullPool`.** Com
  `NullPool`, cada sessão abria uma conexão nova (TLS, autenticação e introspecção
  de tipos do asyncpg), e os laços de fundo abrem sessão a cada poucos segundos:
  eram uns 68 mil logins por dia e 230 MB de egress parado. Em 20/11 isso estourou
  os 5 GB do plano Free, e o Supabase restringiu todos os serviços (402) até o ciclo
  virar. O pool (`database_pool_*`) é seguro no modo transação porque os dois caches
  de prepared statement ficam desligados (`statement_cache_size` e
  `prepared_statement_cache_size` = 0). Pergunta a `information_schema` que se
  repete por sessão passa por `app/db/schema_cache.py`, que guarda a resposta no
  processo.
- **`text()` do SQLAlchemy não aceita `:param::tipo`** — o `::` do Postgres
  colide com a sintaxe de bind e o parâmetro deixa de ser reconhecido (erro em
  tempo de execução, não de import). Use `CAST(:param AS TIPO)`. E parâmetro
  usado só em `IS NOT NULL`/`CASE WHEN` **precisa** de cast explícito, senão o
  asyncpg falha com `AmbiguousParameterError`.
- **`COALESCE(coluna_enum, '')` estoura em tempo de execução.** O Postgres
  resolve o COALESCE para o tipo da primeira expressão e tenta coagir `''` ao
  enum. Enquanto nenhuma linha vier NULL o segundo argumento não é avaliado e o
  bug fica dormindo — depois aborta a transação inteira, longe de onde foi
  escrito. Use `coluna::text` antes do COALESCE. `status` em `conteudo_aluno`,
  `atividade_aluno` e `topico_aluno` é o enum `status_atividade`; em
  `personalizacao_item_progresso` é `text` de verdade.
- **Os rótulos de `status_atividade` têm acento:** `não iniciado`,
  `em andamento`, `concluido`. Escrever `'nao iniciado'` compila e só falha em
  produção. Ao gerar SQL com esses rótulos, declare a variável com o tipo do
  enum (o erro aparece na atribuição, não dentro do INSERT) e valide o rótulo na
  própria migração — ver `20260826_11`.
- **`ON CONFLICT` sobre índice PARCIAL exige repetir o predicado**
  (`ON CONFLICT (col) WHERE col IS NOT NULL`). Sem ele o Postgres não casa o
  índice e levanta "no unique or exclusion constraint matching".
- **Função usada em índice de expressão roda com o papel de quem escreve.**
  `REVOKE EXECUTE ... FROM authenticated` numa função que aparece em
  `CREATE INDEX ... ((fn(coluna)))` faz todo INSERT do cliente na tabela falhar
  com `permission denied for function` — e a API, que escreve como
  `service_role`, não vê. Foi assim que `trailup_caminho_arquivo` (`20261024_07`,
  índices da `_10`) tirou do professor a criação de conteúdo, mídia, questão e
  card por uma semana (`20261101_07`). Função pura em índice precisa de EXECUTE
  para quem escreve na tabela.

- **Avaliação das guardas.** `tests/avaliacao/casos.json` são casos fixos contra as guardas
  determinísticas, sem modelo e sem cota; `pytest tests/test_avaliacao_das_guardas.py -s` imprime o
  placar. Furo aberto fica em `erros_conhecidos.json`: o teste exige que continue errando, então o
  conserto aparece e o caso sai de lá. O juiz de grounding não entra, porque medi-lo gasta cota.
  `prompt_versao` em `ia_uso_llm` separa o antes e o depois de mudar um prompt.
- **Faixas de cota.** `GEMINI_CHAVES_RESERVADAS_CHAT` guarda as últimas chaves da lista para quem tem
  alguém esperando (`gerar_validado` com `prazo_total`, ou seja, os chats e o juiz). O chat tenta a
  reserva primeiro; a fila, o enriquecimento e os agentes nunca tocam nela. O padrão é `0`: reservar
  custa essa fatia do lote, e só protege se a chave estiver em outro projeto do Google, porque a cota
  diária é por projeto, e fora do `GEMINI_API_KEY*` do microservice, que tem rodízio próprio.

- **Custos ficam em [`docs/custos.md`](docs/custos.md), e atualizar é parte do PR.** Serviço pago novo
  ou mudança de plano, fatura, chamada de modelo nova, troca de modelo, ou decisão que mude chamadas,
  tokens ou cota: o documento muda no mesmo PR, com a data no topo. Número sem fonte fica PENDENTE,
  nunca estimado. `docs/analises/custos-jic-2026/` é retrato da v7 do resumo, com projeção de planos
  pagos: não use aqueles valores como gasto atual.

## Fontes de contexto (fora do código)

Antes de supor algo sobre o produto, o TCC ou o histórico, consulte:

- **Segundo cérebro do TCC** — [`docs/segundo-cerebro/`](docs/segundo-cerebro/README.md)
  (vault Obsidian; abra a pasta como vault para os `[[links]]` funcionarem):
  `00-Home` (MOC) · `01-Arquitetura` (mapa do monorepo e deploys) ·
  `02-Timeline` · `03-Glossario` · `04-Drive` (inventário + IDs do Drive) ·
  `05-PRs-Repos` (repos, syncs, análises de PR) · `06-Monografia` (plano de
  capítulos) · `07-Parceiros` (papéis dos bots) · `08-Infra-Supabase` ·
  `09-Testes-Reflect` (Reflect só contra Docker local) · `10-Incidentes`
  (console vazio de 01/10 e drift de migrations).
  O vault **Segundo Cérebro Reuniões** é outra base e não entra no repo.
- **Documentos do TCC** — capítulos consolidados em [`docs/tcc/`](docs/tcc/README.md);
  cópias em texto dos originais do Drive (proposta, UX, TCC 1, monografia,
  relatório técnico) em [`docs/tcc/fontes-drive/`](docs/tcc/fontes-drive/README.md).
  O Drive é a fonte de verdade desses textos.

  > **O projeto desistiu do PRISMA** (02/11). Não descreva a revisão da
  > literatura como "registrada segundo o PRISMA 2020" nem cite fluxograma ou
  > contagem PRISMA em texto novo (resumo, artigo, monografia). A monografia e
  > `docs/rag/avaliacao-documentos.md` ainda falam em PRISMA: é texto anterior à
  > decisão, não precedente. A planilha de 47 documentos continua sendo a base
  > de leitura — chame de análise crítica da literatura. Decisão final (22/11):
  > 35 aprovados e 12 reprovados; os 19 que estavam pendentes em 30/10 ficaram
  > como o parecer sugeriu. Os aprovados estão na pasta "Aprovados finais" do Drive.
- **Google Drive:**
  [documentação TrailUp (raiz: TCC 1, TCC 2)](https://drive.google.com/drive/folders/1-hMe8qKLGvPTtDZ-b0HlvbSRwQhtZtug) ·
  [Segundo Cérebro](https://drive.google.com/drive/folders/1RiqTibVR9MTl9aYKAWs6g7dM1gSUcNqc) ·
  [espelho do vault (Segundo-Cerebro-TCC-TrailUp)](https://drive.google.com/drive/folders/1WNbaeGg2VS3p8BfCtGlnf_XW29jUZIxW).
- **Sprint** — planejamento e relatórios em [`docs/sprint/`](docs/sprint/); os
  relatórios semanais publicados ficam em
  `https://geisbelly.github.io/TrailUp/sprint/relatorio-semanal-AAAA-Www.html`
  (ex.: [W42](https://geisbelly.github.io/TrailUp/sprint/relatorio-semanal-2026-W42.html)),
  com `-apresentacao.html` e `.pdf` ao lado.
- **Dois ambientes, dois repositórios, dois bancos** (desde 2026-11-21):

  | Ambiente | Repositório | Supabase |
  | --- | --- | --- |
  | **Testes / dev** | `BitStudioLabs/trail-up` (o Lab) | `xrebtkmdewolzmpsdwgh` ("TraiUp") |
  | **Produção** | [`Geisbelly/TrailUp`](https://github.com/Geisbelly/TrailUp) | `liatqwotsiphjmnjenwu` (org TrailUp) |

  O banco de produção guarda só dados reais (turmas em sala). **Teste roda no
  dev, nunca no de produção.** Isso vale para pytest ou script contra banco,
  migration em ensaio, conta de QA, Reflect, navegação no app ou no console e
  carga ou rajada de requisições. Nada de criar aluno, turma ou conteúdo de
  teste em produção.

  No `api/.env` local, `DATABASE_URL` é o dev; `NOVO_DATABASE_URL` é produção e
  só serve para leitura e para o que a Geisbelly pedir explicitamente. Os dois
  projetos estão no plano Free, sem PITR nem backup diário baixável. Chaves e URLs
  de banco ficam só no `.env`, nunca em doc, commit ou chat.

  O dev ficou restrito por cota de egress de 20/11 até o ciclo virar em 03/12
  (REST, Auth, Storage e edges em 402). Em 06/12 o REST dos dois projetos já
  respondia normalmente; se voltar o 402, o Postgres direto continua funcionando.
- **Repositórios:** o Lab (`BitStudioLabs/trail-up`) é onde o trabalho acontece:
  PRs aqui, nunca no `Geisbelly/TrailUp`. O `Geisbelly/TrailUp` recebe a `main`
  do Lab por sync e é o que vai para produção. Ele também tem o CI badge e o
  GitHub Pages dos relatórios.

  **O site no ar sai do espelho, não do Lab.** O Vercel de `trailup.vercel.app`
  publica a `main` do `Geisbelly/TrailUp`. PR mesclado no Lab **não aparece no ar**
  até o espelho receber a `main` do Lab; conferir produção antes disso mostra a
  versão velha. Por isso, **toda vez que a `main` do Lab avançar, abrir o sync no
  espelho na mesma hora**, no formato dos anteriores:
  - remoto `espelho` → `Geisbelly/TrailUp`; branch `sync/lab-<sha curto>` a partir
    de `espelho/main`; `git merge origin/main` (sem rebase, sem force-push);
  - título `sync: Lab main até <sha> (#PRs)`; corpo com os commits trazidos, as
    **migrations novas** (e se produção já as tem), os conflitos e como foram
    resolvidos, e o que foi verificado;
  - o merge é da Geisbelly, como no Lab. Só depois do deploy conferir no ar.

  Migration de PR do Lab se ensaia no banco de **dev**. Em produção, ela entra
  quando a API publicada do espelho sobe e roda `alembic upgrade head`; aplicar
  à mão em produção só com pedido explícito. Até 21/11 produção e Lab dividiam o
  banco, e a migration costumava chegar antes do código. Enquanto o espelho
  estiver atrás, o banco fica à frente do código no ar, e quanto mais o sync
  demora, maior essa janela.

  **E essa janela derruba a API.** A API roda `alembic upgrade head` ao subir
  (`database_migrations_on_startup`, ligado por padrão; `lifespan` de
  `app/main.py`). Se o código publicado não conhece a revisão gravada no banco
  (`Can't locate revision`), ou se a `main` tem duas cabeças (`Multiple head
  revisions`), o `lifespan` aborta e o Traefik devolve 502. Foi assim em 28/10
  (duas cabeças) e em 01/11 (`_10` e depois `_13` aplicadas com o espelho atrás).
  Ver `docs/segundo-cerebro/10-Incidentes/api-fora-por-migration-2026-11-01.md`.
  Então:
  - ao aplicar uma migration em produção, avisar que a API só pode ser reiniciada
    depois que o código dela estiver no espelho, e abrir o sync na mesma hora;
  - depois de todo merge com migration, conferir `alembic heads` na `main`. Duas
    PRs abertas ao mesmo tempo costumam pegar o mesmo número de revisão.
- **Deploys:**
  - **web:** `https://trailup.vercel.app`, publicada do **espelho** (acima), contra o banco de produção. Não usar como alvo de regressão do console.
  - **API:** Dokploy (VPS), em `https://api.trailup.promora.dev.br` (Let's Encrypt, #689). Publica do espelho e, desde 21/11, usa o banco de produção; o `alembic upgrade head` dela roda contra produção. O `*.traefik.me` tem certificado autoassinado: o fetch do aparelho falha como erro de rede.
  - **app:** os builds de loja do EAS (`production`, `productionAAB`) apontam para produção a partir da 1.0.11.
  - **local:** `npm run docker:up` (`:8080` / `:8000` / `:3000`).
- **Mais docs do repo:** [`docs/README.md`](docs/README.md) (índice),
  [`docs/MANUAL.md`](docs/MANUAL.md),
  [coleta de métricas](docs/architecture/coleta-de-metricas.md),
  [schema não versionado](docs/architecture/schema-nao-versionado.md),
  [rotas de todos os serviços](docs/rotas.md) (gerado por `scripts/site_docs/rotas.py`:
  mudou rota, rode de novo; `test_doc_rotas.py` cobra a API),
  [custos](docs/custos.md), [`docs/rag/`](docs/rag/) e `graphify-out/` (abaixo).


## Pontos de entrada (código)

- Grafo IA: `api/app/agent/graph/builder.py`, `routing.py`, `nodes/`.
- Geração: `api/app/services/personalizacao.py`, `media_pipeline.py`, `media_agents.py` (TTS Python).
- Rotas: `api/app/api/v1/personalizacao.py`, `telemetria.py`.
- Microservice: `microservice/server.ts` (`/api/personalizar`, `/api/v1/archive`), `src/services/geminiService.ts`.
- Professor (web): `frontend/src/components/console/` (`trilha/`, `DashboardSection`).
- Aluno (mobile): `mobile/src/services/personalizacao/`, `hooks/trilha/`, `components/PersonalizedTopicView.tsx`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
