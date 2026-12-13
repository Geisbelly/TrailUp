"""Gera estudo-referencias/index.html a partir de fichas.json.

A página é um documento de estudo: todas as referências da monografia do TrailUp, com o que cada
obra é, os pontos principais e a aplicação no TrailUp. Fica numa página só (busca e filtros no
próprio navegador), sem precisar sair dela, e sem dependência além das fontes do Google.

Uso, a partir da raiz do repositório:
    python3 estudo-referencias/gerar.py
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ESTRELA = AQUI.parent / "frontend" / "public" / "trailup-estrela.png"

TEMAS = [
    ("Contexto e problema", "#ffad99"),
    ("Personalização e modelagem do estudante", "#6b8ff0"),
    ("Autorregulação, prática e feedback", "#3fc8bb"),
    ("Multimídia e formatos", "#e3bd4e"),
    ("Gamificação e tipos de jogador", "#f5788a"),
    ("Emoção, estados e telemetria", "#a08df5"),
    ("IA generativa e RAG", "#ba93e1"),
    ("Professor no circuito", "#95dfc9"),
    ("Metodologia e avaliação", "#8f9bab"),
    ("Arquitetura e tecnologia", "#ff8a63"),
    ("Ética, dados e acessibilidade", "#4fd1c0"),
    ("Projeto TrailUp", "#c3b7cd"),
]
COR = dict(TEMAS)


def e(t: str) -> str:
    return html.escape(t or "")


def doi(ref: str) -> str:
    """Torna DOI e endereços clicáveis (abrem em outra aba)."""
    partes = re.split(r"(https?://\S+?)(?=[.,;]?(?:\s|$))", ref)
    out = []
    for p in partes:
        if p.startswith("http"):
            out.append(f'<a href="{e(p)}" target="_blank" rel="noopener">{e(p)}</a>')
        else:
            out.append(e(p))
    return "".join(out)


def ficha(f: dict) -> str:
    cor = COR.get(f["tema"], "#ba93e1")
    pontos = "".join(f"<li>{e(p)}</li>" for p in f.get("pontos", []))
    secoes = "".join(f'<span class="sec">{e(s)}</span>' for s in f.get("secoes", []))
    limite = f'<div class="caixa lim"><b>Limite</b><p>{e(f["limite"])}</p></div>' if f.get("limite") else ""
    explica = ("<div class=\"caixa exp\"><b>Explicando os números</b><ul>"
               + "".join(f"<li>{e(p)}</li>" for p in f["explica"]) + "</ul></div>") if f.get("explica") else ""
    obs = f'<div class="caixa obs"><b>Nota de estudo</b><p>{e(f["observacao"])}</p></div>' if f.get("observacao") else ""
    busca = " ".join([f["citacao_curta"], f["referencia"], f["tema"], f["tipo"], f.get("sobre", ""),
                      " ".join(f.get("pontos", [])), f.get("aplicacao", "")] + f.get("explica", [])).lower()
    return f"""
<article class="ficha" id="ref-{f['id']}" data-tema="{e(f['tema'])}" data-tipo="{e(f['tipo'])}" data-busca="{e(busca)}" style="--c:{cor}">
  <header>
    <div class="topo"><span class="tema">{e(f['tema'])}</span><span class="tipo">{e(f['tipo'])}</span></div>
    <h3>{e(f['citacao_curta'])}</h3>
    <p class="sobre">{e(f.get('sobre', ''))}</p>
  </header>
  <div class="corpo">
    <div class="col"><b class="rot">Pontos principais</b><ul>{pontos}</ul></div>
    <div class="caixa app"><b>No TrailUp</b><p>{e(f.get('aplicacao', ''))}</p></div>
    {explica}{limite}{obs}
    <div class="rodape"><div class="secs"><span class="rot">Na monografia</span>{secoes}</div>
    <p class="ref">{doi(f['referencia'])}</p></div>
  </div>
</article>"""


def _ler(nome: str, padrao):
    arq = AQUI / nome
    return json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else padrao


def main() -> None:
    fichas = json.loads((AQUI / "fichas.json").read_text(encoding="utf-8"))
    ordem = {t: i for i, (t, _) in enumerate(TEMAS)}
    fichas.sort(key=lambda f: (ordem.get(f["tema"], 99), f["citacao_curta"].lower()))
    contagem = {t: sum(1 for f in fichas if f["tema"] == t) for t, _ in TEMAS}
    tipos = sorted({f["tipo"] for f in fichas})
    filtros = "".join(
        f'<button class="filtro" data-tema="{e(t)}" style="--c:{c}">{e(t)} <span>{contagem[t]}</span></button>'
        for t, c in TEMAS if contagem[t])
    sel_tipo = "".join(f'<option value="{e(t)}">{e(t)}</option>' for t in tipos)
    blocos = []
    for t, c in TEMAS:
        fs = [f for f in fichas if f["tema"] == t]
        if not fs:
            continue
        blocos.append(f'<section class="grupo" data-grupo="{e(t)}"><h2 style="--c:{c}">{e(t)}</h2>'
                      + "".join(ficha(f) for f in fs) + "</section>")
    estrela = "trailup-estrela.png"
    pagina = (AQUI / "modelo.html").read_text(encoding="utf-8")
    pagina = (pagina.replace("{{TOTAL}}", str(len(fichas)))
              .replace("{{FILTROS}}", filtros).replace("{{TIPOS}}", sel_tipo)
              .replace("{{FICHAS}}", "\n".join(blocos)).replace("{{ESTRELA}}", estrela))
    cq = _ler("cards-quiz.json", {"cards": [], "quiz": []})
    faq = _ler("faq.json", [])
    js = lambda v: json.dumps(v, ensure_ascii=False).replace("</", "<\\/")
    pagina = pagina.replace("{{CARDS}}", js(cq["cards"])).replace("{{QUIZ}}", js(cq["quiz"])).replace("{{FAQ}}", js(faq)).replace("{{AUD}}", js(_ler("auditoria.json", []))).replace("{{ALG}}", js(_ler("algoritmos.json", [])))
    (AQUI / "index.html").write_text(pagina, encoding="utf-8")
    if ESTRELA.exists() and not (AQUI / estrela).exists():
        (AQUI / estrela).write_bytes(ESTRELA.read_bytes())
    print(f"index.html com {len(fichas)} fichas, {len(_ler('algoritmos.json', []))} algoritmos, {len(_ler('cards-quiz.json', {'cards': []})['cards'])} cards, "
          f"{len(_ler('cards-quiz.json', {'quiz': []})['quiz'])} questões e {len(_ler('faq.json', []))} perguntas no FAQ")


if __name__ == "__main__":
    main()
