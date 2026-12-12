# Jogos do Social em etapas (arena, desafio da guilda, criar e convidar na guilda)

Data: 12/12/2026. Aprovado pela autora no mesmo dia ("pode aplicar"). Entra no PR #1261
(`feat/arena-tela-dedicada`), que já trouxe a arena em tela própria.

## Por quê

A montagem das partidas e dos desafios do Social juntava escolhas diferentes numa tela só (modo,
sorteio, vagas e a turma inteira numa grade; no desafio da guilda, cinco eixos, o parceiro e uma
fileira de botões num painel dentro do chat). Em turma grande o aluno se perdia e não achava o
colega. A autora pediu: **uma decisão por página**, em etapas, e **busca** onde se escolhe gente
ou guilda. Nada misturado numa tela.

## Metas

- Uma peça só de passo a passo, usada pelos quatro fluxos: topo com "Etapa n de N" e a seta que
  volta uma etapa (na primeira, sai), conteúdo da etapa e "Continuar" fixo no rodapé.
- Uma lista com busca para pessoas e guildas: busca sem acento e sem diferença de maiúscula,
  online primeiro, amigos marcados.
- **Arena**, 5 etapas no 2x2 (4 no duelo e na guilda): formato, modo, sua dupla (só 2x2),
  adversários (ou guilda rival) e confirmação com o confronto montado e "Começar". A Partida
  rápida fica na etapa de adversários e sorteia só as vagas vazias. Na confirmação, tocar numa
  vaga leva à etapa dela.
- **Desafio da guilda** sai do painel do chat e vira a rota `/guilda/desafio`: quem joga,
  pontuação, dificuldade, consequência, parceiro (só Dupla) e confirmação. "Evento" só aparece com
  evento aberto na turma. Erro aparece na tela (antes ia só para o console). Os nomes seguem a
  arena onde o sentido é o mesmo.
- **Guilda**: "Criar guilda" e "Editar" viram a rota `/guilda/editar` (nome e descrição; ícone e
  logo; composição, com o perfil escolhido entre os 7 em vez de digitado; confirmação). "Convidar
  colegas" vira a rota `/guilda/convidar`, com busca e escolha de várias pessoas de uma vez.

## Fora do escopo

- Banco e API: nenhuma migration, nenhuma RPC nova. As RPCs continuam as mesmas
  (`arena_desafio_criar`, `guilda_desafio_criar`, `guilda_criar`, `guilda_atualizar_config`,
  `guilda_convidar`).
- Os achados abertos do teste dos jogos (`docs/testes-manuais/2026-12-12-jogos/README.md`, branch
  `test/jogos-prints`): ficam para depois desta etapa.
- Duelo no evento, missões e convite de amizade: já são curtos ou já têm busca.

## Decisões tomadas no caminho (calls do construtor)

- **Sem etapa de tópico no desafio da guilda.** O desenho aprovado tinha "tópico com busca", mas
  `guilda_desafio_criar` não recebe tópico: as questões saem das liberadas para a guilda, e os
  botões por tópico do painel antigo chamavam a mesma RPC com os mesmos argumentos. Fazer o tópico
  valer pede migration e mexe no sorteio das questões. Fica registrado como achado na lista dos
  jogos, e o desafio continua com 3 questões.
- Depois de criar o desafio da guilda, a página mostra "Desafio enviado ao chat da guilda" com
  "Voltar ao Social". O chat da guilda é um `Modal` e não pode ficar aberto por cima da rota nova,
  então ele fecha ao abrir a criação.
- Convidar várias pessoas chama `guilda_convidar` uma vez por pessoa, em sequência, e diz quem
  falhou, sem desfazer os que deram certo.

## Abordagens consideradas

1. **Peça de etapas compartilhada + rotas próprias** (escolhida). Uma lógica só de etapas e de
   busca, testável sem React, e telas de tela cheia como a arena.
2. Etapas dentro dos modais atuais (chat, formulário na página). Menos rotas, mas mantém o
   problema do formulário fora da tela e do painel apertado no chat.
3. Só a arena agora e o resto depois. A autora preferiu tudo junto.

## Testes

- Modelo das etapas (`etapasDaArena`, `etapasDoDesafioDaGuilda`, `etapasDaGuilda`) e da busca
  (`filtrarPorBusca`), no grupo `social-chat`.
- Conferência no app web local contra o banco de dev, com as contas de QA.
