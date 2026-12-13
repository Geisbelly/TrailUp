# Referências da monografia, para estudo

Documento de estudo com **todas as obras citadas na monografia do TrailUp**. Para cada referência:
o que é a obra, os pontos principais, como ela foi aplicada no TrailUp, o limite declarado e as
seções da monografia em que aparece.

- **Para que serve:** estudar para a banca, numa página só, com busca e filtros por tema e tipo,
  sem sair dela. Não é parte do produto nem da monografia entregue.
- **Pode ir ao GitHub:** a pasta fica no monorepo e é publicada no GitHub Pages, em
  `estudo-referencias/`, pelo gerador do site (`scripts/site_docs/construir.py`).
- **De onde sai o conteúdo:** da monografia e das notas de leitura feitas a partir dos PDFs. Nada
  foi completado com conhecimento geral. Onde a nota de leitura diverge da monografia, a ficha traz
  uma "Nota de estudo".

## Arquivos

| Arquivo | O que é |
|---|---|
| `fichas.json` | as fichas (fonte da verdade; edite aqui) |
| `algoritmos.json` | a aba Algoritmos: cada algoritmo com passos, exemplo, simulador, limite e pergunta da banca |
| `modelo.html` | o modelo da página |
| `gerar.py` | monta `index.html` a partir dos dois |
| `index.html` | a página gerada (abre direto no navegador) |

## Atualizar

```
python3 estudo-referencias/gerar.py
```

Depois, para publicar, gere o site de novo (`uv run scripts/site_docs/construir.py --saida <espelho>/docs`).
