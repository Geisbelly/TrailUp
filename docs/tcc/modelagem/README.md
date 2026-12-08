# Modelagem do sistema TrailUp

Modelagem completa do sistema para a monografia, em 75 diagramas, com 78 casos de uso especificados, 203 tabelas por domínio e 22 fluxos (P0 a P21). Substitui o capítulo [`04-modelagem-do-sistema.md`](../04-modelagem-do-sistema.md), que é de abril de 2026.

**Procedência** (06/12/2026):

- **Código:** lido na `main` do Lab, commit `55d55fa4`.
- **Banco:** consultado em produção (`liatqwotsiphjmnjenwu`, produção desde 21/11/2026), só leitura. Conferi:
  - chaves estrangeiras (`pg_constraint`);
  - restrições `CHECK` de status;
  - enums;
  - rotinas `pg_cron`;
  - contagens por status;
  - corpo das funções que definem as transições de estado.
- **Correções:** onde o código e o banco divergiam do que os documentos anteriores diziam, valeu o código e o banco. As correções feitas aparecem ao fim desta página.

| Capítulo | Diagramas | Para a monografia |
|---|---|---|
| [1. Arquitetura](./01-arquitetura.md) | contexto (C4-1), contêineres (C4-2), regra de fronteira, implantação, camadas da API, rotinas do banco | arquitetura e implantação |
| [2. Casos de uso](./02-casos-de-uso.md) | aluno, professor, dona, visitante e sistema; especificação de todos, exceções e rastreabilidade | requisitos e casos de uso |
| [3. Pipeline de ponta a ponta](./03-pipeline-ponta-a-ponta.md) | visão do ciclo + fluxos P0–P21 em diagramas de sequência | funcionamento do sistema |
| [4. IA: grafo e análise](./04-ia-grafo-e-analise.md) | grafo LangGraph (16 nós), regras de roteamento, pipeline de 6 estágios, escolha do provedor, todas as chamadas ao modelo | modelo adaptativo |
| [5. Dados](./05-dados.md) | ER por domínio, incluindo economia, arena, social e estudo; apêndice com todas as tabelas | modelo de dados |
| [6. Estados](./06-estados.md) | jobs, alvos, material, progresso, eventos, notificações, intervenções, gamificação, RAG, diagnóstico, economia, convites, consentimento, monitor, visibilidade do tópico, desafio automático | comportamento |
| [7. Classes](./07-classes.md) | Strategy do pipeline, serviços de LLM, camadas do backend, provedor do app, workers, microservice | projeto orientado a objetos |

## Imagens

`img/` traz cada diagrama em SVG, com fundo branco, pronto para inserir no Word ou no LaTeX. O nome do arquivo é `<capítulo>-<ordem no capítulo>.svg`: `03-02.svg` é o segundo diagrama do capítulo 3.

As imagens são numeradas pela ordem no capítulo, então inserir um diagrama desloca os seguintes. Ao citar uma figura na monografia, confira o número.

Para regerar depois de editar um `.md`, a partir da raiz do repositório:

```bash
python3 docs/tcc/modelagem/exportar_diagramas.py
```

O script extrai os blocos `mermaid` dos capítulos e chama `npx @mermaid-js/mermaid-cli`. Se algum diagrama não compilar, ele para e mostra o erro, então também serve de validação. Dois cuidados ao editar:

- em diagrama de sequência, `;` dentro de mensagem quebra a linha;
- nota de diagrama de estado não aceita aspas.
- diagrama largo fica ilegível: o site não encolhe o SVG abaixo de 85% (o resto rola para o lado), e a monografia o põe em 16 cm. Prefira `flowchart TB`, rótulos curtos quebrados com `<br/>`, `direction LR` nos `erDiagram` em estrela e `layout: elk` quando há subgrafos ligados entre si. Em 06/12/2026 os diagramas das Figuras 1, 2, 4, 7, 8, 9, 19 e 20 da monografia foram refeitos assim, e o que saiu do desenho ficou em lista logo abaixo dele.

As figuras-diagrama da monografia (Figuras 1, 2, 4, 6, 7, 8, 11 e 12, numeração de 07/12/2026) são desenhos no estilo dos slides da defesa, em `figuras/`: cards facetados, ícone em hexágono, ligações em ângulo reto e rótulos em pílula. Cada `figNN.html` repete o conteúdo do bloco `mermaid` correspondente (01-01, 01-02, 03-03, 04-01, 04-04, 03-06, 05-03 e 06-01). **Mudou o bloco, mude a figura**: o desenho não é gerado do Mermaid. As cores seguem a apresentação: azul é aluno, verde é professor, lilás é IA, dourado é banco, coral é falha ou limite, e cinza é serviço externo. `kit.js` e `kit.css` são as peças (nó, grupo, rota, rótulo e, nas sequências, atores, mensagens, notas e quadros `loop`/`alt`). As fontes Inter e Space Grotesk (licença OFL) estão em `figuras/fontes/`.

```bash
node docs/tcc/modelagem/figuras/foto.cjs          # todas, em figuras/png/
node docs/tcc/modelagem/figuras/foto.cjs fig04    # só uma
```

Na troca dentro do `.docx`, a largura vai até 16 cm e a altura nunca passa da que a figura ocupava, para a monografia não crescer. Abaixo de uns 19 px no desenho (1000 px de largura), o texto fica menor que 7 pt na página.

Para conferir se o apêndice de dados cobre todas as tabelas do banco (só lê, e a URL vem de `DATABASE_URL`):

```bash
python docs/tcc/modelagem/conferir_tabelas.py
```

## O que estes diagramas não afirmam

- O pipeline de análise tem **nomes** de algoritmos de ML, mas os estágios são regras. As exceções são a emoção por imagem e o M2. O diagrama 4.2 e o 7.1 marcam o que é regra.
- O RAG está **implementado e indexado**: as 12 regras derivadas entraram no Vector Store em 10/11/2026, e a recuperação foi medida. Ele **não foi usado em sala**, e a qualidade das respostas não foi medida. Até 06/12/2026 ele aparecia tracejado e "não indexado" no diagrama de contexto (1.1).
- `agente_emocao` usa `LocalVisionEmotionAdapter` somente com `EMOTION_MODEL_PROVIDER=local_vision`; sem frame, modelo configurado ou resultado visual, informa emoção indisponível. Eventos e telemetria não são proxies de emoção.
- As transições de missão, desafio de guilda e relação social (6.8) seguem os rótulos dos `CHECK`. Elas não foram auditadas função por função.
- `missao_aluno.status = 'expirada'` existe no `CHECK`, e nenhuma função grava esse valor.
- Vários fluxos estão prontos e quase sem uso real: em 06/12/2026 o banco de produção tinha 3 diagnósticos, 2 fundos e zero desafios de arena, partidas de Elo e coortes. Os diagramas descrevem o comportamento implementado, não uso medido.

## Correções em relação aos documentos anteriores

| Antes | Medido agora |
|---|---|
| `conteudo_personalizado.status` = `falha` | produção grava `failed`; `falha` é legado |
| Supabase `xrebtkmdewolzmpsdwgh` como produção (1.4) | produção é `liatqwotsiphjmnjenwu` desde 21/11/2026; o anterior virou o banco de testes |
| emoção estimada por regra quando não há frame (4.2) | sem frame, a emoção fica indisponível (`UnavailableEmotionAnalyzer`) |
| sem modelo, "o Guardião não responde" (4.4) | o RAG fora do ar cai no Gemini, e sem resposta válida sai a reserva presa ao tópico |
| escopos da telemetria: `topic`, `content`, `material` | também `activity` (11 linhas) |
| job termina `failed` "se falhou" | `failed` só quando **todo** alvo processado falhou; com alvo pendente ou falha parcial, `partial` |
| sugestão de material lida no Supabase | a do tópico vem da API (`GET /personalizar/sugestao/{aluno}/{tópico}`), e só a da turma vem do Supabase |
| 171 tabelas, 16 rotinas `pg_cron`, 6 workers | 203 tabelas, 24 rotinas, 8 workers (06/12/2026) |
| fila `retencao_externa` | a tabela é `retencao_fila_externa`; `retencao_externa_loop` é o worker |
| `missao_aluno`: `pendente` → `em_andamento` → `concluida` para toda missão | só a missão de guilda passa por `pendente` e `em_andamento`; a individual nasce `concluida` |
| relação social termina em `declined` ou `blocked` | `declined` volta a `pending` com novo convite; desfazer amizade e desbloquear levam a `declined` |
| supervisor do grafo "decide por LLM" | decide por regra. O modelo só é consultado quando há mais de um candidato, e mesmo assim é filtrado contra a regra. No fluxo de personalização, o modelo nunca é consultado |
