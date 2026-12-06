# Revisão geral da monografia (05/12/2026)

**Texto analisado:** a versão atual do Drive, "Monografia TrailUp - atualizada 2026-11-22.docx", salva pela autora em 05/12/2026 às 12:09 UTC (4.435.041 bytes). Ela parte da rodada 9 do parecer de 02/12 com todas as alterações controladas aceitas e os marcadores "[REQUER AVAL DO ORIENTADOR]", "[NOTA PARA A AUTORA]" e "[CONFERIR]" retirados.

**Roteiro:** os 14 prompts de `artigo de tcc.docx`, já respondidos um a um em [`parecer-roteiro-de-revisao-2026-12-02.md`](parecer-roteiro-de-revisao-2026-12-02.md). Esta revisão não repete aquele parecer: ela confere se o arquivo atual está íntegro e coerente depois das nove rodadas e do aceite.

> Revisão feita com o Claude (Opus 5.5). As correções entraram no texto na rodada 10, com linha própria no Quadro 42 (Apêndice J).

## Situação em 05/12/2026: rodada 10 aplicada

A autora aprovou as correções em 05/12. Elas entraram como alterações controladas, de autoria "Claude (revisão de 05/12/2026, rodada 10)", sobre a versão do Drive de 12:09 UTC, conferida como ainda atual antes do envio. A nova versão do mesmo arquivo foi subida às 14:01 UTC (11:01 em Brasília), com 4.436.818 bytes, o mesmo tamanho do arquivo local. O script é `rodada10_1205.py` e a cópia é `versoes/monografia-2026-12-05-rodada10.docx`, os dois em `~/Documents/artigos/monografia-trailup/`. O validador de esquema passou, e toda edição está marcada. Ficaram intactos os 48 campos de quadro, os 20 de figura, as 48 tabelas e as 20 imagens. O Resumo ficou com 477 palavras. **As marcas ainda precisam ser revisadas e aceitas pela autora no Word.**

- R1, R3 a R12: aplicados como descritos abaixo.
- R3 foi reescrito sem link. O parágrafo agora diz que os artefatos estão na pasta do Projeto de UX no Drive institucional da autora (documento do projeto, Pesquisa, Protótipos e Jornada), com acesso mediante solicitação. Se a autora preferir pôr os links, eles substituem essa frase.
- R7: PR3 → PR1, PR4 → PR2, H2b → H2, nos Quadros 21 e 24 e nas seções 7.3, 7.5, 7.9 e 8.5. No Apêndice I, "PR1 e PR2" (nomes dos indicadores no código, PR nº 1046) virou "Indicadores do estudo de coorte".
- R2: o arquivo vai com `updateFields` ligado. Ao abrir no **Word**, aceitar a pergunta de atualizar os campos, ou usar F9 com tudo selecionado. Isso remonta o sumário e as listas e corrige as páginas. Aberto no Google Docs, nada se atualiza, e o Docs tira essa marca ao salvar.

## O que foi conferido e está certo

- **Alterações aceitas:** nenhuma marca pendente (0 inserções, 0 exclusões). Os únicos pontos entre colchetes que sobram são os 4 "[PLACEHOLDER]" da folha de aprovação (nome, titulação e instituição dos avaliadores).
- **Campos:** 48 `SEQ quadro`, 20 `SEQ figura`, 48 tabelas e 20 imagens, os mesmos números da rodada 9. O Google Docs não apagou campos nem tabelas desta vez.
- **Remissões:** toda "seção X.Y" do corpo aponta para uma seção que existe; todo "Quadro N" (1 a 48) e "Figura N" (1 a 20) citado existe; todos os quadros e figuras são citados no texto ao menos uma vez. As remissões antigas do Quadro 42 (seções 4.10, 5.12 e Apêndice M) seguem a numeração da data, como a fonte do quadro avisa.
- **Citações × referências:** toda citação do corpo tem referência, com o mesmo ano. As únicas referências que o corpo não cita diretamente estão citadas nos apêndices. Os autores que aparecem só no Quadro 45 não estão nas Referências, como o próprio quadro declara.
- **Fase 1 fora do TCC (rodada 9):** Resumo, Abstract, 1.3, 1.4, 1.5, 1.7, cap. 7, 8.3, cap. 9 e cap. 10 dizem a mesma coisa: a validação com especialistas é proposta para o mestrado, está estruturada no sistema e não foi aplicada. Nenhum trecho relata resultado dela.
- **Resumo:** 471 palavras, dentro do limite de 500 da NBR 6028.
- **Tipografia:** sem palavra repetida, espaço antes de pontuação, espaço duplo ou ponto duplo no corpo.
- **Fatos conferidos contra o repositório:** a inscrição dos especialistas por uma página do site (PR nº 1187), as cinco partes da 8.3 e a cópia da turma-modelo.

## Problemas encontrados

### Alta: aparecem para a banca

| # | Onde | Problema | Correção |
|---|---|---|---|
| R1 | Título do Apêndice K | O título é só " DO PROJETO DE UX". Perdeu "APÊNDICE K – ARTEFATOS" e começa com um espaço. O defeito já estava na cópia de 01/12, antes do parecer. | Escrever "APÊNDICE K – ARTEFATOS DO PROJETO DE UX". |
| R2 | Sumário, Lista de quadros e páginas | Os três campos estão desatualizados. O sumário ainda mostra "7 PROPOSTA DE AVALIAÇÃO EM SALA DE AULA", sem as seções 7.1 a 7.9 e sem a 2.11. Também traz "8.3 O protocolo como resultado", "8.4 Discussão", "Objetivo da base de evidências", "Identidade visual e acessibilidade" e os Apêndices K, L e M antigos. A Lista de quadros para no Quadro 44. | No Word: selecionar tudo e atualizar os campos (F9 → "Atualizar o índice inteiro"). Fazer isso depois do R1. |
| R3 | Apêndice K, 1º parágrafo | O texto ainda é uma instrução: os artefatos "devem ser anexados ou vinculados na versão institucional". Nenhum é anexado nem tem link. | Pôr o link de cada artefato (Drive ou Figma), ou reescrever o parágrafo dizendo onde eles estão guardados e como pedir acesso. |
| R4 | Resumo e Abstract | "Seis regras da literatura alimentam um motor…" / "Six rules drawn from the literature…". A 6.1 (rodada 6) corrigiu isso: das seis regras, cinco se apoiam na literatura, e uma (`desempenho_do_aluno`) se apoia no resultado do próprio aluno. | "Um catálogo de seis regras, cinco delas da literatura, alimenta um motor…" / "A catalogue of six rules, five of them drawn from the literature, feeds…". |

### Média: contradição interna

| # | Onde | Problema | Correção |
|---|---|---|---|
| R5 | 7.2, 2º parágrafo | "A turma não tem alunos, e nenhum aluno fictício é criado". A 8.3 a) diz que o avaliador recebe "um aluno de teste já cadastrado e matriculado", e o próprio 7.2 cita esse aluno. A turma tem um aluno: o de teste. | "A turma tem só o aluno de teste do avaliador, e nenhum aluno fictício é criado…". |
| R6 | 1.6, 2º parágrafo | A terceira contribuição é "uma avaliação em sala definida antes da coleta e pronta para aplicar". Isso não é verdade ainda: a 1.3 (QP4), a 7.6 (Quadro 29) e a 8.4 dizem que o grupo e a retenção por aluno são pré-requisitos ainda não implementados. | "…definida antes da coleta, com a base implementada no banco e os pré-requisitos que faltam listados (Quadro 29)". |
| R7 | Quadro 21 e Apêndice I | Os códigos das perguntas do estudo têm buracos: há PR3 e PR4 sem PR1 e PR2, e H2b sem H2a. No Apêndice I, a linha do PR nº 1046 fala em "PR1 e PR2 recortados pela plataforma", códigos que o Quadro 21 não tem mais. | Renumerar o Quadro 21 (PR3 → PR1, PR4 → PR2, H2b → H2) e acompanhar nas outras ocorrências (PR3 aparece 4 vezes, PR4 2 e H2b 3, inclusive na 8.5 e na 7.9). No Apêndice I, dizer a que indicadores atuais o PR1 e o PR2 antigos correspondem, ou trocar por "indicadores do estudo". |

### Baixa

| # | Onde | Problema | Correção |
|---|---|---|---|
| R8 | Referências | A ordem alfabética está errada num ponto: GOOGLE (2026a, 2026b) vem antes de GODDARD. "GOD" vem antes de "GOO". | Pôr GODDARD antes das duas entradas da GOOGLE. |
| R9 | 1.7, 1º parágrafo | Repetição: "as duas fases são propostas para o mestrado (capítulo 7). O estudo em sala, fase 2 proposta para o mestrado (capítulo 7), …". No 2º parágrafo, "Este trabalho também não mede efeito sobre a aprendizagem" repete o 1º. | "…as duas fases são propostas para o mestrado (capítulo 7). A fase 2 sorteia os alunos…". Tirar a frase repetida do 2º parágrafo. |
| R10 | Agradecimentos | "Aos estudantes que responderam à pesquisa de validação". Depois da rodada 9, "validação" no texto é a fase 1 com especialistas, que não aconteceu. O agradecimento é à pesquisa de mercado de 2025 (seção 4.3). | "…que responderam à pesquisa de mercado de 2025…". |
| R11 | Apêndice J, último parágrafo | O texto diz que as citações produzidas com auxílio da ferramenta "foram verificadas pela autora contra as fontes primárias". Parasuraman e Manzey (2010), na 2.11, foram lidos só pelo resumo, como registra a rodada 5, e o texto não avisa isso. | Na 2.11, dizer que a obra foi consultada pelo resumo, ou ler o texto completo antes do depósito. |
| R12 | 7.3, Apêndice I e uma referência | Há aspas retas ("…") em três lugares, no meio de um texto que usa aspas curvas. | Trocar por “…”. |

## O que continua aberto e não é desta revisão

- **Folha de aprovação:** os 4 placeholders da banca.
- **Esperando o orientador:** a reestruturação de 01/12, a redução dos objetivos específicos (1.5 ainda tem 11, quatro deles com cara de requisito), a 1.8 "Organização do trabalho", a citação dos Apêndices B e C no texto (o C não é citado nenhuma vez), e o que falta do M8 (o M2 é descrito três vezes).
- **Esperando a autora:** publicar o repositório com tag ou DOI (A6).
