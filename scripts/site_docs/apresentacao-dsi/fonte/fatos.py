"""Fatos do projeto usados nos slides, com evidência (origin/main 00bc3326, 10/12/2026)."""
F = {
    # nome, iniciais, área (donos das frentes na sprint; commits por autor no git), cor
    "membros": [
        ("Geisbelly V. F. M. Domiciano", "GV", "API, banco e IA · 796 commits · integração e verificação", "var(--ia)"),
        ("João Pedro Ribeiro Batista Araújo", "JP", "Frente B · console do professor · 171 commits", "var(--prof)"),
        ("Rafael Nunes Tavares", "RT", "Frente E · app e web do aluno · 147 commits", "var(--aluno)"),
        ("Luís Fernando Borges Lima", "LF", "Frentes C e D · modelos e RAG · 26 commits", "var(--lim)"),
    ],
    # sugestão de quem fala cada parte (pela área de cada um no git); o grupo ajusta
    "falas": {"abertura": "Geisbelly", "produto": "Geisbelly", "demo": "Rafael", "arquitetura": "Luís",
              "limites": "Rafael", "processo": "JP", "spec": "Luís", "processo2": "Rafael", "ia": "Luís",
              "bloco1": "Geisbelly, Rafael e Luís", "bloco2": "JP, Luís e Rafael", "bloco3": "Luís"},

    "demo_onde": "Ambiente publicado: console em trailup.vercel.app e app 1.0.11. Turma e aluno de teste preparados antes; plano B em vídeo",
    "demo_erro": "API fora do ar: o console lê direto do Supabase e mostra o último resumo. Sem cota de áudio: a parte falha com motivo e a nova tentativa refaz só ela",
    "demo_roteiro": "Rafael no console: salvar um conteúdo no editor de trilha (o banco já enfileira), mostrar a fila e a aba Aprovação, aprovar. Depois, no app: o aluno abre o tópico e vê o material no formato do perfil dele.",
    "demo_erro_nota": "se der, mostrar a aba Turma carregando mesmo com a API parada (ela lê classe_perfil_summary direto). Sem rede no celular, a telemetria grava direto no Supabase com via='direta' e o motivo do desvio.",

    "rastreabilidade": [
        ("Professor salva → geração por perfil", "class-delta pelo banco (20260827_03)", "#1100 · fn_enqueue_class_delta_job"),
        ("Professor aprova antes do aluno ver", "aprovação do material (20261110_09)", "#1100 · e2e de RLS, 15 cenários"),
        ("Ordem do material por aluno", "spec 2026-11-01-recomendacao…", "#804 → #1231"),
        ("Nova tentativa retoma só o que falhou", "retomada de mídia (#652)", "mediaResume.ts · testes do microservice"),
    ],
    "fora_escopo": "Mistura de material por conteúdo (nasce desligada até o professor aprovar as bases) e o vetor de perfil observado (só em sombra, ninguém do produto lê): risco pedagógico sem dado medido",
    "rastreabilidade_nota": "62 specs em docs/superpowers/specs/, de julho a novembro. O que ficou fora está registrado no CLAUDE.md e nas specs, com o motivo.",

    "mcp_curto": "fora do produto, só no desenvolvimento",
    "mcp_nota": "MCP e skills não fazem parte do produto: são ferramentas do desenvolvimento (Claude Code com o CLAUDE.md, o MCP do GitHub Projects e as skills do agente). As skills são roteiros de trabalho que o agente carrega conforme a tarefa: planejar, implementar, depurar, revisar e documentar. No produto, o LLM aparece em quatro papéis: gerar material, conversar (Guia do aluno e Lumi do professor), julgar a própria resposta e decidir (gemini-decision-1).",

    "testes": "<b>4.748 aprovados</b> na API (CI de 06/12) · cerca de 1.100 arquivos de teste em 6 pacotes · e2e de RLS com o papel de verdade",
    "testes_nota": "Na última execução completa da API no CI, em 06/12, foram 4.748 aprovados e 1.633 ignorados, mais o Alembic aplicado num Postgres descartável. Arquivos de teste: 492 na API, 267 no mobile, 242 no frontend, 47 no microservice, 25 no BrainHexPDF e 25 nas Edge Functions. O que é crítico (RLS, aprovação, gabarito) tem e2e contra Postgres.",
    "ci": "GitHub Actions a cada PR: lint, tipos, testes e build por serviço · <b>parado por cota</b> de 07/11 a 06/12",
    "ci_nota": "Sete jobs com filtro por caminho: docs (encoding), api (ruff, pytest, Alembic), microservice, brainhexpdf, frontend (eslint, vitest, Playwright, build) e mobile. Limite honesto: o merge não é bloqueado pelo CI, e de 07/11 a 06/12 o Actions ficou sem cota. Nesse período rodamos os mesmos comandos localmente e registramos o resultado no corpo do PR.",

    "limitacoes": [
        ("Nenhum dos últimos 300 PRs teve revisão de outra pessoa", "Revisão por par obrigatória antes do merge"),
        ("CI sem cota de 07/11 a 06/12, e o merge não depende dele", "Proteção de branch exigindo o CI verde"),
        ("Gemini e Supabase no plano gratuito: áudio limitado por dia, egress já restringiu tudo de 20/11 a 03/12", "Pool de conexões (#1169); retomada só do que falhou"),
        ("Leituras que ainda passam pela API (perfis, telemetria)", "Descer para o banco; já registrado como dívida no CLAUDE.md"),
        ("RAG indexado em 10/11, sem uso medido em sala", "Medir com turma real antes de afirmar efeito"),
    ],
    "limitacoes_nota": "As duas primeiras são de processo e estão em vermelho: o grupo não revisou PR de colega, e o CI ficou um mês sem cota. As outras são do produto: plano gratuito, dívidas da regra de fronteira registradas no CLAUDE.md e o RAG sem medição.",

    # marco, planejado, entregue, desvio, é desvio?
    "sprints": [
        ("Sprint 2 · W40", "5 frentes (A–E), DoD de 8 itens", "21% · Frente B em 0%", "Redesign no código, mas sem passar pela DoD", True),
        ("W42", "Fechar as frentes A e E", "47% · 139 PRs na semana", "Gargalo virou verificação, não implementação", True),
        ("W43", "Verificar o que já estava na main", "70,9% · A e E fechadas", "#56 e #147 prontas, esperando verificação", False),
        ("W44", "Decidir o RAG, avançar o console", "86% · RAG decidido em 24/10", "Vector Store da OpenAI; #63 encerrada; CI parado por cobrança", True),
    ],
    "sprints_fonte": "Fonte: docs/sprint/sprint-planning-2.md (triagem de 18/09) e relatórios semanais W40 a W44.",
    "sprints_nota": "A Sprint 2 dividiu o trabalho em cinco frentes, cada uma com dono, e uma Definição de Pronto de oito itens. O desvio que se repete: o código chegava à main mais rápido do que a verificação. Na W40 nada do redesign tinha passado pela DoD; na W42 o próprio relatório aponta a verificação, e não a implementação, como gargalo. Na W44 o RAG foi decidido e o CI parou por cobrança.",

    "specs_total": "<b>62 specs</b> em docs/superpowers/specs/, de 26/07 a 20/11",
    "spec_caso": (
        "Perfil e modo do aluno também reordenam os formatos (#804, 01/11)",
        "Perfil e modo são hipótese sem evidência. No teste de 25/11, o motor acertou 12 de 12 cenários e o gemini-decision-1, 9",
        "Adendo na spec: perfil e modo viram só desempate. O mesmo commit muda o motor, o app, os testes e o CLAUDE.md (#1231)",
    ),
    "spec_nota": "62 specs, todas no repositório, com critérios de aceite. O caso: a spec da recomendação (01/11, #804) deixava o perfil e o modo do aluno reordenarem o material. O catálogo de evidências trata os dois como hipótese, e num teste de 25/11 o motor determinístico acertou 12 cenários contra 9 do modelo de decisão. A spec ganhou um adendo, e o mesmo commit (6350d3c6, #1231, 16 arquivos) mudou o motor, o app, os testes e subiu a versão do catálogo.",

    "regras_codigo": '- <span class="novo">Nada de SET de sessão pela porta 6543.</span>  <span class="c"># 02/11 · #810</span>\n- <span class="novo">storage.objects não diz se o material existe.</span>  <span class="c"># 28/09 · #227</span>\n- <span class="novo">Tabela nova e policy no mesmo commit.</span>  <span class="c"># 09/10 · #327</span>',
    "agents_evolucao": "Primeiro commit em 25/08 (e1803a83). Hoje são <b>160 commits</b> e 1.805 linhas",
    "agents_erros": "Cada regra nova cita o incidente: a API em 502, as gerações marcadas como falha, a tabela que ninguém lia",
    "agents_nota": "O CLAUDE.md começou com a arquitetura e as regras de fronteira, e cresceu cada vez que algo deu errado. Três exemplos, cada um com o commit que acrescentou a regra: o SET de sessão que deixou o pooler somente leitura e a API em 502 (#810); a checagem em storage.objects que reprovou 100% das gerações novas (#227); a tabela criada sem policy, que ficou fechada para todos em silêncio (#327).",

    "loop": {
        "titulo": "a URL que não estava morta",
        "prompt": "Corrigir o material de id 3680, que aparecia como URL morta no console",
        "saida": "Conferir storage.objects antes de aceitar a geração como concluída (6f160d4d)",
        "revisao": "Medindo: 6 de 6 linhas sem objeto no Storage, mas os arquivos existiam no R2",
        "correcao": "Tirar a checagem, reparar só as linhas afetadas e corrigir o leitor do frontend (#227)",
        "diff": '<span class="c">-- merge_personalizacao_materiais_v2 (resumo do diff)</span>\n<span class="menos">- IF NOT EXISTS (SELECT 1 FROM storage.objects …) THEN</span>\n<span class="menos">-   status := \'failed\';</span>\n<span class="mais">+ -- quem sabe se o upload deu certo é quem sobe o arquivo</span>\n<span class="mais">+ -- (o material novo vai só para o R2)</span>',
        "regra": "“storage.objects não diz mais se um material existe”: nada de SELECT em storage.objects para validar, nem URL pública direta",
        "nota": "O caso mais bem documentado. Pedido: o material 3680 aparecia como URL morta. A IA diagnosticou que o arquivo não existia e acrescentou à função do banco uma checagem em storage.objects (commit 6f160d4d, 22/09). Isso reprovou 100% das gerações novas, porque desde a migração o material vai só para o R2. Percebemos medindo: 6 de 6 linhas sem objeto no Storage, mas os arquivos estavam no R2 (baixados pelo gateway, 3 a 4,5 KB cada). O diagnóstico também estava errado: quem procurava no lugar errado era o frontend. Correção no mesmo PR #227 (ff43122f), e a regra entrou no CLAUDE.md. A lição para o processo: a mudança tinha sido “testada direto contra produção”. Hoje o teste roda no banco de dev.",
    },

    "dod_pr": "#1100",
    "dod": [
        ("Spec e critérios de aceite atendidos", "Aprovação do material pelo professor; nenhum caminho de geração aprova sozinho", ""),
        ("Testes automatizados passando", "No PR, em 10/11: pytest 4.007 · frontend 2.004 · mobile 1.621, rodados localmente; e2e de RLS com 15 cenários", ""),
        ("Sem segredos nem dependências não verificadas", "Nenhum arquivo de dependência no diff, mas o checklist do template não foi marcado", "parcial"),
        ("Documentação e CLAUDE.md atualizados", "A seção de aprovação do CLAUDE.md entrou no mesmo PR", ""),
        ("CI verde", "Job changes em falha: Actions sem cota naquela semana", "parcial"),
        ("Código revisado por outra pessoa", "0 revisões. É a lacuna da nossa DoD", "nao"),
    ],
    "dod_nota": "O PR #1100 (10/11) põe a aprovação do professor entre a IA e o aluno. Três itens estão cumpridos. O de dependências está parcial: não há dependência nova no diff (nenhum package.json, requirements ou pyproject), mas o checklist do template não foi marcado no corpo do PR. O CI estava em falha por falta de cota, então os testes rodaram localmente e o resultado está no corpo do PR. O último item não foi cumprido: nenhuma outra pessoa revisou, e isso já consta nas limitações. O PR também registra o que não verificou: a tela do console no navegador. Na demonstração: abrir o PR já integrado, percorrer cada item com a evidência e mostrar a revisão e os checks.",

    "evid_commits": "1.215 commits; branches curtas por tarefa (feat/, fix/, docs/) que entram na main por PR",
    "evid_prs": "147 issues fechadas, ligadas às frentes da sprint; o board do GitHub Projects ligado ao repositório",
    "equipe_fonte": "Fonte: git log origin/main (00bc3326, 10/12), por autor, juntando os e-mails de cada pessoa. 75 commits da identidade «Domiciano» não estão atribuídos. Donos das frentes: docs/sprint/sprint-planning-2.md.",
    "equipe_nota": "A divisão foi por frente, cada uma com um dono: console do professor (JP), app e web do aluno (Rafael), modelos e RAG (Luís), e a integração, o banco e a verificação final (Geisbelly). Coordenação: triagem da sprint, relatório semanal e o CLAUDE.md como regra comum. Conflitos de merge: cada PR parte da main, e quando duas PRs pegavam o mesmo número de migration, a segunda renumerava (aconteceu 7 vezes).",

    "ia_usa": [
        "<b>No produto:</b> gerar o material por perfil, o Guia do aluno e a Lumi do professor, o juiz que confere a resposta",
        "<b>No desenvolvimento:</b> código e testes com Claude Code (958 commits com coautoria), rascunho de spec e documentação",
        "<b>Skills do agente:</b> roteiros por tarefa (planejar, implementar, depurar, revisar), em vez de um prompt solto a cada pedido",
        "<b>Na depuração:</b> investigar incidentes, sempre medindo antes de corrigir",
    ],
    "ia_nao": [
        "<b>Decidir o que o aluno vê:</b> o professor aprova tudo o que a IA gera",
        "<b>Ordenar o material:</b> motor determinístico, que no teste acertou mais que o modelo",
        "<b>Corrigir conta e gabarito:</b> mathjs e RPC no banco; o gabarito nunca entra no prompt",
        "<b>Menores de 18 anos</b> e risco no chat: nenhuma chamada sai, e o CVV vem antes do modelo",
        "<b>Navegação simples:</b> texto fixo, sem modelo nem cota",
    ],
    "ia_nota": "No produto, a IA gera e conversa; no desenvolvimento, escreve código e testes, revisada por teste e medição. As skills ficam entre o pedido e o código: cada uma é um roteiro com etapas e critérios de saída. O ambiente do Luís tem 16: planejamento (brainstorming, product-discovery, srs, plan, grill-me, architecture-design, adr), implementação (implementation, code-craft, code-smells, frontend-craft, design-principles, debugging), revisão (code-standards, pull-request) e documentação (documentation-style). Elas não estão versionadas no repositório, ao contrário do CLAUDE.md, e isso fica como limitação: quem clonar o projeto não as recebe. O que fica de fora da IA tem motivo: o que o aluno vê é decisão do professor, porque o erro custa caro; a ordem do material é determinística, porque no teste ela acertou mais; o gabarito nunca vai ao prompt, porque modelo que vê a resposta acaba dizendo; menor de idade não usa IA, e o aviso do CVV é texto fixo antes de qualquer modelo; navegação não gasta cota.",

    "verificacao": [
        "Testes automatizados antes do merge (e, sem CI, os mesmos comandos rodados localmente)",
        "Medir antes de corrigir: papel simulado na RLS, banco de dev",
        "Guardas do chat testadas com casos fixos, sem gastar cota",
        "Dependência nova revisada no PR",
    ],
    "riscos": [
        ("Diagnóstico errado validado em produção", "Checagem da IA reprovou 100% das gerações (#227)", "Medir antes; regra no CLAUDE.md; teste só no dev"),
        ("Código que vaza a resposta", "O chat podia entregar o gabarito (#1059)", "Gabarito fora do prompt; três guardas em sequência"),
        ("Dado sensível no prompt", "Preferências do aluno no Guia", "Mascarador e IA só para maiores; o bloqueio de tema sensível ainda é prompt"),
        ("Licença incompatível", "Base EdNet KT3 do modelo M2 é CC BY-NC", "Ficou como gate antes do deploy"),
        ("Inventar conteúdo", "O schema forçava “Resumo de…” sem arquivo (#1113)", "Mídia só com arquivo do professor ou link"),
    ],
    "verificacao_nota": "Cinco riscos reais, cada um com o que aconteceu e a mitigação. Não encontramos caso de dependência inventada pela IA. O primeiro é o que mais ensinou: a saída da IA parecia certa, foi aplicada em produção, e a medição mostrou o contrário. Hoje nenhum teste roda em produção. No terceiro a mitigação é incompleta: a proibição de dado sensível no Guia é instrução de prompt, não filtro, e o mascarador só tira nome, contato e documento.",
}
