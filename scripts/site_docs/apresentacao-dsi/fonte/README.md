# Fonte da apresentação final de DSI

`../index.html` é gerado; edite os arquivos daqui e monte de novo.

- `fatos.py`: números, PRs e textos com evidência (origin/main ab6c54b8, 09/12/2026). Quem fala cada bloco está em `falas`.
- `slides.py`: os slides. `data-quem` e `data-seg` alimentam os guias do modo apresentador e o roteiro (tecla G).
- `banca.js`: perguntas do treino de domínio individual (tecla Q).
- `extra.css`, `antes.js`, `depois.js`: ajustes de sala e guias, por cima do motor do deck do TCC.
- `montar.py`: junta tudo ao CSS e ao JS do deck do TCC (`scripts/site_docs/apresentacao/index.html` da branch `docs/apresentacao-letras-maiores`).

```sh
python3 -I slides.py /tmp/slides.html
python3 -I montar.py <deck do TCC>/index.html /tmp/slides.html extra.css antes.js depois.js banca.js ../index.html
```
