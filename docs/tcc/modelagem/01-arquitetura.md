# 1. Arquitetura

Procedência: código da `main` do Lab em `55d55fa4` e banco de produção (`liatqwotsiphjmnjenwu`) consultado só para leitura, ambos em 06/12/2026. Os números de tabelas, funções e rotinas estão no [dossiê do sistema](../sistema-para-a-monografia-2026-11-04.md#1-o-sistema-em-números).

## 1.1 Contexto (C4, nível 1)

Quem usa o sistema e com que serviços externos ele conversa. Revisto em 06/12/2026: o corpus do RAG (12 regras derivadas) está indexado no Vector Store desde 10/11/2026, e a seta deixou de ser tracejada.

```mermaid
flowchart TB
  ALUNO([Aluno<br/>universitário])
  PROF([Professor])
  DONA([Responsável<br/>pelo projeto])
  TRAIL[[TrailUp]]
  OAI[OpenAI<br/>Vector Store<br/>do RAG e<br/>gpt-4o-mini]
  GEM[Google Gemini<br/>texto, TTS,<br/>imagem, decisão]
  EXPO[Expo Push]
  GOO[Google<br/>OAuth]
  MAIL[Google<br/>Apps Script<br/>e-mail]

  ALUNO -- "estuda, joga,<br/>conversa com<br/>o Guardião" --> TRAIL
  PROF -- "monta trilhas,<br/>acompanha<br/>a turma" --> TRAIL
  DONA -- "aprova<br/>professores,<br/>painel técnico" --> TRAIL
  TRAIL -- "RAG: busca<br/>nas 12 regras<br/>e geração<br/>da resposta" --> OAI
  TRAIL --> GEM
  TRAIL --> EXPO
  TRAIL --> GOO
  TRAIL --> MAIL
```

## 1.2 Contêineres (C4, nível 2)

```mermaid
---
config:
  layout: elk
---
flowchart TB
  subgraph CLI["Clientes"]
    APP["App do aluno<br/>Expo · React Native"]
    WEB["Console do professor<br/>React · Vercel"]
  end
  subgraph SUPA["Supabase"]
    AUTH["Auth"]
    DB[("Postgres<br/>RLS · gatilhos · cron")]
    EF["Edge Functions"]
  end
  subgraph VPS["VPS · Dokploy"]
    API["API<br/>FastAPI · LangGraph"]
    MS["Microsserviço<br/>de mídia"]
    PDF["BrainHexPDF"]
  end
  R2[("Cloudflare R2")]
  GEM["Gemini"]
  OAI["OpenAI · RAG"]
  EXPO["Expo Push"]

  CLI -- "RLS e RPC" --> DB
  CLI --> AUTH
  CLI -- "telemetria,<br/>chat, geração" --> API
  CLI -- "links<br/>assinados" --> EF
  EF --> R2
  DB <-- "lê e grava" --> API
  API --> MS --> PDF
  MS --> R2
  PDF --> R2
  API --> GEM
  MS --> GEM
  PDF --> GEM
  API --> OAI
  API --> EF
  EF --> GEM
  DB -- push --> EXPO
```

Para caber legível, o diagrama deixa de fora detalhes que continuam valendo:

- **Postgres:** 203 tabelas; o app também assina o Realtime.
- **Edge Functions:** são 8: `storage-redirect`, `storage-upload-url`, `pesquisa-arquivar`, `pesquisa-acesso`, `generate-content-ai`, `validate-essay-answer-ai`, `questao-conferir-resposta` e `personalize_path`. A `generate-content-ai` chama o Gemini para a trilha do console e para os desafios automáticos, que a API pede com a chave de serviço. O `storage-redirect` cai no Storage legado quando o arquivo é anterior ao R2, e o Storage guarda também as molduras.
- **API:** chama o microsserviço por `POST /api/personalizar` e `/api/v1/generate/*`, roda 8 workers em laço e apaga arquivo no R2 na retenção.
- **Microsserviço:** gera texto, áudio e cards e chama o BrainHexPDF por `POST /api/v1/render-and-store`.
- **Banco:** o `pg_net` manda o push para a Expo e dispara o arquivo da pesquisa (`pesquisa-arquivar`).
- **Console:** publicado na Vercel a partir do espelho.

## 1.3 Regra de fronteira

A API faz só o que envolve modelo de linguagem: LangGraph, RAG, geração e decisão adaptativa. O resto, que o `CLAUDE.md` chama de encanamento, fica no Postgres.

```mermaid
flowchart TB
  subgraph BANCO["Postgres: encanamento"]
    B1[enfileirar jobs<br/>gatilhos]
    B2[progresso e notas<br/>gatilhos]
    B3[notificações e push<br/>gatilhos + pg_cron + pg_net]
    B4[eventos, missão diária,<br/>retenção, auditoria<br/>pg_cron]
    B5[cópia de turma/tópico/atividade<br/>RPC em transação]
    B6[autorização<br/>RLS + helpers SECURITY DEFINER]
    B1 ~~~ B4
    B2 ~~~ B5
    B3 ~~~ B6
  end
  subgraph IA["API: só IA"]
    A1[processar fila de geração]
    A2[analisar telemetria]
    A3[grafo adaptativo]
    A4[chat do Guardião, Lumi, insights]
    A5[classificar alteração do professor]
    A6[texto da missão, falas do boss,<br/>desafios automáticos]
    A1 ~~~ A4
    A2 ~~~ A5
    A3 ~~~ A6
  end
  BANCO <-- "fila e resultado<br/>(tabelas)" --> IA
```

A comunicação entre os dois lados é sempre por **tabela de fila**: o banco grava o pedido e o worker da API reivindica, processa e grava o resultado. Por isso, se a API cair, nada que dependa de relógio para; o pedido só espera na fila.

| Fila (tabela) | Quem enfileira | Worker da API |
|---|---|---|
| `personalizacao_jobs` + `_job_targets` | gatilhos `fn_enqueue_class_delta_job`, `fn_enqueue_student_enrollment_job`, `fn_enqueue_classe_mapa_tema_job`; console (RPC `personalizacao_gerar_em_lote` ou pedido manual) | `personalizacao_jobs_loop` |
| `telemetria_analise_fila` | gatilho `trg_telemetria_lotes_enfileira_analise` | `analise_fila_loop` |
| `alteracao_professor` | gatilho nas tabelas do editor e em `questao_gabarito` | `alteracao_professor_loop` |
| `missoes_ia_pedidos` | `pg_cron` 03:05 (`fn_missao_diaria_enfileirar_texto`) e console (`missao_ia_pedir`) | `missoes_ia_loop` |
| `diagnostico_topico` | app (`diagnostico_pedir`) | `diagnostico_loop` |
| `desafios_auto_tentativas` | o próprio banco escolhe o conteúdo (`fn_desafios_auto_reivindicar`) | `desafios_auto_loop` |
| `retencao_fila_externa` | gatilhos de exclusão (fontes, `rag_openai_files`, arquivos) | `retencao_externa_loop` |
| checkpoints do LangGraph | o próprio grafo | `checkpoint_retention_loop` |

## 1.4 Implantação

```mermaid
---
config:
  layout: elk
---
flowchart TB
  subgraph CEL["Celular do aluno"]
    APK["TrailUp 1.0.11+<br/>Expo / Hermes"]
    LOCAL[("armazenamento<br/>local: outbox 7 dias,<br/>cache de mídia")]
    NOTIF[Notificação local<br/>lembrete diário]
  end
  subgraph NAV["Navegador do professor"]
    SPA[SPA React]
  end
  subgraph VERCEL["Vercel"]
    STATIC[trailup.vercel.app<br/>build do espelho<br/>Geisbelly/TrailUp]
  end
  subgraph HETZ["VPS Hetzner (Ashburn, EUA)<br/>Dokploy + Traefik"]
    C1["contêiner api<br/>api.trailup.<br/>promora.dev.br<br/>alembic upgrade<br/>head no lifespan"]
    C2[contêiner microservice]
    C3[contêiner brainhexpdf]
  end
  subgraph SB["Supabase produção<br/>liatqwotsiphjmnjenwu"]
    PG[(Postgres)]
    EDGE[Edge Functions · Deno]
  end
  CF[("Cloudflare R2 · ENAM")]

  APK --> PG
  APK --> C1
  APK --> EDGE
  APK --- LOCAL
  APK --- NOTIF
  SPA --> STATIC
  SPA --> PG
  SPA --> C1
  C1 --> PG
  C1 --> C2 --> C3
  C2 --> CF
  C3 --> CF
  EDGE --> CF
```

- **Repositórios:** o código vive em `BitStudioLabs/trail-up`, o canônico. O site no ar, a API e os serviços publicam do espelho `Geisbelly/TrailUp`.
- **Dois bancos (desde 21/11/2026):** produção é o projeto `liatqwotsiphjmnjenwu`, só com dados reais; o projeto anterior, `xrebtkmdewolzmpsdwgh`, virou o banco de testes. Os dois estão no plano Free.
- **Versões:** a API responde em `https://api.trailup.promora.dev.br` (Let's Encrypt). O app de loja aponta para produção desde a 1.0.11, que é também a versão mínima (`app_config.app_versao_minima`).
- **Migrations:** a API roda `alembic upgrade head` ao subir. Se o banco estiver à frente do código publicado, a API não sobe.
- **BrainHexPDF:** todo `POST` exige `x-api-secret`, e sem `API_SHARED_SECRET` a produção responde 503. `GET /api/v1/decks` fica sem cabeçalho, porque o app e o console abrem essa URL direto, mas só entrega `conteudo_aluno/brainhex/**/*.html`.
- **Monitoramento:** as sondas saem do Supabase, fora do VPS, a cada minuto, e o aviso sai por e-mail. A meta de disponibilidade vale 24 horas por dia, todos os dias, porque o TrailUp é um app e não tem horário de funcionamento. O app fala direto com o Supabase, então a saúde dele vem do próprio cliente (seção 5.8).
- **Ambiente local:** `npm run docker:up` sobe console `:8080`, API `:8000` e microservice `:3000`.

## 1.5 Camadas da API

```mermaid
flowchart TB
  R["Rotas FastAPI<br/>app/api/v1/*"]
  S["Serviços<br/>app/services/*"]
  G["Grafo LangGraph<br/>app/agent/graph/*"]
  RP["Repositórios<br/>app/repositories/* (SQL explícito)"]
  W["Workers em laço<br/>(lifespan de app/main.py)"]
  LLM["LLMService / JsonLLMService<br/>Gemini com rodízio de chaves<br/>OpenAIRagService"]
  DB[(Postgres)]
  R --> S
  W --> S
  S --> G
  G --> S
  S --> LLM
  S --> RP --> DB
  G --> RP
```

- **Repositórios:** usam SQL com `text()` do SQLAlchemy async. Não há ORM de entidades.
- **Grafo LangGraph:** são duas instâncias compiladas.
  - `graph_personalizacao`: checkpoint persistente no Postgres.
  - `graph_ephemeral`: usado pela análise de telemetria.
- **Portão de idade:** fica em `llm.ainvoke_structured`, antes de qualquer chamada a modelo, inclusive a busca do RAG.

## 1.6 Rotinas do banco

São 24 rotinas no `pg_cron`, todas ativas em 06/12/2026. Elas continuam rodando com a API fora do ar, que é o motivo de estarem no banco. Horários em UTC: 03:00 UTC é meia-noite em Brasília.

| Frequência | Rotina | O que faz |
|---|---|---|
| 1 min | `trailup_eventos_classe_varredura` | abre e encerra eventos da turma |
| 1 min | `trailup_monitor_tick` | sonda, aplica estados, abre incidentes e envia alertas |
| 1 min | `trailup_topicos_agendados` | publica o tópico agendado e recalcula o progresso |
| 5 min | `trailup_desafio_varredura` | encerra desafios abandonados |
| 5 min | `trailup-notificacoes-varrer` | entrega a fila de notificações |
| 5 min | `trailup-notificacoes-conciliar-push` | confere o recibo do push |
| 10 min | `trailup_notificacoes_rank` | avisa mudança de posição no rank |
| 10 min | `trailup_pesquisa_arquivo` | dispara o arquivo da pesquisa |
| 10 min | `trailup_saude_clientes` | varre a saúde dos clientes |
| 30 min | `trailup_painel_tecnico_avisar_dono` | avisa a dona no sino do console |
| 30 min | `trailup_retencao_avisos` | avisa antes de apagar por inatividade |
| 1 h (:07) | `trailup_notas_com_prazo` | recalcula notas com prazo vencido |
| diária 03:00 | `trailup_missao_diaria` | gera as missões do dia |
| diária 03:05 | `trailup_missao_diaria_texto` | enfileira a reescrita do texto |
| diária 03:17 | `trailup_expurgo_medidas_perfil` | expurga medidas antigas de perfil |
| diária 03:23 | `trailup_retencao` | redige e apaga por política |
| diária 03:41 | `trailup_retencao_ia_decision_logs` | retenção das decisões da IA |
| diária 03:47 | `trailup_ia_uso_llm_retencao` | apaga uso do modelo com mais de 180 dias |
| diária 04:29 | `trailup_cron_historico_expurgo` | expurga o histórico de execução do próprio `pg_cron` |
| diária 06:10 | `trailup_notificacoes_intensidade` | recalcula a intensidade de avisos por aluno |
| diária 06:17 | `trailup_monitor_expurgo` | expurga sondas antigas |
| diária 06:20 | `trailup_perfil_observado` | recalcula o perfil observado pelo uso, em sombra |
| diária 06:30 | `trailup_auditoria_metricas` | roda as 20 invariantes |
| diária 09:00 | `trailup_notificacoes_recalcular_rotinas` | recalcula as rotinas de lembrete |
