# Plano da rodada 12: impacto no documento inteiro (05/12/2026)

Aplica o que você aprovou na `proposta-pontos-do-orientador-2026-12-05.md`: os 7 itens, com a estrutura
recomendada no item 1 e as chamadas aos Apêndices A, B, C e F. **Nada foi aplicado ainda.**

## 0. Base

A rodada parte da versão do Drive de **06/12, 02:17 UTC (23:17 em Brasília)**, e não do arquivo local da
rodada 11. Comparei as duas versões:

- você aceitou todas as alterações: não há mais marca de revisão nem comentário;
- a única mudança de texto foi tirar as 8 linhas vazias do Quadro 35, no Apêndice B. Por isso os parágrafos
  dos apêndices seguintes estão 32 posições antes dos da rodada 11;
- os 50 campos SEQ dos quadros e os 3 campos de sumário e de listas estão inteiros.

O **sumário já está desatualizado** nessa versão: mostra "7 Proposta de avaliação em sala de aula" e
"Apêndice K – Nota de fechamento metodológico". Ele se atualiza no Word (F9), como em toda rodada.

Os números "§" abaixo são a posição do parágrafo nessa versão.

## 1. Nova estrutura

| Hoje | Depois |
|---|---|
| 7 Proposta de continuação para o mestrado… (7.1 a 7.9; Quadros 21 a 31) | **8.2** Proposta de continuação para o mestrado (**8.2.1 a 8.2.9**; Quadros **22 a 32**) |
| 8 Resultados e discussão (8.1 a 8.5; Quadro 32) | **7** Resultados e discussão (**7.1 a 7.5**; Quadro **21**) |
| 9 Limitações e trabalhos futuros | **8** Limitações e trabalhos futuros |
| abertura e lista a) a v) do cap. 9 | **8.1 Limitações** (título novo) |
| os dois parágrafos finais do cap. 9 (§1658 e §1659) | **8.3 Outros trabalhos futuros** (título novo) |
| 10 Conclusão | **9** Conclusão |
| (não existe) | **1.8 Organização do trabalho**, no fim do cap. 1 |

### Como o bloco é movido

1. **O que é movido.** Os parágrafos de §1118 a §1565 (cerca de 450 parágrafos, com os 11 quadros e as
   legendas) saem de depois do cap. 6 e entram entre a lista de limitações (§1657) e §1658.
2. **Como aparece no Word.** A movimentação vai como **"movido"** (`moveFrom`/`moveTo`), e não como
   apagar e inserir, para você ver numa marca só. O `lib.py` ainda não faz isso.
   - Escrevo a função e testo numa cópia: abro no Word, confiro se a marca aparece e se aceitar ou
     rejeitar a movimentação deixa o documento inteiro.
   - Se o Word não mostrar a marca, volto ao par apagar e inserir. O texto final é o mesmo.
3. **Os títulos mudam de nível.**
   - O título do cap. 7 passa de Título 1 a **Título 2**: "8.2 Proposta de continuação para o mestrado:
     validação com especialistas e estudo em sala".
   - As seções 7.1 a 7.9 passam de Título 2 a **Título 3** (8.2.1 a 8.2.9). O sumário já lê o nível 3.
   - A 7.8 "Limitações" passa a **"8.2.8 Limitações do estudo proposto"**. Sem isso, o cap. 8 teria duas
     seções chamadas "Limitações".
4. **Quebra de página.** Os títulos de capítulo começam página nova. O título que vira nível 2 deixa de
   começar página nova, e o "7 Resultados" (hoje 8) continua começando. Confiro no PDF.
5. **Os números digitados nos títulos** mudam no texto, porque os títulos não usam numeração automática.

## 2. Números que mudam no texto (medido)

### O que se atualiza sozinho

- **Legendas dos quadros.** As 12 legendas dos Quadros 21 a 32 são campo SEQ e se renumeram ao atualizar
  os campos. O 32 sai do cap. 8 e vira 21, porque agora vem antes; os 21 a 31 viram 22 a 32. Os quadros 1 a
  20 e 33 a 50 não mudam.
- **Sumário e listas de quadros e figuras.** Atualizo no Word com F9.

### O que precisa de troca no texto: cerca de 123 menções em 87 parágrafos

A tabela completa, parágrafo a parágrafo, está no fim deste arquivo. Por tipo:

| Troca | Menções |
|---|---|
| "capítulo 7" → "seção 8.2" | 16 |
| "seção 8.x" → "seção 7.x" (inclui listas e as três sem a palavra "seção" no §1567) | 39 |
| "seção 7.x" → "seção 8.2.x" (inclui "seções 7.1 a 7.7" → "8.2.1 a 8.2.7") | 33 |
| "capítulo 8" → "capítulo 7" (§1121, que sai; ver a seção 3) | 1 |
| "capítulo 9, item h" → "seção 8.1, item h" (§596 e §1627) | 2 |
| "Quadro 21 a 31" → um a mais; "Quadro 32" → "Quadro 21" | 41 |
| Apêndice A, célula do Quadro 33 (§1801): "7.2 e 8.3" → "8.2.2 e 7.3" | 1 |

O que **fica de fora da troca**:

- **A lista de referências.** Lá, "capítulo" é capítulo de livro.
- **O Quadro 42 (Apêndice J), com cerca de 100 menções.** Ele é o registro do uso de IA: cada linha diz que
  seções aquele uso alterou **na numeração da época**. As linhas antigas já citam números que mudaram, como
  "4.9 (nova)". Reescrever 100 números falsearia o registro. **Proposta:** não mexer nas linhas antigas e
  acrescentar uma linha para a rodada 12. Abaixo do quadro entra a frase "As seções citadas seguem a
  numeração do documento na data de cada uso".

### Como confiro

O script troca por uma tabela fixa (número velho → novo) e só no contexto "capítulo / seção / seções /
Quadro / Quadros". Depois, refaço a varredura no texto aceito e exijo três coisas:

- nenhuma menção a "seção 8.2.x" sem título 8.2.x correspondente;
- nenhum "Quadro N" sem legenda N;
- nenhum "capítulo 10".

## 3. Textos que mudam de sentido (além do número)

| § | Hoje | Depois |
|---|---|---|
| 1119 | "Este capítulo descreve a avaliação…" | "Esta seção descreve…"; "(seção 7.2)" → "(seção 8.2.2)" |
| 1120 | "…as funções e os gatilhos do protocolo do estudo em sala (seção 8.4)…" | só a troca de número; a frase continua certa |
| 1121 | "Os resultados que já existem estão no capítulo 8, e os achados exploratórios de 2025, na seção 4.3." | "Os resultados que já existem estão no capítulo 7, e os achados exploratórios de 2025, na seção 4.3." (fica, porque o leitor pode chegar aqui pelo sumário) |
| 1209 | "O desenho deste capítulo exige grupo…" | "O desenho desta seção exige grupo…" |
| 1567 | "…preparação do sistema para a pesquisa proposta no capítulo 7…" | "…proposta como trabalho futuro (seção 8.2)…" |
| 1635 | "As limitações deste trabalho precisam ser declaradas junto com qualquer resultado:" | ganha o título 8.1 acima, e "(Apêndice H)" antes dos dois-pontos |
| 1658 | "A principal continuidade científica do projeto é a proposta do capítulo 7…" | ganha o título 8.3 acima; "…é a proposta da seção 8.2…" |
| 263 | "(capítulo 7 e seção 8.4)" | "(seções 8.2 e 7.4)" |
| 265 | "…estão implementadas no próprio sistema (capítulo 7)." | "…(seções 7.3 e 7.4); o desenho das duas está na seção 8.2." |
| 285 | "…as duas fases são propostas para o mestrado (capítulo 7)." | "…propostas para o mestrado como trabalho futuro (seção 8.2)." |
| 443 | Quadro 2, TrailUp: "Protocolo definido antes da coleta (capítulo 7)" | "Protocolo definido antes da coleta, proposto (seção 8.2)" |
| 450, 451, 469, 496 | "proposto no capítulo 7", "(capítulo 7)" | "proposto como trabalho futuro (seção 8.2)" |
| 1612, 1622 | "(capítulo 7)", "descrito no capítulo 7", "o desenho do capítulo 7" | "(seção 8.2)", "descrito na seção 8.2", "o desenho da seção 8.2" |
| 1665 | "…hipótese do estudo proposto no capítulo 7." | "…proposto na seção 8.2." |
| Resumo (81) | "A avaliação fica estruturada como proposta de continuação em nível de mestrado…" | "A avaliação fica como trabalho futuro, estruturada como proposta de continuação em nível de mestrado…" |
| Abstract (84) | "The evaluation is structured as a proposal for a master's research project…" | "The evaluation is left as future work, structured as a proposal for a master's research project…" |
| Apêndice M, Quadro 49 | RF11 "UC41; capítulo 7", RF12 "Seção 7.2" | "UC41; seção 8.2", "Seção 8.2.2" |
| Apêndice G, título | "Roteiro do piloto em sala" | não muda; o texto cita "(seção 7.3)" → "(seção 8.2.3)" e "Quadro 29" → "Quadro 30" |

## 4. Os itens 2 a 7 com a numeração final

Os textos são os da proposta aprovada. Aqui só entra o que muda por causa da nova numeração e o que cada
item toca no resto do documento.

| Item | Onde entra | Ajuste pela numeração | Toca também |
|---|---|---|---|
| 1.8 Organização do trabalho | depois do §287 (fim da 1.7) | já escrito com a numeração nova | sumário (F9) |
| Objetivo geral | §267 | "proposta como trabalho futuro" | Resumo e Abstract: conferido, não citam os objetivos |
| Objetivos a) a e) e a frase do Apêndice M | §269 a §279 (11 parágrafos viram 5 e uma frase) | — | 4.2 (§469) continua certo; nenhum outro trecho cita objetivo pelo número; a lista no Word precisa de alíneas, e confiro a numeração |
| Lacuna | §447 (substitui); uma frase nova no §256 | "(seção 8.2)" | §443, linha do TrailUp (seção 3 acima) |
| Contribuições | §282 (da frase "Essa contribuição tem três partes" ao fim); §1662 a §1665 | "Quadro 29" → "Quadro 30" | o §1663 ainda cita "(seção 8.5)", que vira "(seção 7.5)" |
| Apêndice H | título, §2000, linhas dos Quadros 39 e 40 | — | chamadas no §286 (1.7) e no §1635 (8.1) |
| Apêndice K | chamada no §472 (4.3) | — | — |
| Apêndice A | chamada no §469 (4.2), "…nos requisitos do Apêndice M e na matriz de rastreabilidade do Apêndice A" | — | — |
| Apêndice B | chamada no §870 (jornada do aluno: cadastro) | — | — |
| Apêndice C | chamada no §731 (memória do grafo e intervenção) | — | — |
| Apêndice F | chamada no §1110 (cap. 6, recuperação medida) | — | — |
| Custo | §1628 (substitui) | "seção 4.4" | o §597 (cap. 5) diz "(seção 8.5)" → "(seção 7.5)", e o número dele ("15% numa turma e 44% em dez turmas") continua certo, porque sai da mesma conta (507 contra 599; 1.158 contra 2.073); o §499 (4.4) diz "A projeção de custo da seção 8.5" → "da seção 7.5" |
| 2.1 e 2.2 | §290 a §294 | "(seção 8.2)" | 8 referências novas, em ordem alfabética; TRAILUP, 2026a continua citado em outros lugares |

### Conferências que faço na aplicação

- **15% e 44% (§597).** Recalculo:
  - 1 − 507/599 = 15,4%;
  - 1 − 1.158/2.073 = 44,1%.
- **Chamadas aos Apêndices A, B, C e F.** Confirmo que cada parágrafo escolhido fala mesmo do assunto do
  apêndice.
- **Shute e Zapata-Rivera.** Confiro a cidade na folha de rosto do PDF. Se não estiver lá, fica [S. l.].
- **Páginas de Pelánek.** Decido entre citar sem página ou indicar que as páginas são do preprint.

## 5. Riscos e decisões

1. **Movimentação de 450 parágrafos.** É o maior risco técnico da rodada. Por isso:
   - testo a função numa cópia antes da rodada;
   - faço a movimentação por último, depois de todas as trocas de texto;
   - confiro se a contagem de parágrafos, quadros e campos SEQ é a mesma antes e depois.
2. **Quadro 42.** Fica com a numeração histórica, e uma nota avisa disso (seção 2). Se preferir renumerar,
   são cerca de 100 trocas a mais, e o registro deixa de dizer o que foi feito em cada data.
3. **Remissões dentro do bloco movido.** Elas também mudam: "seção 7.5" dentro do próprio bloco vira
   "seção 8.2.5". A tabela de troca vale para o documento inteiro.
4. **Ordem do script.**
   1. Trocas de texto e de número.
   2. Textos novos (itens 2 a 7).
   3. Títulos novos (1.8, 8.1, 8.3).
   4. Mudança de nível dos títulos.
   5. Movimentação.
   6. Validação.
5. **Validação.**
   - Refaço a varredura de remissões no texto aceito.
   - Confiro SEQ quadro 50, SEQ figura 20, 50 tabelas e 20 desenhos.
   - Confiro se o docx abre no Word e se `updateFields` está ligado.
   - Gero o PDF e confiro a quebra de página e o sumário.
6. **Envio.** O arquivo vai como nova versão do mesmo arquivo no Drive, pelo caminho de sempre: o envio
   pelo Chrome com "Gerenciar versões".

## 6. Tabela completa das trocas de número

Não entram aqui as 12 legendas, que são campo SEQ, nem o Quadro 42. "Onde" é o capítulo ou o apêndice na
numeração de hoje.

| § | Onde | Troca |
|---|---|---|
| 251 | cap1 | seção 8.2 → seção 7.2 |
| 260 | cap1 | seção 8.1 → seção 7.1 |
| 261 | cap1 | seção 8.2 → seção 7.2 |
| 262 | cap1 | seções 7.2 e 8.3 → seções 8.2.2 e 7.3 |
| 263 | cap1 | capítulo 7 → seção 8.2; seção 8.4 → seção 7.4; «(capítulo 7 e seção 8.4)» → «(seções 8.2 e 7.4)» |
| 264 | cap1 | seção 8.1 → seção 7.1 |
| 265 | cap1 | capítulo 7 → seção 8.2 |
| 282 | cap1 | Quadro 29 → Quadro 30 |
| 285 | cap1 | capítulo 7 → seção 8.2 |
| 304 | cap2 | seção 8.1 → seção 7.1 |
| 316 | cap2 | capítulo 7 → seção 8.2 |
| 357 | cap2 | seção 8.5 → seção 7.5 |
| 370 | cap3 | seção 8.1 → seção 7.1 |
| 443 | cap3 | capítulo 7 → seção 8.2 |
| 450 | cap4 | seção 7.2 → seção 8.2.2; capítulo 7 → seção 8.2 |
| 451 | cap4 | seção 8.2 → seção 7.2; seção 8.1 → seção 7.1; capítulo 7 → seção 8.2; seção 7.2 → seção 8.2.2; seção 8.3 → seção 7.3 |
| 452 | cap4 | seção 7.3 → seção 8.2.3; seção 7.9 → seção 8.2.9 |
| 466 | cap4 | seção 7.2 → seção 8.2.2 |
| 467 | cap4 | seção 7.3 → seção 8.2.3 |
| 468 | cap4 | seção 7.3 → seção 8.2.3 |
| 469 | cap4 | seções 5.1 e 8.3 → seções 5.1 e 7.3; seções 4.7, 8.1 e 8.2 → seções 4.7, 7.1 e 7.2; capítulo 7 → seção 8.2 |
| 496 | cap4 | capítulo 7 → seção 8.2 |
| 499 | cap4 | seção 8.2 → seção 7.2; seção 8.5 → seção 7.5 |
| 514 | cap4 | seção 8.1 → seção 7.1 |
| 515 | cap4 | seção 8.1 → seção 7.1; seção 7.3 → seção 8.2.3 |
| 519 | cap4 | seção 7.9 → seção 8.2.9 |
| 521 | cap4 | seção 8.2 → seção 7.2 |
| 522 | cap4 | seção 8.2 → seção 7.2 |
| 596 | cap5 | «(capítulo 9, item h)» → «(seção 8.1, item h)» |
| 597 | cap5 | seção 8.5 → seção 7.5 |
| 731 | cap5 | seção 7.3 → seção 8.2.3 |
| 927 | cap5 | Quadro 32 → Quadro 21 |
| 1110 | cap6 | seção 8.1 → seção 7.1; seção 7.3 → seção 8.2.3 |
| 1117 | cap6 | seção 7.3 → seção 8.2.3 |
| 1119 | cap7 | seção 7.2 → seção 8.2.2 |
| 1120 | cap7 | seções 7.1 a 7.7 → seções 8.2.1 a 8.2.7; seção 8.3 → seção 7.3; seção 8.4 → seção 7.4; Quadro 29 → Quadro 30; seção 7.9 → seção 8.2.9 |
| 1121 | cap7 | capítulo 8 → capítulo 7 |
| 1123 | cap7 | seção 7.5 → seção 8.2.5 |
| 1128 | cap7 | seção 7.3 → seção 8.2.3 |
| 1132 | cap7 | seção 7.5 → seção 8.2.5; Quadro 21 → Quadro 22 |
| 1138 | cap7 | Quadro 25 → Quadro 26 |
| 1168 | cap7 | Quadro 23 → Quadro 24; seção 7.5 → seção 8.2.5 |
| 1171 | cap7 | seção 8.3 → seção 7.3 |
| 1180 | cap7 | Quadro 22 → Quadro 23 |
| 1199 | cap7 | seção 7.4 → seção 8.2.4 |
| 1204 | cap7 | seção 7.5 → seção 8.2.5 |
| 1209 | cap7 | seção 7.6 → seção 8.2.6 |
| 1213 | cap7 | seção 7.2 → seção 8.2.2 |
| 1216 | cap7 | Quadro 23 → Quadro 24 |
| 1223 | cap7 | Quadro 25 → Quadro 26 |
| 1247 | cap7 | Quadro 21 → Quadro 22; Quadro 24 → Quadro 25 |
| 1254 | cap7 | Quadro 25 → Quadro 26 |
| 1280 | cap7 | Quadro 25 → Quadro 26 |
| 1327 | cap7 | Quadro 26 → Quadro 27 |
| 1353 | cap7 | Quadros 27 e 28 → Quadros 28 e 29 |
| 1425 | cap7 | Quadro 29 → Quadro 30 |
| 1465 | cap7 | Quadro 30 → Quadro 31 |
| 1499 | cap7 | Quadro 31 → Quadro 32 |
| 1557 | cap7 | seções 6.7 e 8.1 → seções 6.7 e 7.1; Quadro 29 → Quadro 30 |
| 1567 | cap8 | capítulo 7 → seção 8.2; seção 8.1 → seção 7.1; seção 7.7 → seção 8.2.7; também «na 8.2… na 8.3… na 8.4» → «na 7.2… na 7.3… na 7.4» |
| 1571 | cap8 | Quadro 32 → Quadro 21 |
| 1572 | cap8 | Quadro 32 → Quadro 21 |
| 1612 | cap8 | capítulo 7 → seção 8.2 |
| 1622 | cap8 | capítulo 7 → seção 8.2; capítulo 7 → seção 8.2; seção 7.6 → seção 8.2.6 |
| 1626 | cap8 | seção 8.1 → seção 7.1; seção 8.1 → seção 7.1; seção 7.1 → seção 8.2.1; seção 7.4 → seção 8.2.4 |
| 1627 | cap8 | «(capítulo 9, item h)» → «(seção 8.1, item h)» |
| 1629 | cap8 | seção 7.1 → seção 8.2.1 |
| 1630 | cap8 | Quadro 32 → Quadro 21 |
| 1633 | cap8 | Quadro 32 → Quadro 21 |
| 1648 | cap9 | seção 8.2 → seção 7.2 |
| 1649 | cap9 | seção 8.1 → seção 7.1 |
| 1650 | cap9 | seção 8.4 → seção 7.4 |
| 1651 | cap9 | seção 7.2 → seção 8.2.2 |
| 1652 | cap9 | seção 7.5 → seção 8.2.5 |
| 1657 | cap9 | seção 8.2 → seção 7.2 |
| 1658 | cap9 | capítulo 7 → seção 8.2 |
| 1662 | cap10 | seção 8.1 → seção 7.1 |
| 1663 | cap10 | seção 8.5 → seção 7.5; seção 8.2 → seção 7.2 |
| 1664 | cap10 | seção 8.3 → seção 7.3 |
| 1665 | cap10 | Quadro 29 → Quadro 30; capítulo 7 → seção 8.2 |
| 1946 | apE | Quadro 25 → Quadro 26 |
| 1981 | apF | seção 8.1 → seção 7.1 |
| 1990 | apG | Quadro 29 → Quadro 30 |
| 1998 | apG | seção 7.3 → seção 8.2.3; Quadro 29 → Quadro 30 |
| 3046 | apM | seção 8.2 → seção 7.2; seção 8.2 → seção 7.2 |
| 3094 | apM | capítulo 7 → seção 8.2 |
| 3098 | apM | Seção 7.2 → Seção 8.2.2 |
| 1801 | apA (Quadro 33) | «7.2 e 8.3» → «8.2.2 e 7.3» |
