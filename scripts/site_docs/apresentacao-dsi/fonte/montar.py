"""Monta a apresentação de DSI a partir do motor da apresentação do TCC.

Pega o CSS e o JS do deck do TCC (navegação, modo apresentador, celular, treino),
troca os caminhos dos arquivos para ../apresentacao/assets e junta os slides de DSI.
Uso: python3 -I montar.py <index do TCC> <slides.html> <extra.css> <antes.js> <depois.js> <banca.js> <saida>
"""
import re
import sys
from pathlib import Path

tcc, slides, css_extra, js_antes, js_depois, banca, saida = (Path(a) for a in sys.argv[1:8])
fonte = tcc.read_text(encoding="utf-8")


def entre(abre: str, fecha: str, desde: int = 0) -> tuple[str, int]:
    i = fonte.index(abre, desde) + len(abre)
    j = fonte.index(fecha, i)
    return fonte[i:j], j


css, _ = entre("<style>", "</style>")
js, _ = entre("<script src=\"../controle/ponte.js\"></script>\n<script>", "</script>")

css = css.replace("url(assets/", "url(../apresentacao/assets/")

trocas = [
    # chaves próprias: não mistura tema, treino e canal do celular com o deck do TCC
    ("'trailup-tema-v4'", "'trailup-dsi-tema-v1'"),
    ("'trailup-treino-v1'", "'trailup-dsi-treino-v1'"),
    ("'trailup-banca-v1'", "'trailup-dsi-banca-v1'"),
    ("'trailup-ponte-topico'", "'trailup-dsi-ponte-topico'"),
    ("'trailup-apresentador'", "'trailup-dsi-apresentador'"),
    ('src="assets/marca/estrela.png"', 'src="../apresentacao/assets/marca/estrela.png"'),
    # o treino aqui é de domínio do código, não da banca do TCC
    ("<span>Treino da banca</span>", "<span>Treino · domínio individual</span>"),
    ("title=\"Treino da banca (Q)\"", "title=\"Treino de domínio individual (Q)\""),
    ("treino da banca: ", "treino de domínio: "),
    ("`Monografia: seção ${q.onde}`", "`Onde: ${q.onde}`"),
    ("Monografia: seção ${esc(t.onde)}", "Onde: ${esc(t.onde)}"),
    ("preto: !!(pr && pr.classList.contains('on')), treino: tr,", "preto: !!(pr && pr.classList.contains('on')), treino: tr, treinoNome: 'Treino de domínio',"),
    ("Responda em voz alta, em até um minuto, e só então veja a resposta.",
     "Quem for sorteado responde em voz alta, em até um minuto, e só então vê a resposta."),
]
for velho, novo in trocas:
    if velho not in js:
        sys.exit(f"trecho não encontrado no JS do TCC: {velho!r}")
    js = js.replace(velho, novo)

# MAPA vem dos slides de DSI (montado no extra.js)
js, n = re.subn(r"^const MAPA = \[.*?\];$", "const MAPA = window.MAPA_DSI;", js, count=1, flags=re.MULTILINE)
assert n == 1, "MAPA não encontrado"

html = f"""<!DOCTYPE html>
<html lang="pt-BR" translate="no" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TrailUp – Apresentação final de Desenvolvimento de Sistemas</title>
<link rel="icon" href="../apresentacao/assets/marca/estrela.png">
<style>
{css}
/* ================= DSI: ajustes para a sala ================= */
{css_extra.read_text(encoding="utf-8")}
</style>
</head>
<body>
<div id="palco">
{slides.read_text(encoding="utf-8")}
</div>
<script src="../controle/qrcode.js"></script>
<script src="../controle/ponte.js"></script>
<script>
{banca.read_text(encoding="utf-8")}
</script>
<script>
{js_antes.read_text(encoding="utf-8")}
</script>
<script>
{js}
</script>
<script>
{js_depois.read_text(encoding="utf-8")}
</script>
</body>
</html>
"""
saida.write_text(html, encoding="utf-8")
print(f"ok: {saida} ({len(html) // 1024} KB)")
