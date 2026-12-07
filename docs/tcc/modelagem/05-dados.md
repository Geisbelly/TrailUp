# 5. Modelo de dados

Procedência: código da `main` do Lab em `55d55fa4` e banco de produção (`liatqwotsiphjmnjenwu`) consultado só para leitura, ambos em 06/12/2026.

Os diagramas saem das **chaves estrangeiras reais** de produção (`pg_constraint`, lidas em 06/12/2026 no banco de produção, `liatqwotsiphjmnjenwu`). São 203 tabelas e 34 views em `public`, agrupadas aqui por domínio, com 791 funções, 331 policies e 162 gatilhos. Cada diagrama mostra as tabelas centrais e as relações entre elas; colunas aparecem só quando definem o papel da tabela. `alunos.id` e `professor.id` são o próprio `auth.users.id`.

O [apêndice](#apêndice-todas-as-tabelas-por-domínio) lista todas as tabelas. `conferir_tabelas.py`, nesta pasta, compara essa lista com o banco e aponta o que ficou de fora.

## 5.1 Núcleo acadêmico

```mermaid
erDiagram
  direction LR
  AUTH_USERS ||--o| ALUNOS : "id"
  AUTH_USERS ||--o| PROFESSOR : "id"
  MATERIA ||--o{ CLASSE : materia_id
  PROFESSOR ||--o{ CLASSE : professor_id
  CLASSE ||--o{ CLASSE_ALUNO : classe_id
  ALUNOS ||--o{ CLASSE_ALUNO : aluno_id
  CLASSE ||--o{ TOPICOS : classe_id
  TOPICOS ||--o{ TOPICO_EDGES : "from_id / to_id"
  TOPICOS ||--o{ CONTEUDOS : topico_id
  TOPICOS ||--o{ ATIVIDADES : topico_id
  CONTEUDOS ||--o{ MIDIAS : conteudo_id
  CONTEUDOS ||--o{ CARDS : conteudo_id
  ATIVIDADES ||--o{ ATIVIDADE_CONTEUDOS : atividade_id
  CONTEUDOS ||--o{ ATIVIDADE_CONTEUDOS : conteudo_id
  ATIVIDADES ||--o{ QUESTOES : atividade_id
  QUESTOES ||--o| QUESTAO_GABARITO : questao_id
  ALUNOS ||--o{ QUESTAO_GABARITO_REVELADO : aluno_id
  PROFESSOR ||--o{ PROFESSOR_ALUNO : professor_id
  ALUNOS ||--o{ PROFESSOR_ALUNO : aluno_id
  CLASSE ||--o| CLASSE_ARCO_NARRATIVO : classe_id
  CLASSE ||--o{ TRILHA_MODELO : classe_id
  TRILHA_MODELO ||--o{ TRILHA_ALUNO : trilha_modelo_id
  ALUNOS ||--o{ TRILHA_ALUNO : aluno_id
  ALUNOS ||--o{ TRILHA_CHECKPOINT_NAVEGACAO : aluno_id
  TOPICOS ||--o{ TRILHA_CHECKPOINT_NAVEGACAO : topico_id
  CLASSE ||--o| CLASSE_ORIENTACAO_IA : classe_id
  CLASSE ||--o| TRILHA_RASCUNHO : classe_id

  CLASSE {
    bigint id PK
    uuid professor_id FK
    bigint materia_id FK
  }
  TOPICOS {
    bigint id PK
    bigint classe_id FK
  }
  CLASSE_ALUNO {
    bigint classe_id FK
    uuid aluno_id FK
  }
```

`questao_gabarito` fica separada de `questoes` para que o aluno leia a questão sem conseguir ler a resposta. `questao_gabarito_revelado` registra o fato de o aluno ter visto o gabarito. `classe_aluno_saidas` guarda quando o aluno saiu da turma, porque essa data conta o prazo de retenção. `classe_orientacao_ia` guarda o que o professor pede e o que pede para evitar na IA (`20261115_01`), e `trilha_rascunho` guarda a trilha que a IA está gerando, etapa por etapa, para um erro no meio não perder a cota gasta (`20261110_08`).

## 5.2 Progresso e avaliação

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ TOPICO_ALUNO : aluno_id
  TOPICOS ||--o{ TOPICO_ALUNO : topico_id
  ALUNOS ||--o{ CONTEUDO_ALUNO : aluno_id
  CONTEUDOS ||--o{ CONTEUDO_ALUNO : conteudo_id
  ALUNOS ||--o{ ATIVIDADE_ALUNO : aluno_id
  ATIVIDADES ||--o{ ATIVIDADE_ALUNO : atividade_id
  ATIVIDADES ||--o{ ATIVIDADE_TENTATIVAS : atividade_id
  ALUNOS ||--o{ ATIVIDADE_TENTATIVAS : aluno_id
  QUESTOES ||--o{ QUESTAO_ALUNO : questao_id
  ALUNOS ||--o{ QUESTAO_ALUNO : aluno_id
  ATIVIDADES ||--o{ ATIVIDADE_APROVACAO : atividade_id
  ATIVIDADES ||--o{ ATIVIDADE_PRAZO_ALUNO : atividade_id
  ALUNOS ||--o{ ESTUDO_SESSOES : aluno_id
  ALUNOS ||--o{ ALUNO_TOPICO_DOMINIO : aluno_id
  ALUNOS ||--o{ ESTUDO_INTERVALOS : aluno_id
  TOPICOS ||--o{ TOPICO_ALUNO_CONCLUSAO : topico_id
  ALUNOS ||--o{ ATIVIDADE_TEMPO_ALUNO : aluno_id
  ALUNOS ||--o| ALUNO_CRONOMETRO : aluno_id
  ALUNOS ||--o{ BAG_ITENS : aluno_id
  TOPICOS ||--o{ BAG_ITENS : topico_id
  CONTEUDOS ||--o{ BAG_ITENS : conteudo_id

  TOPICO_ALUNO {
    status_atividade status "não iniciado | em andamento | concluido"
    numeric percentual_concluido "só o gatilho grava"
    numeric tempo_gasto_min "tempo ativo da telemetria"
  }
```

## 5.3 Perfil e personalização

### 5.3.1 Perfil e material

```mermaid
flowchart TB
  P["perfil"] -->|1:N| AP["aluno_perfil"]
  A["alunos"] -->|1:N| AP
  A -->|1:N| MS["aluno_mental_<br/>state_history"]
  A -.->|"0..1:N<br/>(nulo = base)"| CP
  C["classe"] -->|1:N| CP
  T["topicos"] -->|1:N| CP
  CO["conteudos"] -->|1:N| CP
  CO -->|1:N| BF["boss_falas"]
  CP["<b>conteudo_personalizado</b><br/>──────────<br/>plano (jsonb)<br/>materiais (jsonb,<br/>revisão por material)<br/>ai_patch (jsonb,<br/>adequação ao aluno)<br/>brainhex_profile_key<br/>source_hash (deduplicação)<br/>impressao_conteudo,<br/>vinculado_de_id (reuso)<br/>aprovacao, conteudo_versao<br/>status"]
  CP -->|1:N| IP["personalizacao_<br/>item_progresso"]
  CP -->|1:N| MG["materiais_<br/>gerados"]
```

Desenhado como fluxograma, com a cardinalidade nas setas, porque o `erDiagram` não quebra nome de tabela e saía largo demais para ler. Em `conteudo_personalizado`, `status` vale `processando_midias`, `pronto` ou `failed` (`falha` é legado), e o `source_hash` inclui a versão do pipeline. Mais três coisas:

- **Aprovação:** `aprovacao` vale `pendente`, `aprovado` ou `recusado` (CHECK da tabela), e o aluno só lê o que está `aprovado` (`20261110_09`). `conteudo_versao` sobe a cada mudança de material, plano ou hash.
- **Reuso:** `impressao_conteudo` é o SHA-256 do que entra na geração, sem ids; conteúdo idêntico de outra turma vira uma linha que aponta para a origem (`vinculado_de_id`, que aponta para outra linha da mesma tabela), sem gerar de novo (`20261104_08`).
- **Vetor de perfis (fora do diagrama, ligadas só a `alunos`):** `personalizacao_exposicao` registra que material de qual perfil cada aluno viu quando a mistura por conteúdo está ligada (`20261111_02`), e `aluno_perfil_observado` guarda o perfil que o uso sugere, em sombra: ninguém do produto lê (`20261111_05`).

### 5.3.2 Fila de geração, sugestão e resumo da turma

```mermaid
erDiagram
  direction LR
  CLASSE ||--o{ PERSONALIZACAO_JOBS : classe_id
  PERSONALIZACAO_JOBS ||--o{ PERSONALIZACAO_JOB_TARGETS : job_id
  PERSONALIZACAO_JOBS ||--o{ PERSONALIZACAO_BLOCOS_GERADOS : job_id
  CONTEUDO_PERSONALIZADO ||--o{ PERSONALIZACAO_JOB_TARGETS : personalizacao_id
  ALUNOS ||--o{ PERSONALIZACAO_SUGESTAO : aluno_id
  PERSONALIZACAO_SUGESTAO ||--o{ PERSONALIZACAO_SUGESTAO_LOG : sugestao_id
  CLASSE ||--o{ CLASSE_PERFIL_SUMMARY : classe_id
  CLASSE ||--o{ CLASSE_MAPA_TEMA : classe_id
  CLASSE ||--o{ FONTES_PERSONALIZACAO : classe_id

  PERSONALIZACAO_JOBS {
    text kind
    text status "pending | processing | partial | completed | failed"
    int total_targets
    int processed_targets
  }
  PERSONALIZACAO_JOB_TARGETS {
    text status "pending | processing | completed | failed | skipped"
    text media_kind "enriquecimento | capitulo | audio | apresentacao"
  }
```

### 5.3.3 Diagnóstico, formato e percurso

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ DIAGNOSTICO_TOPICO : aluno_id
  TOPICOS ||--o{ DIAGNOSTICO_TOPICO : topico_id
  CLASSE ||--o{ DIAGNOSTICO_TOPICO : classe_id
  DIAGNOSTICO_TOPICO ||--o| DIAGNOSTICO_TOPICO_GABARITO : diagnostico_id
  CONTEUDOS ||--o{ CONTEUDO_DEMANDA_FORMATO : conteudo_id
  TOPICOS ||--o{ CONTEUDO_DEMANDA_FORMATO : topico_id
  ALUNOS ||--o{ LOJA_FORMATO_ESCOLHIDO : aluno_id
  CONTEUDO_PERSONALIZADO ||--o{ PERSONALIZACAO_PERCURSO : personalizacao_id
  ALUNOS ||--o{ PERSONALIZACAO_PERCURSO : aluno_id
  ALUNOS ||--o{ CARDS_PERSONALIZADOS : aluno_id
  CONTEUDOS ||--o{ CARDS_PERSONALIZADOS : conteudo_id
  ALUNOS ||--o{ ALUNO_PERFIL_MEDIDA : aluno_id

  DIAGNOSTICO_TOPICO {
    text status "pendente | pronto | respondido | sem_ia | dispensado"
    jsonb perguntas "sem a resposta"
    int tentativas
  }
```

`diagnostico_topico_gabarito` não tem policy: só as funções do banco leem a resposta. `conteudo_demanda_formato` guarda o formato que cada conteúdo pede para ser entendido (visual, escrito, sonoro, prática), classificado pela IA e usado pelo motor de sugestão. `loja_formato_escolhido` é tabela própria porque `conteudo_personalizado` é compartilhado por perfil, e a compra é de um aluno.

## 5.4 Telemetria e decisões da IA

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ TELEMETRIA_SESSOES : aluno_id
  TELEMETRIA_SESSOES ||--o{ TELEMETRIA_LOTES : sessao_id
  TELEMETRIA_LOTES ||--o{ TELEMETRIA_TIME_METRIC_ENTRIES : lote_id
  TELEMETRIA_LOTES ||--o| TELEMETRIA_ANALISE_FILA : lote_id
  TELEMETRIA_SESSOES ||--o{ TELEMETRIA_EVENTOS_APP : sessao_id
  ALUNOS ||--o{ IA_DECISION_LOGS : aluno_id
  ALUNOS ||--o{ INTERVENCOES : aluno_id
  ALUNOS ||--o{ ALUNO_ESTADO_ATENCAO : aluno_id
  ALUNOS ||--o{ PROFESSOR_INTERVENCOES_PASSO : aluno_id
  ALUNOS ||--o{ ALTERACAO_ALUNO : aluno_id
  ALTERACAO_PROFESSOR ||--o{ ALTERACAO_ALUNO : alteracao_id
  ALUNOS ||--o{ CHAT_GUIA_REGISTROS : aluno_id
  ALUNOS ||--o| ALUNO_PREFERENCIAS_GUIA : aluno_id

  TELEMETRIA_LOTES {
    jsonb payload "dwell, active, idle do lote (não acumulado)"
    text via "api | direta"
    text fallback_motivo
  }
  TELEMETRIA_TIME_METRIC_ENTRIES {
    text scope "topic | content | material | activity (não somar entre si)"
    numeric active_sec
  }
```

`chat_guia_registros` guarda o que cada pergunta ao Guia era (intenção, assunto, conceitos, dificuldade), nunca o texto do aluno (`20261118_01`). `aluno_preferencias_guia` guarda os gostos e o jeito de conversar que funciona com o aluno; só ele lê (`20261124_04`).

## 5.5 Gamificação

### 5.5.1 Pontuação, ranking, missões e conquistas

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ EVENTOS_ALUNO : aluno_id
  EVENTOS_PONTUACAO ||..o{ EVENTOS_PONTUACAO_CLASSE : "tipo, sobreposição da turma, sem FK"
  CLASSE ||--o{ EVENTOS_PONTUACAO_CLASSE : classe_id
  CLASSE ||--o{ RANKS : classe_id
  RANK_TIPO ||--o{ RANKS : tipo_id
  RANKS ||--o{ RANK_PODIO_CONGELADO : rank_id
  RANKS ||--o{ RANK_POSICAO_ANTERIOR : rank_id
  CLASSE ||--o{ MISSOES : classe_id
  MISSOES ||--o{ MISSAO_ALUNO : missao_id
  MISSOES_IA_PEDIDOS ||--o{ MISSOES : pedido_ia_id
  MISSOES_IA_PEDIDOS ||--o{ MISSOES_IA_EXECUCOES : pedido_id
  MISSOES ||--o{ MISSOES_IA_LOG : missao_id
  TOPICOS ||--o{ MISSOES_IA_PEDIDOS : topico_id
  CONQUISTAS ||--o{ CONQUISTAS_ALUNO : conquista_id
  CONQUISTAS ||--o{ CONQUISTAS_CRITERIO_LOG : conquista_id
  CONQUISTAS ||--o{ MOLDURAS : conquista_id
  MOLDURAS ||--o{ MOLDURA_ALUNO : moldura_codigo
  MOLDURAS_ACOES ||--o{ MOLDURA_ACAO_ALUNO : acao
  ALUNOS ||--o{ MOLDURA_ACAO_ALUNO : aluno_id
  MISSOES ||--o{ MISSAO_DESAFIO_TENTATIVA : missao_id
  MISSOES ||..o| MISSAO_DESAFIO_GABARITO : "desafio_grupo, sem FK"
  CONTEUDOS ||--o| DESAFIOS_AUTO_TENTATIVAS : conteudo_id

  MOLDURAS {
    text codigo PK "não muda depois de criado"
    text imagem_url "NULL usa o desenho do pacote"
    jsonb abertura "onde a foto entra, junto com imagem_url"
  }

  MISSOES {
    text origem "professor | ia | sistema"
    text aprovacao "nao_requer | pendente | aprovada | recusada"
    text recompensa_tipo "chave de eventos_pontuacao"
    jsonb criterio "mesmas métricas das conquistas"
    jsonb desafio "lógica ou cruzadinha, sem a resposta"
  }
```

O desafio (lógica ou cruzadinha) é uma missão com `desafio` preenchido; a resposta fica em `missao_desafio_gabarito`, que o cliente não lê, e cada tentativa em `missao_desafio_tentativa` (`20261117_02`). `desafios_auto_tentativas` é o controle da geração automática por conteúdo, sem policy: só as funções do banco a leem (`20261120_03`).

`xp_faixa` guarda piso e título de cada nível. O nível é a posição pelo piso, então não existe tabela de nível por aluno.

### 5.5.2 Economia e loja

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ MOEDAS_LEDGER : aluno_id
  ALUNOS ||--o{ ECONOMIA_AUDITORIA : aluno_id
  CLASSE ||--o{ ECONOMIA_META : classe_id
  CLASSE ||--o{ ECONOMIA_CONFIG_ESCOPO : classe_id
  CLASSE ||--o| LOJA_CONFIG_CLASSE : classe_id
  LOJA_ITENS ||--o{ LOJA_PRECO_CLASSE : item_codigo
  LOJA_ITENS ||--o{ LOJA_DOTACAO : item_codigo
  LOJA_ITENS ||--o{ LOJA_LIMITE_USO : item_codigo
  LOJA_ITENS ||--o{ LOJA_COMPRAS : item_codigo
  ALUNOS ||--o{ LOJA_COMPRAS : aluno_id
  LOJA_COMPRAS ||--o{ LOJA_USO_LOG : compra_id
  LOJA_COMPRAS ||--o{ LOJA_DICA_LIBERADA : compra_id
  ATIVIDADES ||--o{ ATIVIDADE_PRAZO_ALUNO : atividade_id
  CLASSE ||--o{ FUNDOS_TURMA : classe_id
  FUNDOS_TURMA ||--o{ FUNDOS_TURMA_CONTRIBUICAO : fundo_id

  MOEDAS_LEDGER {
    int delta "saldo = soma; nunca materializar"
    text motivo
    text referencia "impede crédito repetido"
  }
  LOJA_COMPRAS {
    text status "ativa | consumida | estornada"
    text alvo_tipo "atividade | topico | questao"
  }
  FUNDOS_TURMA {
    text status "aberto | atingido | entregue | cancelado"
    int meta
    int arrecadado
  }
```

Os cinco itens do catálogo são `dica`, `prazo_extra`, `segunda_chance`, `tempo_extra` e `troca_formato`. `plataforma_dev` diz quem lê a auditoria, e nasce vazia.

### 5.5.3 Guildas, arena e eventos

```mermaid
erDiagram
  direction LR
  CLASSE ||--o{ GUILDAS : classe_id
  CLASSE ||--o| GUILDA_CONFIG_TURMA : classe_id
  GUILDAS ||--o{ GUILDA_MEMBROS : guilda_id
  GUILDAS ||--o{ GUILDA_CONVITES : guilda_id
  GUILDAS ||--o{ GUILDA_MENSAGENS : guilda_id
  GUILDAS ||--o{ GUILDA_EVENTO_SNAPSHOT : guilda_id
  GUILDAS ||--o{ GUILDA_DESAFIOS : guilda_id
  GUILDAS ||--o{ GUILDA_DESAFIOS : guilda_rival_id
  GUILDA_DESAFIOS ||--o{ DESAFIO_PARTICIPANTES : desafio_id
  GUILDA_DESAFIOS ||--o{ GUILDA_DESAFIO_QUESTOES : desafio_id
  QUESTOES ||--o{ GUILDA_DESAFIO_QUESTOES : questao_id
  GUILDA_DESAFIOS ||--o{ GUILDA_DESAFIO_RESPOSTAS : desafio_id
  GUILDA_DESAFIOS ||--o{ RANQUEADA_ELO_PARTIDA : desafio_id
  ALUNOS ||--o{ RANQUEADA_ELO : aluno_id
  CLASSE ||--o{ RANQUEADA_ELO : classe_id
  CLASSE ||--o{ EVENTOS_CLASSE : classe_id
  EVENTOS_CLASSE ||--o{ EVENTO_INSCRICOES : evento_id
  EVENTOS_CLASSE ||--o{ EVENTOS_CLASSE_MISSOES : evento_id
  ATIVIDADES ||--o{ EVENTOS_CLASSE_MISSOES : atividade_id
  EVENTOS_CLASSE ||--o{ EVENTOS_CLASSE_RESULTADO : evento_id
  EVENTOS_CLASSE ||--o{ EVENTOS_CLASSE_RESULTADO_GUILDA : evento_id
  EVENTOS_CLASSE ||--o{ GUILDA_DESAFIOS : evento_id

  GUILDA_DESAFIOS {
    text status "aberto | encerrado"
    text resultado "vitoria | empate | sem_adversario"
    text consequencia "treino | ranqueada | evento"
    bigint evento_id "nulo fora de evento"
  }
  EVENTOS_CLASSE {
    text status "rascunho | aberto | encerrado"
    jsonb pecas
    boolean abrir_no_inicio
  }
```

**Duelo no evento:** `guilda_desafios.evento_id` é nulo fora de evento, e um `CHECK` exige `consequencia = 'evento'` quando ele existe. Essa consequência não mexe no Elo nem cobra aposta, e fica fora do XP. No evento, o adversário vem dos inscritos de desempenho mais próximo (`evento_sugerir_adversarios`, que devolve só nomes). No Social, a escolha continua livre.

As tabelas de arena têm RLS e nenhuma policy: só se chega a elas por função `SECURITY DEFINER`.

### 5.5.4 Social

```mermaid
erDiagram
  ALUNOS ||--o{ SOCIAL_RELACIONAMENTOS : "aluno_a_id, aluno_b_id"
  ALUNOS ||--o{ SOCIAL_MENSAGENS : "remetente_id, destinatario_id"
  ALUNOS ||--o{ CHAT_LEITURA : aluno_id

  SOCIAL_RELACIONAMENTOS {
    text status "pending | accepted | declined | blocked"
    uuid blocked_by_id "presente só em blocked"
  }
```

As mensagens privadas e de guilda são cifradas em repouso (`20261022_05`).

## 5.6 Notificações

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ NOTIFICACOES_IA : "o que a IA sugeriu"
  ALUNOS ||--o{ NOTIFICACOES_PENDENTES : "a fila"
  ALUNOS ||--o{ NOTIFICACOES_AGENDAMENTOS : "a rotina"
  ALUNOS ||--o{ NOTIFICACOES : "a caixa de entrada"
  ALUNOS ||--o{ EXPO_TOKENS : "um por aparelho"
  EXPO_TOKENS ||--o{ NOTIFICACOES_PUSH_TICKETS : token
  ALUNOS ||--o{ NOTIFICACOES_PUSH_ENVIOS : aluno_id
  ALUNOS ||--o{ ALUNO_MODO_FOCO : aluno_id
  PROFESSOR ||--o{ PROFESSOR_NOTIFICACOES : professor_id
  ALUNOS ||--o| ALUNOS_NOTIFICACAO_PREFERENCIAS : aluno_id
  ALUNOS ||--o| ALUNO_NOTIFICACAO_INTENSIDADE : aluno_id
  ALUNOS ||--o{ ALUNO_NOTIFICACAO_INTENSIDADE_LOG : aluno_id
  ALUNOS ||--o{ NOTIFICACOES_SILENCIADAS : aluno_id
  ALUNOS ||--o{ NOTIFICACOES_SILENCIAMENTO_LOG : aluno_id
  ALUNOS ||--o{ NOTIFICACOES_MATERIAL_PRONTO : aluno_id
  ALUNOS ||--o{ ALUNO_SESSOES_APP : aluno_id
  ALUNOS ||--o{ ALUNO_ATIVIDADE_DIARIA : aluno_id
  NOTIFICACOES_CATEGORIAS ||--o{ NOTIFICACOES_TIPOS : categoria
```

As quatro primeiras têm papéis que não se trocam. Só `notificacoes_ia` recebe escrita da API. `notificacoes_tipos` traz os 28 tipos, com categoria e intervalo mínimo, e `notificacoes_textos_perfil` e `notificacoes_modelos_texto` escrevem cada aviso no tom do perfil. `aluno_notificacao_intensidade` é calculada pelo banco, às 06:10. `notificacoes_push_tickets` guarda o ticket de cada envio à Expo para pedir o recibo depois: só o recibo diz que o app foi desinstalado (`20261108_02`).

## 5.7 Privacidade, pesquisa e RAG

```mermaid
erDiagram
  direction LR
  ALUNOS ||--o{ CONSENTIMENTO_TELEMETRIA : "aluno_id (SET NULL)"
  ALUNOS ||--o{ CONSENTIMENTO_PESQUISA : "aluno_id (SET NULL)"
  ALUNOS ||--o{ CONSENTIMENTO_RESPONSAVEL : "aluno_id (SET NULL)"
  PROFESSOR ||--o{ CONSENTIMENTO_PROFESSOR : "professor_id (SET NULL)"
  ALUNOS ||--o| ALUNO_NASCIMENTO : aluno_id
  ALUNOS ||--o{ SOLICITACOES_EXCLUSAO : aluno_id
  ALUNOS ||--o{ PESQUISA_ARQUIVO : aluno_id
  ALUNOS ||--o{ RETENCAO_AVISOS_INATIVIDADE : aluno_id
  ALUNOS ||--o{ CONTATO_ENVIOS : aluno_id
  ALUNOS ||--o{ CONSENTIMENTO_CUIDADO : "aluno_id (SET NULL)"
  ALUNOS ||--o{ ALUNO_MOMENTO_CUIDADO : aluno_id
  CLASSE |o--o{ PESQUISA_AVALIADOR : classe_id
  PESQUISA_AVALIADOR ||--o{ PESQUISA_ROTEIRO_MARCA : avaliador_id
  PESQUISA_AVALIADOR ||--o{ PESQUISA_ANOTACAO : avaliador_id
  RETENCAO_POLITICA
  RETENCAO_EXECUCOES
  RETENCAO_FILA_EXTERNA
  PESQUISA_ANONIMIZACAO
  EXCLUSAO_CONTA_PROFESSOR
  CONTATO_PUBLICO_ENVIOS
  ALUNOS |o--o{ RAG_OPENAI_FILES : "aluno_id (escopo aluno)"
  RAG_CHUNKS ||--o{ RAG_RELACOES : "origem / destino"

  RAG_OPENAI_FILES {
    text scope "publico | turma | aluno"
    text source_hash
    jsonb attributes "corpus, rd, fontes …"
    text status "in_progress | completed | failed | cancelled"
  }
```

- **Consentimentos:** as FKs usam `SET NULL` de propósito, para que a prova de consentimento sobreviva à exclusão da conta. As demais tabelas do aluno usam `CASCADE`.
- **Exclusões que saem do banco:** apagar uma linha de `rag_openai_files` ou de uma fonte enfileira em `retencao_fila_externa` a remoção fora do banco: R2, Storage, OpenAI ou usuário do Auth.
- **Política:** `retencao_politica` tem 130 linhas, uma por tabela com dado de pessoa.
- **Modo de cuidado:** `consentimento_cuidado` segue o padrão dos outros consentimentos, e `aluno_momento_cuidado` guarda cada momento em que o app tirou a pressão do estudo; revogar apaga os momentos (`20261121_01`, `_02`).
- **Pesquisa com professores:** `pesquisa_avaliador` liga o avaliador aprovado à turma dele, cópia da turma-modelo; `pesquisa_roteiro_marca` e `pesquisa_anotacao` guardam o que ele marcou no roteiro e anotou (`20261123_01`, `_03`).
- **`consentimento_professor` e `aluno_nascimento_correcao`:** criadas pela `20261105_27`. A segunda guarda cada correção de data de nascimento feita pela dona e é só de RPC: RLS ligada e sem policy, de propósito.

## 5.8 Observabilidade

```mermaid
erDiagram
  direction LR
  MONITOR_ALVO ||--o{ MONITOR_SONDA : alvo_id
  MONITOR_ALVO ||..o{ MONITOR_INCIDENTE : "alvo_id, sem FK"
  MONITOR_ALERTA
  MONITOR_CONSULTA
  AUTH_USERS ||--o{ CLIENTE_SESSAO : user_id
  CLIENTE_ERRO
  IA_USO_LLM

  CLIENTE_ERRO {
    date dia
    text superficie "console | web_aluno | app"
    text versao
    text assinatura
    integer vezes
  }
```

- **De fora (`monitor_*`):** o `pg_cron` sonda a API, o console e a web do aluno a cada minuto, 24 horas por dia, aplica o resultado na máquina de estados de `monitor_alvo` e envia os alertas de `monitor_alerta` por e-mail. A sonda sem resposta fica com `ok` nulo, porque quem falhou foi o medidor. O monitor cai junto com o Supabase.
- **De dentro (`cliente_*`):** erro, Web Vitals, falha de chamada e acesso são gravados pelo próprio cliente, direto no Supabase, por RPC. `cliente_sessao` tem uma linha por sessão e `cliente_erro` agrega por assinatura, dia, superfície e versão, guardando até 50 ids de sessão para contar pessoas afetadas. Não há stack, URL completa nem texto digitado, e as tabelas não têm policy nem GRANT: a RPC é a única porta.
- **Modelo (`ia_uso_llm`):** registra cada chamada ao modelo de linguagem: prompt, provedor, tokens, cache e tempo. Não tem `aluno_id` nem texto, e só o `service_role` lê e escreve.
- **Acesso por aluno:** a lista do painel técnico abre com código curto, e mostrar nomes fica registrado em `monitor_consulta`. Nela não entram emoção, BrainHex nem nota.

## 5.9 Estudo de efetividade e métricas

```mermaid
erDiagram
  CLASSE ||--o| ESTUDO_COORTE : classe_id
  CLASSE |o--o{ MARCO_PRODUTO : "classe_id (nulo = global)"
  METRICAS_CATALOGO ||..o{ METRICAS_INVARIANTE_RESULTADO : "invariantes I01 a I20, sem FK"
  METRICAS_INVARIANTE_RESULTADO ||..o{ METRICAS_INVARIANTE_AMOSTRA : "por rodada, sem FK"

  ESTUDO_COORTE {
    text braco "intervencao | comparacao"
    date baseline_inicio "travado quando passa"
    date corte "travado quando passa"
    date fim
  }
```

- **Coorte é a turma**, com data de corte. O material-base é compartilhado por perfil e o ranking compara colegas, então sortear dentro da turma contaminaria a comparação.
- **`metricas_catalogo`** tem 36 métricas: quem enxerga, de onde vem e de quais invariantes depende.
- **`metricas_invariante_amostra`** guarda até 20 ids por rodada. Tem id de aluno, então só o `service_role` lê.

## 5.10 Configuração e infraestrutura

| Tabela | Papel |
|---|---|
| `app_config` | parâmetros, uma linha por chave. `publico` decide o que o cliente lê; os tetos anti-abuso ficam privados |
| `alembic_version` | migração aplicada. O gatilho dela também registra marcos de produto |
| `checkpoints`, `checkpoint_blobs`, `checkpoint_writes`, `checkpoint_migrations` | estado persistente do LangGraph |
| `iaDescricao`, `modoOperacao` | tabelas do fluxo adaptativo com nome em camelCase, herdadas da primeira versão |

## Apêndice: todas as tabelas por domínio

| Domínio | Qtd. | Tabelas |
|---|---:|---|
| Núcleo acadêmico | 27 | `aluno_cadastro_concluido`, `aluno_introducao`, `aluno_nascimento`, `alunos`, `atividade_conteudos`, `atividades`, `cards`, `classe`, `classe_aluno`, `classe_aluno_saidas`, `classe_arco_narrativo`, `classe_mapa_tema`, `classe_orientacao_ia`, `conteudos`, `materia`, `midias`, `professor`, `professor_aluno`, `questao_gabarito`, `questao_gabarito_revelado`, `questoes`, `topico_edges`, `topicos`, `trilha_aluno`, `trilha_checkpoint_navegacao`, `trilha_modelo`, `trilha_rascunho` |
| Progresso e avaliação | 15 | `aluno_cronometro`, `aluno_topico_dominio`, `atividade_aluno`, `atividade_aprovacao`, `atividade_prazo_aluno`, `atividade_tempo_aluno`, `atividade_tentativa`, `atividade_tentativas`, `bag_itens`, `conteudo_aluno`, `estudo_intervalos`, `estudo_sessoes`, `questao_aluno`, `topico_aluno`, `topico_aluno_conclusao` |
| Perfil e personalização | 25 | `alteracao_aluno`, `alteracao_professor`, `aluno_estado_atencao`, `aluno_mental_state_history`, `aluno_perfil`, `aluno_perfil_medida`, `aluno_perfil_observado`, `boss_falas`, `cards_personalizados`, `classe_perfil_summary`, `conteudo_demanda_formato`, `conteudo_personalizado`, `diagnostico_topico`, `diagnostico_topico_gabarito`, `fontes_personalizacao`, `materiais_gerados`, `perfil`, `personalizacao_blocos_gerados`, `personalizacao_exposicao`, `personalizacao_item_progresso`, `personalizacao_job_targets`, `personalizacao_jobs`, `personalizacao_percurso`, `personalizacao_sugestao`, `personalizacao_sugestao_log` |
| Telemetria e IA | 14 | `aluno_preferencias_guia`, `chat_guia_registros`, `iaDescricao`, `ia_decision_logs`, `ia_uso_llm`, `intervencoes`, `modoOperacao`, `professor_intervencoes_passo`, `telemetria_agregado_turma_dia`, `telemetria_analise_fila`, `telemetria_eventos_app`, `telemetria_lotes`, `telemetria_sessoes`, `telemetria_time_metric_entries` |
| Pontuação, missões e conquistas | 23 | `conquistas`, `conquistas_aluno`, `conquistas_criterio_log`, `desafios_auto_tentativas`, `eventos_aluno`, `eventos_pontuacao`, `eventos_pontuacao_classe`, `missao_aluno`, `missao_desafio_gabarito`, `missao_desafio_tentativa`, `missoes`, `missoes_ia_execucoes`, `missoes_ia_log`, `missoes_ia_pedidos`, `moldura_acao_aluno`, `moldura_aluno`, `molduras`, `molduras_acoes`, `rank_podio_congelado`, `rank_posicao_anterior`, `rank_tipo`, `ranks`, `xp_faixa` |
| Economia e loja | 16 | `economia_auditoria`, `economia_config_escopo`, `economia_meta`, `fundos_turma`, `fundos_turma_contribuicao`, `loja_compras`, `loja_config_classe`, `loja_dica_liberada`, `loja_dotacao`, `loja_formato_escolhido`, `loja_itens`, `loja_limite_uso`, `loja_preco_classe`, `loja_uso_log`, `moedas_ledger`, `plataforma_dev` |
| Guildas, arena e eventos | 17 | `desafio_participantes`, `evento_inscricoes`, `eventos_classe`, `eventos_classe_missoes`, `eventos_classe_resultado`, `eventos_classe_resultado_guilda`, `guilda_config_turma`, `guilda_convites`, `guilda_desafio_questoes`, `guilda_desafio_respostas`, `guilda_desafios`, `guilda_evento_snapshot`, `guilda_membros`, `guilda_mensagens`, `guildas`, `ranqueada_elo`, `ranqueada_elo_partida` |
| Social | 3 | `chat_leitura`, `social_mensagens`, `social_relacionamentos` |
| Notificações | 22 | `aluno_atividade_diaria`, `aluno_modo_foco`, `aluno_notificacao_intensidade`, `aluno_notificacao_intensidade_log`, `aluno_sessoes_app`, `alunos_notificacao_preferencias`, `expo_tokens`, `notificacoes`, `notificacoes_agendamentos`, `notificacoes_categorias`, `notificacoes_config`, `notificacoes_ia`, `notificacoes_material_pronto`, `notificacoes_modelos_texto`, `notificacoes_pendentes`, `notificacoes_push_envios`, `notificacoes_push_tickets`, `notificacoes_silenciadas`, `notificacoes_silenciamento_log`, `notificacoes_textos_perfil`, `notificacoes_tipos`, `professor_notificacoes` |
| Privacidade, pesquisa e RAG | 23 | `aluno_momento_cuidado`, `aluno_nascimento_correcao`, `consentimento_cuidado`, `consentimento_pesquisa`, `consentimento_professor`, `consentimento_responsavel`, `consentimento_telemetria`, `contato_envios`, `contato_publico_envios`, `exclusao_conta_professor`, `pesquisa_anonimizacao`, `pesquisa_anotacao`, `pesquisa_arquivo`, `pesquisa_avaliador`, `pesquisa_roteiro_marca`, `rag_chunks`, `rag_openai_files`, `rag_relacoes`, `retencao_avisos_inatividade`, `retencao_execucoes`, `retencao_fila_externa`, `retencao_politica`, `solicitacoes_exclusao` |
| Observabilidade | 7 | `cliente_erro`, `cliente_sessao`, `monitor_alerta`, `monitor_alvo`, `monitor_consulta`, `monitor_incidente`, `monitor_sonda` |
| Estudo e métricas | 5 | `estudo_coorte`, `marco_produto`, `metricas_catalogo`, `metricas_invariante_amostra`, `metricas_invariante_resultado` |
| Configuração e infraestrutura | 6 | `alembic_version`, `app_config`, `checkpoint_blobs`, `checkpoint_migrations`, `checkpoint_writes`, `checkpoints` |
