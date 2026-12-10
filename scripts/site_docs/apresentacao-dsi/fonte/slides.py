"""Gera slides.html da apresentação final de DSI (Desenvolvimento de Sistemas 2026/2)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from icones import I, SETA  # noqa: E402
from fatos import F  # noqa: E402

A = "../apresentacao/assets"
S = []


def slide(id_, corpo, nota, *, bloco=None, quem=None, seg=0, secao=None, classe="", estilo=""):
    attrs = [f'id="{id_}"']
    if classe:
        attrs.append(f'class="{classe}"')
    if bloco:
        attrs.append(f'data-bloco="{bloco}"')
    if quem:
        attrs.append(f'data-quem="{quem}"')
    if seg:
        attrs.append(f'data-seg="{seg}"')
    if secao:
        attrs.append(f'data-secao="{secao}"')
    if estilo:
        attrs.append(f'style="{estilo}"')
    pg = "" if "sem-pg" in classe else '<p class="pg"></p>'
    S.append(f'<section {" ".join(attrs)}>\n{corpo}\n{pg}\n<aside>{nota}</aside>\n</section>\n')


def head(kicker, titulo):
    return f'<div class="head"><p class="kicker">{kicker}</p><h2>{titulo}</h2></div>'


def ic(nome, cor="", tam=""):
    return f'<span class="ic {cor} {tam}">{I[nome]}</span>'


M = F["membros"]  # lista de (nome, iniciais, área, cor)
FALA = F["falas"]  # bloco -> nome de quem fala (sugestão)

# ---------------- abertura ----------------
slide("descanso", f'''<img class="fundo" src="{A}/cenas/journey-dawn.webp" alt=""><div class="veu" style="background:radial-gradient(900px 600px at 50% 50%, color-mix(in srgb, var(--bg) 70%, transparent), color-mix(in srgb, var(--bg) 92%, transparent));"></div><div class="borb" style="left:1380px; top:300px;"></div><div class="borb b2" style="left:420px; top:720px;"></div>
<div class="logo" style="flex-direction:column; gap:30px;"><img src="{A}/marca/estrela.png" alt="" style="width:170px; height:170px;"><span style="font-size:110px;">TrailUp</span></div>
<p class="kicker" style="font-size:30px;">Apresentação final · Desenvolvimento de Sistemas</p>''',
      "Tela de espera enquanto a turma se acomoda e o projetor esquenta. Seta para a direita leva à escolha do tema.",
      classe="marca sem-pg", estilo="justify-content:center; align-items:center; text-align:center; gap:30px;")

slide("tema", f'''{head("Antes de começar", "Qual versão está <em>mais fácil de ler</em> do fundo da sala?")}
<div class="row" style="gap:40px; align-items:stretch;">
  <div class="card" style="flex:1.25; gap:18px; padding:34px 38px;">
    <p class="kicker">Amostra</p>
    <p style="font-size:36px; line-height:1.3;"><b>Texto principal</b> como nos slides, e <span class="muted">texto de apoio mais claro</span>.</p>
    <p class="xs muted">Rodapé e fonte, no menor tamanho usado.</p>
    <table class="tabela" style="font-size:24px;"><tr><td>Tabela</td><td class="mono">RF-01 · #1161</td></tr></table>
  </div>
  <div class="col" style="flex:1; gap:24px;">
    <button class="escolha-tema" data-escolha="claro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg><span>Claro</span></button>
    <button class="escolha-tema" data-escolha="escuro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span>Escuro</span></button>
    <p class="xs muted" style="text-align:center;">Tecla T alterna em qualquer slide.</p>
  </div>
</div>''',
      "Perguntar à turma (ou ao professor) qual lê melhor daí, com a luz da sala como está. Sala com luz acesa costuma pedir o claro. A escolha vale para o resto, inclusive a capa.",
      classe="sem-pg")

equipe = "".join(f'<span>{n}</span>' for n, *_ in M)
slide("capa", f'''<img class="fundo" src="{A}/cenas/journey-dawn.webp" alt=""><div class="veu"></div><div class="borb" style="left:1500px; top:760px;"></div><div class="borb b2" style="left:1180px; top:860px;"></div><div class="folha" style="left:1600px; top:0;"></div>
<div class="logo"><img src="{A}/marca/estrela.png" alt=""><span>TrailUp</span></div>
<p class="kicker" style="margin-top:30px;">Apresentação final do projeto · Desenvolvimento de Sistemas 2026/2</p>
<h1 style="font-size:96px; width:1300px; line-height:1.08;">Produto, processo e uso responsável de IA</h1>
<p class="sub" style="font-family:Inter, sans-serif; font-size:34px;">O que construímos, como construímos e como verificamos o que a IA gerou</p>
<div class="bloco-itens" style="margin-top:26px;">{equipe}</div>''',
      "Abrir dizendo, em uma frase, o que é o TrailUp: uma plataforma de estudo em que a IA prepara o material para cada perfil de aluno e o professor aprova o que chega à turma. Apresentar o grupo pelos nomes e dizer que cada bloco tem uma pessoa falando, mas qualquer um responde sobre qualquer parte.",
      classe="marca", quem=FALA["abertura"], seg=40, secao="Capa", estilo="justify-content:center; gap:20px;")

slide("roteiro", f'''{head("Roteiro", "Três blocos, <em>uma história</em>")}
<div class="row" style="gap:30px; align-items:stretch;">
  <div class="lado" style="--c:var(--b1); flex:1;"><p class="tit">{ic("prof", "", "s")}1 · Produto</p><p><b>O que foi construído</b></p><p class="muted">Problema e valor · demo ao vivo · spec → funcionalidade · arquitetura · qualidade e limites</p><p class="cor" style="--c:var(--b1); font-weight:700;">{FALA["produto"]}</p></div>
  <div class="lado" style="--c:var(--b2); flex:1;"><p class="tit">{ic("git", "", "s")}2 · Processo</p><p><b>Como foi construído</b></p><p class="muted">Sprints · spec antes do código · CLAUDE.md e loop com IA · Definição de Pronto · evidências</p><p class="cor" style="--c:var(--b2); font-weight:700;">{FALA["processo"]}</p></div>
  <div class="lado" style="--c:var(--b3); flex:1;"><p class="tit">{ic("ia", "", "s")}3 · Uso de IA</p><p><b>Critério de primeira classe</b></p><p class="muted">Onde usamos e onde não · como verificamos · riscos · domínio individual</p><p class="cor" style="--c:var(--b3); font-weight:700;">{FALA["ia"]}</p></div>
</div>''',
      "Os três blocos que o professor pediu, na ordem. Dizer quem conduz cada um. A faixa no alto de cada slide mostra em que bloco estamos.",
      quem=FALA["abertura"], seg=30)


def abertura(id_, n, titulo, sub, itens, quem, cena):
    its = "".join(f"<span>{x}</span>" for x in itens)
    slide(id_, f'''<img class="fundo" src="{A}/cenas/{cena}" alt=""><div class="veu"></div>
<div class="bloco-n">{n}</div><div class="bloco-t">{titulo}</div><p class="bloco-s">{sub}</p><div class="bloco-itens">{its}</div>''',
          f"Abertura do bloco {n}. {quem} assume a fala.", classe="marca", bloco=str(n), quem=quem, seg=8,
          estilo="justify-content:center; gap:22px;")


# ================= 1 · PRODUTO =================
abertura("b1", 1, "Produto", "O que foi construído", ["Problema e vídeo do TrailUp", "Demo ao vivo e tour gravado", "Spec → funcionalidade", "Arquitetura", "Qualidade e segurança", "Limitações"], FALA["produto"], "journey-forest.webp")

slide("problema", f'''{head("1 · Produto", "Mesma turma, <em>alunos diferentes</em>, um material só")}
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="card c-aluno" style="flex:1; gap:16px;">{ic("aluno", "c-aluno")}<h3>Quem usa</h3>
    <p><b>Aluno de graduação</b> no celular, entre aulas e em casa</p><p><b>Professor</b> no console web, montando a trilha da turma</p>
    <p class="muted">Hoje: o mesmo PDF e a mesma lista para todos</p></div>
  <div class="card c-lim" style="flex:1; gap:16px;">{ic("dor", "c-lim")}<h3>A dor</h3>
    <p>Conhecimento, ritmo e tempo diferentes recebem <b>o mesmo material</b></p>
    <p>Adaptar à mão para cada aluno <b>não cabe no tempo</b> do professor</p>
    <p class="muted">Ingressantes de 2015: 60% saíram do curso em dez anos (Inep, 2025)</p></div>
  <div class="card c-prof" style="flex:1; gap:16px;">{ic("valor", "c-prof")}<h3>O que fazemos diferente</h3>
    <p>A IA gera o material em <b>texto, áudio e slides</b> para cada perfil da turma</p>
    <p>O <b>professor aprova</b> antes de o aluno ver</p>
    <p class="muted">Resultado esperado: o aluno estuda no formato que funciona para ele</p></div>
</div>
<p class="fonte">Evidência da dor: Inep (2025, p. 77). A taxa situa o problema; não afirmamos que a personalização a reduza.</p>''',
      "[1 min; o vídeo a seguir completa o porquê] Sem pitch longo. Quem é o usuário: aluno no celular e professor no console. A dor: numa mesma turma, conhecimentos, ritmos e tempos diferentes recebem o mesmo material, e adaptar à mão não cabe no tempo do professor. Evidência: 60% dos ingressantes de 2015 tinham saído do curso dez anos depois; a taxa situa o problema, não indica a causa. Por que esta solução: a IA prepara o material por perfil, e o professor decide o que chega ao aluno. Daqui, o vídeo do TrailUp e depois a demo.",
      bloco="1", quem=FALA["produto"], seg=60, secao="Produto")

slide("video-trailup", f'''{head("1 · Produto · Por que existe", "Conheça o <em>TrailUp</em>")}
<video src="{A}/apresentacao-trailup.mp4" poster="{A}/apresentacao-trailup-capa-clara.jpg" data-capa-claro="{A}/apresentacao-trailup-capa-clara.jpg" data-capa-escuro="{A}/apresentacao-trailup-capa.jpg" controls preload="metadata" playsinline aria-label="Vídeo de apresentação do TrailUp: o que é, por que existe, o mesmo conteúdo chegando de um jeito diferente para cada aluno e o professor revisando antes de publicar" style="width:1160px; height:653px; object-fit:contain; align-self:center; border-radius:18px;"></video>''',
      "[3 min, com som] O vídeo do TrailUp: o que é, por que existe e como o mesmo conteúdo chega de um jeito diferente para cada aluno, com o professor revisando antes de publicar. Conferir o volume da sala antes. O vídeo não começa sozinho: play do passador, botão do celular ou clique. Se o tempo apertar, pare depois da parte do problema e siga para a demo.",
      bloco="1", quem=FALA["produto"], seg=180)

slide("demo", f'''{head("1 · Produto · Demo ao vivo", "Do conteúdo do professor <em>ao celular do aluno</em>")}
<div class="fluxo">
  <div class="passo"><span class="num">1</span><h3>Entrar</h3><p>Console web e app do aluno, no ambiente publicado</p></div>{SETA}
  <div class="passo"><span class="num">2</span><h3>Iniciar</h3><p>Professor salva um conteúdo e pede a geração em lote</p></div>{SETA}
  <div class="passo"><span class="num">3</span><h3>Processar</h3><p>Banco enfileira, API decide, microservice gera por perfil</p></div>{SETA}
  <div class="passo"><span class="num">4</span><h3>Ver o resultado</h3><p>Professor aprova e o aluno recebe no formato dele</p></div>
</div>
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="bloco c-prof" style="flex:1;">{ic("nuvem", "c-prof", "s")}<div><p class="rot">Onde rodar</p><p>{F["demo_onde"]}</p></div></div>
  <div class="bloco c-lim" style="flex:1;">{ic("wifi0", "c-lim", "s")}<div><p class="rot">Caminho de erro</p><p>{F["demo_erro"]}</p></div></div>
</div>
<div class="row" style="gap:20px; flex-wrap:wrap;">
  <a class="acao" href="https://trailup.vercel.app" target="_blank" rel="noopener">{I["externo"]}Abrir o console</a>
  <a class="acao sec" href="#tour-prof" data-ir="tour-prof">{I["play"]}Plano B: tour gravado</a>
</div>''',
      f"[até 2 min] Demo no ambiente publicado, com dados de teste preparados antes. {F['demo_roteiro']} Caminho de erro: {F['demo_erro_nota']} Se a rede da sala falhar, os dois slides seguintes mostram o mesmo fluxo gravado (botão Plano B).",
      bloco="1", quem=FALA["demo"], seg=120)

B = "assets"
def video_tema(nome, rotulo):
    return (f'<video src="{B}/{nome}-claro.mp4" data-src-claro="{B}/{nome}-claro.mp4" data-src-escuro="{B}/{nome}-escuro.mp4" '
            f'poster="{B}/{nome}-claro.jpg" data-capa-claro="{B}/{nome}-claro.jpg" data-capa-escuro="{B}/{nome}-escuro.jpg" '
            f'controls preload="metadata" playsinline muted aria-label="{rotulo}" '
            'style="width:1160px; height:653px; object-fit:contain; align-self:center; border-radius:18px;"></video>')

slide("tour-prof", f'''{head("1 · Produto · Tour gravado", "Console do professor, <em>em menos de um minuto</em>")}
{video_tema("tour-professor", "Tour do console do professor: login, trilha da turma, material por perfil, texto e slides gerados e aprovação")}''',
      "Tour curto do console, gravado no ambiente de testes com uma conta de demonstração. Sem som: quem fala narra. Login; a visão geral; a trilha da turma (Banco de Dados) por tópicos; o comparativo dos 7 perfis com o estado de cada formato; o texto gerado para o Explorador; os slides gerados no formato atual do deck, abertos no próprio console; e a aprovação: nada chega ao aluno sem a decisão do professor. Também é o plano B da demo ao vivo. O vídeo não começa sozinho: play do passador, botão do celular ou clique.",
      bloco="1", quem=FALA["demo"], seg=55)

slide("tour-aluno", f'''{head("1 · Produto · Tour gravado", "App do aluno, <em>do login à atividade</em>")}
{video_tema("tour-aluno", "Tour do app do aluno na web: login, turma, trilha, texto, apresentação e áudio do perfil e uma atividade")}''',
      "Mesma turma, agora pelo lado da aluna, na versão web do app. Login; escolha da turma; a trilha mostra onde ela parou; o texto gerado para o perfil dela (Explorador); a apresentação na cor e na voz do perfil; o áudio narrado pela Amara, guia do Explorador; e uma atividade do tópico. O que ela recebe é o material que a professora aprovou no vídeo anterior.",
      bloco="1", quem=FALA["demo"], seg=45)

def tela(arq, leg, w, h):
    return f'<figure class="tela"><img src="{B}/{arq}" alt="{leg}" style="width:{w}px; height:{h}px;"><figcaption>{leg}</figcaption></figure>'
slide("telas", f'''{head("1 · Produto · Telas", "O que cada um <em>vê na tela</em>")}
<div class="row telas" style="gap:34px; align-items:flex-start; justify-content:center;">
  <div class="col" style="gap:18px;">{tela("print-console-perfis.jpg", "Console: o material de cada perfil e o estado de cada formato", 540, 304)}{tela("print-console-aprovacao.jpg", "Console: aprovar, recusar ou tirar do ar", 540, 304)}</div>
  <div class="row" style="gap:18px; align-items:flex-start;">{tela("print-aluno-trilha.jpg", "Trilha", 196, 425)}{tela("print-aluno-texto.jpg", "Apresentação do perfil", 196, 425)}{tela("print-aluno-audio.jpg", "Áudio do Guardião", 196, 425)}{tela("print-aluno-atividade.jpg", "Atividade", 196, 425)}</div>
</div>''',
      "Para quem perdeu algum detalhe no vídeo, as telas paradas. À esquerda, o console: o comparativo dos perfis e a aprovação. À direita, o app da aluna: trilha, apresentação do perfil, áudio narrado e atividade. Todas do ambiente de testes, com conta de demonstração.",
      bloco="1", quem=FALA["demo"], seg=30, classe="topo")

linhas = "".join(f'<tr><td>{a}</td><td>{b}</td><td class="mono">{c}</td></tr>' for a, b, c in F["rastreabilidade"])
slide("rastreabilidade", f'''{head("1 · Produto", "Cada funcionalidade <em>volta a uma spec</em>")}
<table class="tabela"><thead><tr><th>Funcionalidade demonstrada</th><th>Spec de origem</th><th>Evidência</th></tr></thead><tbody>{linhas}</tbody></table>
<div class="bloco c-lim">{ic("proibido", "c-lim", "s")}<div><p class="rot">Fora do escopo, e por quê (registrado, não só falado)</p><p>{F["fora_escopo"]}</p></div></div>''',
      f"Para cada coisa mostrada na demo, de onde ela veio. As specs ficam em docs/superpowers/specs/ e cada uma tem PR e teste. {F['rastreabilidade_nota']}",
      bloco="1", quem=FALA["produto2"], seg=60)

slide("arquitetura", f'''{head("1 · Produto", "A API pensa, o banco <em>guarda e entrega</em>")}
<div class="diag">
  <svg class="lig" viewBox="0 0 1920 1080"><path class="p-banco" d="M530 395 H690"/><path class="p-banco" d="M530 625 H690"/><path class="p-ia" d="M1170 365 H1330"/><path class="p-ia" d="M1570 425 V495"/><path class="p-ia" d="M1570 615 V685"/><path class="p-prof" d="M930 670 V745"/><path class="p-prof" d="M1330 575 Q1250 805 1170 805"/></svg>
  <div class="no-d c-aluno" style="left:110px; top:335px; width:420px;">{ic("cel", "c-aluno")}<div><h3>App do aluno</h3><p>Expo · React Native</p></div></div>
  <div class="no-d c-aluno" style="left:110px; top:565px; width:420px;">{ic("prof", "c-aluno")}<div><h3>Console do professor</h3><p>Vite · React · Vercel</p></div></div>
  <div class="no-d grande c-banco" style="left:690px; top:300px; width:480px; height:370px;">{ic("banco", "c-banco")}<h3>Supabase</h3><p>Postgres · RLS · triggers e fila · Auth · Realtime · Edge Functions · pg_cron</p></div>
  <div class="no-d c-ia" style="left:1330px; top:300px; width:490px;">{ic("api", "c-ia")}<div><h3>API</h3><p>FastAPI + LangGraph · Dokploy</p></div></div>
  <div class="no-d c-ia" style="left:1330px; top:495px; width:490px;">{ic("midia", "c-ia")}<div><h3>Microservice + BrainHexPDF</h3><p>texto, áudio e slides por perfil</p></div></div>
  <div class="no-d c-lim" style="left:1330px; top:685px; width:490px;">{ic("ia", "c-lim")}<div><h3>Gemini · RAG (OpenAI)</h3><p>gerar, conversar, julgar, decidir</p></div></div>
  <div class="no-d c-prof" style="left:690px; top:745px; width:480px;">{ic("nuvemup", "c-prof")}<div><h3>Cloudflare R2</h3><p>mídia gerada, por URL assinada</p></div></div>
  <span class="rot-lig" style="left:540px; top:490px; color:var(--banco);">direto, com RLS</span>
  <span class="rot-lig" style="left:1200px; top:300px; color:var(--ia);">fila</span>
  <div class="row" style="position:absolute; left:110px; top:905px; gap:16px;"><span class="chip"><svg class="svgi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v3a6 6 0 0 0 6 6h3"/></svg>CI: GitHub Actions a cada PR</span><span class="chip"><svg class="svgi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>MCP e skills: {F["mcp_curto"]}</span></div>
</div>''',
      f"A regra que organiza tudo: a API é só para IA (LangGraph, RAG, geração, decisão). Todo o resto, inclusive fila, agendamento e entrega, é banco: o app e o console falam direto com o Supabase, autorizados por RLS. Dois motivos: a API pode cair, o banco não; e é um salto a menos. A API pega a fila, decide, e o microservice gera a mídia; o arquivo vai ao R2. O LLM é o Gemini (free tier) e o RAG para a busca nos documentos. {F['mcp_nota']} Hospedagem: console no Vercel, API e microservice no Dokploy, banco no Supabase; CI no GitHub Actions.",
      bloco="1", quem=FALA["produto2"], seg=90, classe="topo")

slide("qualidade", f'''{head("1 · Produto", "Qualidade que <em>dá para conferir</em> e dado protegido")}
<div class="row" style="gap:24px; align-items:stretch;">
  <div class="tile c-prof" style="flex:1;">{ic("teste", "c-prof", "s")}<h3>Testes</h3><p>{F["testes"]}</p></div>
  <div class="tile c-prof" style="flex:1;">{ic("ci", "c-prof", "s")}<h3>CI e erros</h3><p>{F["ci"]}</p></div>
  <div class="tile c-ia" style="flex:1;">{ic("escudo", "c-ia", "s")}<h3>Segurança</h3><p>Supabase Auth (JWT) · <b>RLS é a autorização</b> · segredos no .env, Vault e secrets das Edge Functions · entrada do chat limitada e validada</p></div>
  <div class="tile c-banco" style="flex:1;">{ic("cadeado", "c-banco", "s")}<h3>Dados pessoais</h3><p>Telemetria só com termo aceito · IA só para maiores · prazos de retenção · exclusão a pedido, com cópia anônima só para quem consentiu pesquisa</p></div>
</div>''',
      f"Testes: {F['testes_nota']} CI: {F['ci_nota']} Segurança: anon e authenticated têm GRANT nas tabelas, então a RLS é a única barreira, e conferimos com o papel de verdade, não lendo a policy. Segredos nunca no repositório. Dados pessoais: LGPD com base no consentimento; o termo do aluno tem versão; menor precisa do responsável; o Guia não guarda o texto do aluno, só a classificação mascarada.",
      bloco="1", quem=FALA["produto2"], seg=60)

lim = "".join(f'<tr class="{"desvio" if i < 2 else ""}"><td>{a}</td><td>{b}</td></tr>' for i, (a, b) in enumerate(F["limitacoes"]))
slide("limitacoes", f'''{head("1 · Produto", "O que <em>ainda não está bom</em>")}
<table class="tabela"><thead><tr><th>Limitação</th><th>O que faremos</th></tr></thead><tbody>{lim}</tbody></table>''',
      f"Honestidade conta a favor. {F['limitacoes_nota']}",
      bloco="1", quem=FALA["produto2"], seg=60)

# ================= 2 · PROCESSO =================
abertura("b2", 2, "Processo", "Como foi construído", ["Sprints", "Spec antes do código", "CLAUDE.md", "Loop com IA", "Definição de Pronto", "Evidências"], FALA["processo"], "journey-lanterns.webp")

spr = "".join(f'<tr class="{"desvio" if d else ""}"><td>{m}</td><td>{p}</td><td>{e}</td><td>{x}</td></tr>' for m, p, e, x, d in F["sprints"])
slide("sprints", f'''{head("2 · Processo", "Planejado <em>vs.</em> entregue")}
<table class="tabela" style="font-size:25px;"><thead><tr><th>Marco</th><th>Planejado</th><th>Entregue</th><th>Desvio e explicação</th></tr></thead><tbody>{spr}</tbody></table>
<p class="fonte">{F["sprints_fonte"]}</p>''',
      f"{F['sprints_nota']}",
      bloco="2", quem=FALA["processo"], seg=60, secao="Processo")

v1, mot, v2 = F["spec_caso"]
slide("spec", f'''{head("2 · Processo", "A spec vem <em>antes</em> do código, e muda com ele")}
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="card c-aluno" style="flex:.8; gap:14px;">{ic("doc", "c-aluno", "s")}<h3>As specs reais</h3><p>{F["specs_total"]}</p><p class="muted">Critérios de aceite escritos antes do código; histórico no git</p></div>
  <div class="col" style="flex:2; gap:18px;">
    <p class="kicker" style="color:var(--b2);">Caso: a spec mudou e o código acompanhou</p>
    <div class="fluxo">
      <div class="passo"><span class="num">1</span><h3>Spec v1</h3><p>{v1}</p></div>{SETA}
      <div class="passo" style="--c:var(--lim);"><span class="num" style="--c:var(--lim);">2</span><h3>O que aprendemos</h3><p>{mot}</p></div>{SETA}
      <div class="passo" style="--c:var(--prof);"><span class="num" style="--c:var(--prof);">3</span><h3>Spec v2 + código</h3><p>{v2}</p></div>
    </div>
  </div>
</div>''',
      f"{F['spec_nota']}",
      bloco="2", quem=FALA["processo"], seg=60)

slide("agents", f'''{head("2 · Processo", "O CLAUDE.md é o <em>AGENTS.md</em> do projeto")}
<div class="row" style="gap:34px; align-items:stretch;">
  <div class="codigo" style="flex:1.2;"><span class="h"># CLAUDE.md — TrailUp</span>
<span class="h">## Regra de fronteira</span>
- A API é para IA. Todo o resto é via banco.
<span class="h">## Convenções</span>
- Encoding UTF-8 sem BOM, sempre.
- RLS é a autorização, não defesa extra.
<span class="h">## Adicionadas depois de um erro</span>
{F["regras_codigo"]}</div>
  <div class="col" style="flex:1; gap:22px;">
    <div class="bloco c-aluno">{ic("git", "c-aluno", "s")}<div><p class="rot">Como evoluiu</p><p>{F["agents_evolucao"]}</p></div></div>
    <div class="bloco c-lim">{ic("alerta", "c-lim", "s")}<div><p class="rot">Regras nascidas de erros</p><p>{F["agents_erros"]}</p></div></div>
  </div>
</div>''',
      f"O arquivo de contexto que todo agente lê antes de mexer no código (Claude Code lê o CLAUDE.md; é o equivalente do AGENTS.md). {F['agents_nota']}",
      bloco="2", quem=FALA["processo2"], seg=60)

lp = F["loop"]
slide("loop", f'''{head("2 · Processo", f"Quando a IA errou: <em>{lp['titulo']}</em>")}
<div class="fluxo">
  <div class="passo"><span class="num">1</span><h3>Prompt</h3><p>{lp["prompt"]}</p></div>{SETA}
  <div class="passo" style="--c:var(--lim);"><span class="num" style="--c:var(--lim);">2</span><h3>Saída</h3><p>{lp["saida"]}</p></div>{SETA}
  <div class="passo" style="--c:var(--banco);"><span class="num" style="--c:var(--banco);">3</span><h3>Revisão</h3><p>{lp["revisao"]}</p></div>{SETA}
  <div class="passo" style="--c:var(--prof);"><span class="num" style="--c:var(--prof);">4</span><h3>Correção</h3><p>{lp["correcao"]}</p></div>
</div>
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="codigo" style="flex:1.3; font-size:23px;">{lp["diff"]}</div>
  <div class="bloco c-aluno" style="flex:1;">{ic("doc", "c-aluno", "s")}<div><p class="rot">Regra que entrou no CLAUDE.md</p><p>{lp["regra"]}</p></div></div>
</div>''',
      lp["nota"], bloco="2", quem=FALA["processo2"], seg=90)

chk = "".join(f'<div class="check"><span class="v {c}">{"✓" if c == "" else "!" if c == "parcial" else "×"}</span><div>{t}<small>{e}</small></div></div>' for t, e, c in F["dod"])
slide("dod", f'''{head("2 · Processo", f"Definição de Pronto num <em>PR real</em>: {F['dod_pr']}")}
<div class="row" style="gap:34px; align-items:stretch;">
  <div class="col" style="flex:1.4; gap:18px;">{chk}</div>
  <div class="card c-aluno" style="flex:1; gap:16px;">{ic("lupa", "c-aluno", "s")}<h3>Na demonstração</h3><p>Abrir o PR já integrado</p><p>Percorrer cada item com a evidência</p><p>Mostrar a revisão e os checks</p>
    <p class="muted" style="margin-top:auto;">PR #1100 no repositório do grupo (privado): abrir na conta de quem apresenta</p></div>
</div>''',
      F["dod_nota"], bloco="2", quem=FALA["processo2"], seg=60)

pes = "".join(f'<div class="pessoa" style="--c:{c};"><span class="ini">{ini}</span><div><b>{n}</b><p>{area}</p></div></div>' for n, ini, area, c in M)
slide("equipe", f'''{head("2 · Processo", "O histórico do repositório <em>conta a mesma história</em>")}
<div class="row" style="gap:34px; align-items:stretch;">
  <div class="col" style="flex:1; gap:20px;">
    <div class="bloco c-aluno">{ic("git", "c-aluno", "s")}<div><p class="rot">Commits e branches</p><p>{F["evid_commits"]}</p></div></div>
    <div class="bloco c-aluno">{ic("ci", "c-aluno", "s")}<div><p class="rot">PRs e issues</p><p>{F["evid_prs"]}</p></div></div>
  </div>
  <div class="col" style="flex:1.15; gap:20px;">{pes}</div>
</div>
<p class="fonte">{F["equipe_fonte"]}</p>''',
      F["equipe_nota"], bloco="2", quem=FALA["processo2"], seg=60)

# ================= 3 · USO RESPONSÁVEL DE IA =================
abertura("b3", 3, "Uso responsável de IA", "Critério de primeira classe", ["Onde usamos e onde não", "Como verificamos", "Riscos encontrados", "Domínio individual"], FALA["ia"], "journey-dawn.webp")

usa = "".join(f"<p>• {x}</p>" for x in F["ia_usa"])
nao = "".join(f"<p>• {x}</p>" for x in F["ia_nao"])
slide("nao-ia", f'''{head("3 · Uso de IA", "Onde usamos IA e onde <em>deliberadamente não</em>")}
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="lado c-ia" style="flex:1;"><p class="tit">{ic("ia", "c-ia", "s")}Onde usamos</p>{usa}</div>
  <div class="lado c-lim" style="flex:1.15;"><p class="tit">{ic("proibido", "c-lim", "s")}Onde não, de propósito</p>{nao}</div>
</div>
<p class="fonte">Cada exclusão tem motivo: risco, custo do erro ou necessidade de domínio humano.</p>''',
      F["ia_nota"], bloco="3", quem=FALA["ia"], seg=75, secao="Uso de IA")

ver = "".join(f"<p>• {x}</p>" for x in F["verificacao"])
ris = "".join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in F["riscos"])
slide("verificacao", f'''{head("3 · Uso de IA", "Como verificamos e <em>o que encontramos</em>")}
<div class="row" style="gap:28px; align-items:stretch;">
  <div class="lado c-prof" style="flex:.8;"><p class="tit">{ic("lupa", "c-prof", "s")}Verificação</p>{ver}</div>
  <div style="flex:1.5;"><table class="tabela" style="font-size:24px;"><thead><tr><th>Risco</th><th>O que ocorreu</th><th>Como mitigamos</th></tr></thead><tbody>{ris}</tbody></table></div>
</div>''',
      F["verificacao_nota"], bloco="3", quem=FALA["ia"], seg=75)

temas = [("Arquitetura", "api", "Por que API e banco separados?"), ("Fluxo principal", "fluxo", "Do conteúdo ao celular"),
         ("Testes", "teste", "Como provamos que funciona"), ("Segurança", "escudo", "RLS, segredos e dados")]
td = "".join(f'<button class="card tema-d" data-treino-tema="{t}">{ic(i, "c-ia")}<h3>{t}</h3><p>{d}</p></button>' for t, i, d in temas)
slide("dominio", f'''{head("3 · Domínio individual", "Qualquer membro explica <em>qualquer trecho</em>")}
<p class="muted" style="font-size:34px;">O antídoto contra “a IA fez e eu não sei como funciona”.</p>
<div class="row" style="gap:24px; align-items:stretch;">{td}</div>
<div class="faixa"><span class="ic c-ia s">{I["mic"]}</span><p><b>Perguntas?</b> O professor escolhe o tema e quem responde.</p></div>''',
      "Encerramento. Convidar o professor a escolher um tema e uma pessoa do grupo. Clicar no tema abre o treino com as perguntas daquele tema (o celular mostra a resposta de apoio só para quem apresenta). Tecla Q abre e fecha o treino.",
      bloco="3", quem=FALA["ia"], seg=60, secao="Perguntas")

Path(sys.argv[1]).write_text("\n".join(S), encoding="utf-8")
print(f"{len(S)} slides")
